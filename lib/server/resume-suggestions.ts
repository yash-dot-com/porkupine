import { maxExpertiseLength, maxSkillsLength, maxTargetRoles, targetRoles, type ResumeSuggestions } from "../profile"
import { careerConcepts } from "../career-terms"
import type { ParserOutput } from "../resume-compare"
import { maxResumeTextLength } from "./resume-pdf"

const skillHeading = /^(?:(?:technical|core|key|professional) )?(?:skills|competencies|technologies|tech stack|tools)(?:\s*[:–-]\s*(.*))?$/i
const summaryHeading = /^(?:(?:professional|career|personal) )?(?:summary|profile|objective|about me)(?:\s*[:–-]\s*(.*))?$/i
const experienceHeading = /^(?:(?:professional|work|relevant|employment) )?(?:experience|employment history|work history)(?:\s*[:–-]\s*(.*))?$/i
const otherHeading = /^(?:(?:personal|academic|selected|work) )?(?:education|projects|certifications|awards|languages|interests|publications|volunteering|references)\s*:?$/i
const titleWord = /\b(?:engineer|developer|scientist|analyst|designer|manager|architect|researcher|consultant|specialist|administrator|director|lead|intern)\b/i
const actionWord = /^(?:achieved|analyzed|built|created|delivered|designed|developed|implemented|improved|led|managed|optimized|owned|reduced|shipped|trained)\b/i

function withoutContact(line: string) {
  return line.replace(/[\w.+-]+@[\w.-]+\.[a-z]{2,}/gi, "")
    .replace(/(?:https?:\/\/|www\.)\S+/gi, "")
    .replace(/(?:\+?\d[(). -]*){10,15}/g, "").trim()
}

export function suggestResumeDetails(text: string): ResumeSuggestions {
  const lines = text.split(/\r?\n/).map((line) => withoutContact(line.trim()
    .replace(/^(?:#{1,6}\s+|[-+*]\s+|\d+\.\s+|[•●▪]\s*)+/, "")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/\*\*(.+?)\*\*|__(.+?)__/g, "$1$2"))).filter(Boolean)
  const skills: string[] = []
  const overview: string[] = []
  const achievements: string[] = []
  const roles: string[] = []
  let section: "top" | "skills" | "summary" | "experience" | "other" = "top"

  for (const line of lines) {
    const skill = line.match(skillHeading)
    const summary = line.match(summaryHeading)
    const experience = line.match(experienceHeading)
    if (skill || summary || experience || otherHeading.test(line)) {
      section = skill ? "skills" : summary ? "summary" : experience ? "experience" : "other"
    }

    const content = skill?.[1] ?? summary?.[1] ?? experience?.[1] ??
      (skill || summary || experience || otherHeading.test(line) ? "" : line)
    if (!content) continue

    if (section === "skills") {
      const list = content.replace(/^.{1,35}:\s*/, "")
      skills.push(...list.split(/[,;|•·]+/).map((item) => item.trim()).filter((item) => item.length >= 2 && item.length <= 60))
    }
    if (section === "summary" && content.length >= 25 && overview.length < 4) overview.push(content)
    if (section === "experience" && actionWord.test(content) && achievements.length < 3) achievements.push(content)
    if ((section === "top" || section === "experience") && !actionWord.test(content)) {
      const title = content.split(/\s+[|–—]\s+|\s+at\s+|,\s+|\s+\d{4}\b/i)[0]
      if (title.length <= 95 && title.split(/\s+/).length <= 9 && titleWord.test(title) && !/[.!?]$/.test(title)) {
        roles.push(title)
      }
    }
  }

  const recognized = careerConcepts(lines.join("\n"))
  const candidates = [...skills, ...recognized]
  const seen = new Set<string>()
  const selected = candidates.filter((skill) => {
    const canonical = careerConcepts(skill)
    const key = canonical.length === 1 ? canonical[0].toLowerCase() : skill.toLowerCase()
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
  const suggestedSkills: string[] = []
  for (const skill of selected) {
    if (suggestedSkills.length === 18 || [...suggestedSkills, skill].join(", ").length > maxSkillsLength) break
    suggestedSkills.push(skill)
  }
  return {
    hasText: Boolean(text.trim()),
    roles: targetRoles(roles.join("\n")).slice(0, maxTargetRoles),
    skills: suggestedSkills.join(", "),
    expertise: (overview.length ? overview.join(" ") : achievements.join("\n")).slice(0, maxExpertiseLength),
  }
}

export function describeResumeOutput(text: string, durationMs?: number): ParserOutput {
  return {
    text: text.slice(0, 100_000),
    characterCount: text.length,
    durationMs,
    suggestions: suggestResumeDetails(text.slice(0, maxResumeTextLength)),
  }
}
