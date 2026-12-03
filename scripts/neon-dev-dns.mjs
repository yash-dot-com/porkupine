import dns from "node:dns"
import { syncBuiltinESMExports } from "node:module"
import { isIP } from "node:net"
import { neonConfig } from "@neondatabase/serverless"

const systemLookup = dns.lookup
const dnsErrors = new Set(["ENOTFOUND", "EAI_AGAIN", "EREFUSED"])
const publicAnswers = new Map()

function configuredHosts() {
  // Next loads its own .env files after this preload, before the first request.
  const hosts = new Set()
  for (const value of [process.env.NEON_AUTH_BASE_URL, process.env.DATABASE_URL || process.env.POSTGRES_URL]) {
    const url = URL.parse(value ?? "")
    const host = url?.hostname.toLowerCase()
    if (!host?.endsWith(".neon.tech")) continue
    hosts.add(host)
    if (url.protocol === "postgres:" || url.protocol === "postgresql:") {
      // The Neon HTTP driver derives a separate endpoint from the database URL.
      const endpoint = neonConfig.fetchEndpoint
      const api = URL.parse(typeof endpoint === "function" ? endpoint(host, url.port || 5432) : endpoint)
      if (api?.hostname.endsWith(".neon.tech")) hosts.add(api.hostname)
    }
  }
  return hosts
}

function publicLookup(hostname, family) {
  const key = `${hostname}:${family}`
  const cached = publicAnswers.get(key)
  if (cached?.expiresAt > Date.now()) return cached.promise

  const url = new URL("https://dns.google/resolve")
  url.searchParams.set("name", hostname)
  url.searchParams.set("type", family === 6 ? "AAAA" : "A")

  const entry = { expiresAt: Infinity }
  entry.promise = fetch(url, { signal: AbortSignal.timeout(5_000) })
    .then(async (response) => {
      if (!response.ok) throw new Error("Public DNS lookup failed")
      const result = await response.json()
      const records = (result.Answer ?? []).filter(({ data }) => isIP(data) === family)
      if (result.Status !== 0 || !records.length) throw new Error("Public DNS returned no Neon address")
      const ttl = Math.min(60, ...records.map(({ TTL }) => Number.isFinite(TTL) ? TTL : 30))
      entry.expiresAt = Date.now() + ttl * 1_000
      return records.map(({ data }) => ({ address: data, family }))
    })
    .catch((error) => {
      publicAnswers.delete(key)
      throw error
    })
  publicAnswers.set(key, entry)
  return entry.promise
}

dns.lookup = function lookup(hostname, options, callback) {
  if (typeof options === "function") {
    callback = options
    options = undefined
  }
  const host = typeof hostname === "string" ? hostname.toLowerCase() : ""
  if (!host.endsWith(".neon.tech")) return systemLookup(hostname, options, callback)

  return systemLookup(hostname, options, (error, address, family) => {
    if (!dnsErrors.has(error?.code) || !configuredHosts().has(host)) {
      return callback(error, address, family)
    }

    const requested = typeof options === "number" ? options : options?.family
    const ipv6 = requested === 6 || requested === "IPv6"
    const ipv4 = requested === 4 || requested === "IPv4"
    // Keep the original hostname for HTTPS and certificate validation.
    const addresses = ipv4 || ipv6
      ? publicLookup(host, ipv6 ? 6 : 4)
      : publicLookup(host, 4).catch(() => publicLookup(host, 6))
    void addresses.then((resolved) => {
      if (options?.all) callback(null, resolved)
      else callback(null, resolved[0].address, resolved[0].family)
    }, () => callback(error))
  })
}

syncBuiltinESMExports()
