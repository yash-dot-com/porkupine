import type { YcJob } from "../yc-jobs"

const india = "India|Bengaluru|Bangalore|Mumbai|Pune|Hyderabad|Chennai|Kolkata|Delhi(?: NCR)?|Gurugram|Gurgaon|Noida|Ahmedabad|Kochi|Jaipur|Chandigarh|Indore|Coimbatore"
const inIndia = new RegExp(`\\b(?:${india})\\b`, "i")
const titleInIndia = new RegExp(`(?:\\b(?:in|from|based in)\\s+|\\blocation:\\s*|[([–—]\\s*)(?:${india})\\b`, "i")
const remoteInIndia = new RegExp(`\\bremote(?:ly)?\\s*(?:[-:–—(,]\\s*|(?:from|in|within|across)\\s+)?(?:${india})\\b`, "i")
const indiaApplicants = new RegExp(`\\b(?:candidates|applicants)\\s+(?:(?:must be|who are)\\s+)?(?:based|located|residing)\\s+in\\s+(?:${india})\\b`, "i")
const excludesIndia = new RegExp(`\\b(?:except|excluding|only outside(?: of)?|not (?:open|available) (?:to|in|from)|no (?:applicants|candidates) (?:in|from))\\b[^.!?\\n]{0,45}\\b(?:${india})\\b`, "i")
const otherCountry = /\b(?:united states|u\.?s\.?a?\.?|canada|united kingdom|u\.?k\.?|europe|eu|australia|singapore|north america|latin america|latam|emea)\b/i
const requiredLocation = /\b(?:must be (?:based|located|residing) in|only (?:accepting|hiring) (?:from|in)|(?:authorized|eligible|right) to work in)\b/i
const restricted = /\bonly\b/i
const worldwideLocation = /^(?:remote\s*[-:–—(,]?\s*)?(?:worldwide|global(?:ly)?|anywhere(?: in the world)?)\s*\)?$/i
const explicitGlobalRemote = /\bremote(?:ly)?\s*[-:–—(,]?\s*(?:from\s+)?(?:worldwide|globally|anywhere(?: in the world)?)\b|\b(?:work|hire)\s+(?:remotely\s+)?from anywhere in the world\b|\b(?:worldwide|global)\s+remote\b/i

export function postingText(value: unknown) {
  return typeof value === "string" ? value.slice(0, 24_000)
    .replace(/&lt;/gi, "<").replace(/&gt;/gi, ">")
    .replace(/<\/?(?:p|br|div|li|h[1-6])\b[^>]*>/gi, "\n")
    .replace(/<[^>]*>/g, "").replace(/&nbsp;|&amp;|&#39;|&quot;/gi, " ") : ""
}

export function indiaEligibility(title: string, locations: string[], workplace: string, description: string): YcJob["indiaEligibility"] {
  const labeled = [...description.matchAll(/^\s*(?:job |work )?location\s*:\s*([^\n]{1,120})/gim)].map((match) => match[1])
  const places = [...locations, ...labeled]
  const evidence = [title, ...places, description].join("\n")
  if (excludesIndia.test(evidence)) return null

  const local = places.some((place) => inIndia.test(place) || /^IN$/i.test(place)) ||
    titleInIndia.test(title) || remoteInIndia.test(title) ||
    inIndia.test(description.match(/\b(?:role|position) is based in\s+[^.!?\n]{1,70}/i)?.[0] ?? "")
  const remote = /^remote$/i.test(workplace) || (!/^(?:on[- ]?site|hybrid)$/i.test(workplace) &&
    (/\bremote\b/i.test([title, ...places].join("\n")) || places.some((place) => worldwideLocation.test(place)) ||
      explicitGlobalRemote.test(description) || remoteInIndia.test(description)))
  if (!remote) return local ? "india" : null

  const regionRestricted = evidence.split(/[\n;]+/).some((line) =>
    !inIndia.test(line) && (requiredLocation.test(line) || (otherCountry.test(line) && restricted.test(line))),
  )
  const remoteRestricted = [title, ...places].some((line) =>
    /\bremote\b/i.test(line) && otherCountry.test(line) && !inIndia.test(line),
  )
  if (regionRestricted || (remoteRestricted && !local)) return null
  if (local || remoteInIndia.test(description) || indiaApplicants.test(description)) return "remote-india"

  const namedLocation = locations.some((place) => !/^remote$/i.test(place) && !worldwideLocation.test(place))
  return !namedLocation && (places.some((place) => worldwideLocation.test(place)) || explicitGlobalRemote.test(evidence))
    ? "remote-india"
    : null
}
