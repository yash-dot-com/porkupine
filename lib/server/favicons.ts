import { lookup } from "node:dns"
import { get as getHttp, type IncomingMessage } from "node:http"
import { get as getHttps } from "node:https"
import { BlockList, isIP, type LookupFunction } from "node:net"

import type { FundingRound } from "../funding"

const reserved = new BlockList()
for (const [address, bits] of [
  ["0.0.0.0", 8], ["10.0.0.0", 8], ["100.64.0.0", 10], ["127.0.0.0", 8],
  ["169.254.0.0", 16], ["172.16.0.0", 12], ["192.0.0.0", 24], ["192.0.2.0", 24],
  ["192.88.99.0", 24], ["192.168.0.0", 16], ["198.18.0.0", 15], ["198.51.100.0", 24],
  ["203.0.113.0", 24], ["224.0.0.0", 3],
] as const) reserved.addSubnet(address, bits)

const lookupPublic: LookupFunction = (hostname, options, callback) => {
  lookup(hostname, { family: 4, all: true }, (error, addresses) => {
    if (error) return callback(error, "")
    const address = addresses.find((entry) => !reserved.check(entry.address))
    if (!address) return callback(new Error("No public website address."), "")
    // The checked address is passed straight to the connection, with no second DNS lookup.
    callback(null, options.all ? [address] : address.address, 4)
  })
}

function isWebsite(url: URL) {
  return (url.protocol === "https:" || url.protocol === "http:") && !url.username && !url.password &&
    !url.port && url.hostname.includes(".") && !isIP(url.hostname)
}

function declaredFavicon(html: string, website: URL): string | null {
  const head = html.replace(/<!--[\s\S]*?-->|<script\b[^>]*>[\s\S]*?<\/script\s*>/gi, "").split(/<\/head\s*>/i, 1)[0]
  const candidates = []
  for (const [tag] of head.matchAll(/<link\b(?:[^>"']|"[^"]*"|'[^']*')*>/gi)) {
    const attributes = new Map([...tag.matchAll(/\s+([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g)]
      .map(([, name, quoted, single, bare]) => [name.toLowerCase(), quoted ?? single ?? bare]))
    const href = attributes.get("href")?.trim()
    const rel = attributes.get("rel")?.toLowerCase().split(/\s+/)
    if (!href || !rel || (!rel.includes("icon") && !rel.includes("apple-touch-icon"))) continue
    const icon = URL.parse(href.replace(/&amp;|&#38;|&#x26;/gi, "&"), website)
    if (!icon || !isWebsite(icon)) continue
    const media = attributes.get("media")
    const priority = (rel.includes("icon") ? 2 : 0) + (!media || media.includes("light") ? 1 : 0)
    candidates.push({ url: icon.href, priority })
  }
  return candidates.sort((a, b) => b.priority - a.priority)[0]?.url ?? null
}

async function discoverFavicon(website: string): Promise<FundingRound["favicon"]> {
  let url = URL.parse(website)
  const signal = AbortSignal.timeout(4_000)
  try {
    for (let hop = 0; url && isWebsite(url) && hop < 3; hop++) {
      const get = url.protocol === "https:" ? getHttps : getHttp
      const page = url
      const response = await new Promise<IncomingMessage>((resolve, reject) => {
        get(page, {
          family: 4, lookup: lookupPublic, agent: false, signal,
          headers: { Accept: "text/html", "Accept-Encoding": "identity", "User-Agent": "BrickByBrick/1.0" },
        }, resolve).once("error", reject)
      })
      const status = response.statusCode ?? 0
      if ([301, 302, 303, 307, 308].includes(status) && response.headers.location) {
        response.destroy()
        url = URL.parse(response.headers.location, url)
        continue
      }
      if (status !== 200 || !response.headers["content-type"]?.toLowerCase().startsWith("text/html")) {
        response.destroy()
        return undefined
      }
      let remaining = 96 * 1024
      let html = ""
      response.setEncoding("utf8")
      for await (const chunk of response) {
        html += chunk.slice(0, remaining)
        remaining -= chunk.length
        if (remaining <= 0 || /<\/head\s*>/i.test(html)) break
      }
      return declaredFavicon(html, url)
    }
  } catch {
    // Discovery is best effort. Retry unavailable sites on the next sync.
  }
  return undefined
}

export async function addFavicons(rounds: FundingRound[], previous: FundingRound[] = []) {
  const icons = new Map(previous.flatMap(({ website, favicon }) =>
    website && favicon !== undefined ? [[website, favicon] as const] : [],
  ))
  const sites = [...new Set(rounds.flatMap(({ website }) => website && !icons.has(website) ? [website] : []))]
  for (let start = 0; start < sites.length; start += 12) {
    await Promise.all(sites.slice(start, start + 12).map(async (website) => {
      const favicon = await discoverFavicon(website)
      if (favicon !== undefined) icons.set(website, favicon)
    }))
  }
  return rounds.map((round) => round.website ? { ...round, favicon: icons.get(round.website) } : round)
}
