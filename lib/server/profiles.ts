import { maxExpertiseLength, maxRolesLength, maxSkillsLength, maxTargetRoles, targetRoles, type SavedProfile } from "../profile"
import { database } from "./db"
import { ApiError } from "./http"

export type ProfileRow = {
  revision: number
  name: string
  role: string
  skills: string
  expertise: string
  resume_path: string | null
  resume_name: string | null
  resume_text: string | null
}

export function publicProfile(row: ProfileRow): SavedProfile {
  return {
    revision: row.revision,
    name: row.name,
    role: row.role,
    skills: row.skills,
    expertise: row.expertise,
    resume: row.resume_name ? { name: row.resume_name, hasText: Boolean(row.resume_text) } : null,
  }
}

export async function findProfile(userId: string): Promise<ProfileRow | null> {
  const sql = database()
  const [row] = await sql`
    SELECT revision, name, role, skills, expertise, resume_path, resume_name, resume_text
    FROM brickbybrick.profiles WHERE user_id = ${userId}
  `
  return (row as ProfileRow | undefined) ?? null
}

type ResumeUpdate = { action: "keep" | "remove" } | { action: "replace"; pathname: string; name: string }
type ProfileUpdate = Pick<SavedProfile, "name" | "role" | "skills" | "expertise" | "revision"> & { resume: ResumeUpdate }

export function parseProfileUpdate(value: unknown): ProfileUpdate {
  if (!value || typeof value !== "object") throw new ApiError("Expected a profile.", 400)
  const input = value as Record<string, unknown>
  const revision = input.revision
  if (typeof revision !== "number" || !Number.isSafeInteger(revision) || revision < 0 || revision >= 2_147_483_647) {
    throw new ApiError("Invalid profile revision.", 400)
  }
  function field(key: string, limit: number) {
    const value = input[key]
    if (typeof value !== "string" || value.length > limit) throw new ApiError("Invalid " + key + ".", 400)
    return value.trim()
  }
  const name = field("name", 120)
  if (!name) throw new ApiError("Enter your name.", 422)
  const resume = input.resume as Record<string, unknown> | null
  if (!resume || !["keep", "remove", "replace"].includes(String(resume.action))) {
    throw new ApiError("Invalid résumé action.", 400)
  }
  const resumeAction = resume.action as ResumeUpdate["action"]
  let resumeUpdate: ResumeUpdate
  if (resumeAction === "replace") {
    if (typeof resume.pathname !== "string" || !/^resumes\/[a-f0-9-]{36}\.pdf$/.test(resume.pathname)
        || typeof resume.name !== "string" || resume.name.length > 255 || !resume.name.toLowerCase().endsWith(".pdf")) {
      throw new ApiError("Choose a PDF résumé.", 422)
    }
    resumeUpdate = { action: "replace", pathname: resume.pathname, name: resume.name }
  } else {
    resumeUpdate = { action: resumeAction }
  }
  const roles = targetRoles(field("role", maxRolesLength))
  if (roles.length > maxTargetRoles || roles.some((role) => role.length > 120)) {
    throw new ApiError("Add up to five target roles with at most 120 characters per role.", 422)
  }
  const role = roles.join(", ")
  if (role.length > maxRolesLength) throw new ApiError("Shorten your target roles.", 422)
  return { revision, name, role, skills: field("skills", maxSkillsLength), expertise: field("expertise", maxExpertiseLength), resume: resumeUpdate }
}

export async function updateProfile(
  userId: string,
  previous: ProfileRow | null,
  input: ProfileUpdate,
  newResumeText?: string,
): Promise<SavedProfile> {
  const sql = database()
  const incoming = input.resume.action === "replace" ? input.resume.pathname : null
  const pathname = incoming ?? (input.resume.action === "keep" ? previous?.resume_path ?? null : null)
  const name = input.resume.action === "replace" ? input.resume.name : pathname ? previous?.resume_name ?? null : null
  const resumeText = incoming ? newResumeText ?? "" : pathname ? previous?.resume_text ?? null : null
  const retiring = previous?.resume_path === pathname ? null : previous?.resume_path ?? null

  if (input.resume.action !== "remove" && !input.role && !input.skills && !input.expertise && !resumeText) {
    throw new ApiError("Add a target role, a skill, or a description of your experience. A résumé with selectable text also works.", 422)
  }

  const [result] = await sql`
    WITH updated AS (
      INSERT INTO brickbybrick.profiles (user_id, name, role, skills, expertise, resume_path, resume_name, resume_text)
      SELECT ${userId}, ${input.name}, ${input.role}, ${input.skills}, ${input.expertise}, ${pathname}, ${name}, ${resumeText}
      WHERE (${input.revision} = 0 OR EXISTS (
        SELECT 1 FROM brickbybrick.profiles WHERE user_id = ${userId} AND revision = ${input.revision}
      )) AND (${incoming}::text IS NULL OR EXISTS (
        SELECT 1 FROM brickbybrick.resume_objects WHERE user_id = ${userId} AND pathname = ${incoming} AND expires_at > now()
      ))
      ON CONFLICT (user_id) DO UPDATE SET
        name = EXCLUDED.name, role = EXCLUDED.role, skills = EXCLUDED.skills, expertise = EXCLUDED.expertise,
        resume_path = EXCLUDED.resume_path, resume_name = EXCLUDED.resume_name, resume_text = EXCLUDED.resume_text,
        revision = profiles.revision + 1
      WHERE profiles.revision = ${input.revision}
      RETURNING revision, name, role, skills, expertise, resume_name, resume_text
    ), retain AS (
      UPDATE brickbybrick.resume_objects SET expires_at = NULL WHERE pathname = ${incoming} AND user_id = ${userId}
        AND EXISTS (SELECT 1 FROM updated)
    ), retire AS (
      UPDATE brickbybrick.resume_objects SET expires_at = now() WHERE pathname = ${retiring} AND user_id = ${userId}
        AND EXISTS (SELECT 1 FROM updated)
    )
    SELECT * FROM updated
  `
  if (!result) throw new ApiError("Your profile changed or the upload expired. Reload and try again.", 409)
  return publicProfile(result as ProfileRow)
}
