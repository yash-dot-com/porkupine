import { stages, type Stage } from "@/lib/applications"
import { requireUser } from "@/lib/server/auth"
import { database } from "@/lib/server/db"
import { ApiError, checkOrigin, errorResponse, privateJson, readJson } from "@/lib/server/http"

function field(value: unknown, label: string, max: number, required = false) {
  if (typeof value !== "string" || value.length > max || (required && !value.trim())) {
    throw new ApiError(`Check the ${label} field and try again.`, 400)
  }
  return value.trim()
}

export async function GET() {
  try {
    const user = await requireUser()
    const applications = await database()`
      SELECT id, company, role, stage, url, notes, revision, updated_at
      FROM brickbybrick.applications WHERE user_id = ${user.id} ORDER BY updated_at DESC, id`
    return privateJson({ applications })
  } catch (error) {
    return errorResponse(error)
  }
}

export async function PUT(request: Request) {
  try {
    checkOrigin(request)
    const user = await requireUser()
    const body = await readJson(request)
    if (!body || typeof body !== "object" || Array.isArray(body)) throw new ApiError("Check the application details.", 400)
    const input = body as Record<string, unknown>
    const id = field(input.id, "application ID", 36, true)
    const revision = input.revision
    if (!/^[\da-f]{8}(-[\da-f]{4}){3}-[\da-f]{12}$/i.test(id) ||
      typeof revision !== "number" || !Number.isSafeInteger(revision) || revision < 0) {
      throw new ApiError("Invalid application reference.", 400)
    }
    const company = field(input.company, "company", 160, true)
    const role = field(input.role, "role", 200, true)
    const stage = field(input.stage, "stage", 20)
    const notes = field(input.notes, "notes", 2500)
    const url = field(input.url, "job link", 2048)
    if (!stages.includes(stage as Stage)) throw new ApiError("Choose an application stage.", 400)
    if (url && !["http:", "https:"].includes(URL.parse(url)?.protocol ?? "")) throw new ApiError("Enter a full http or https job link.", 400)

    const sql = database()
    const rows = revision === 0
      ? await sql`INSERT INTO brickbybrick.applications (user_id, id, company, role, stage, url, notes)
          VALUES (${user.id}, ${id}, ${company}, ${role}, ${stage}, ${url}, ${notes})
          ON CONFLICT (user_id, id) DO NOTHING RETURNING id, company, role, stage, url, notes, revision, updated_at`
      : await sql`UPDATE brickbybrick.applications
          SET company = ${company}, role = ${role}, stage = ${stage}, url = ${url}, notes = ${notes},
            revision = revision + 1, updated_at = now()
          WHERE user_id = ${user.id} AND id = ${id} AND revision = ${revision}
          RETURNING id, company, role, stage, url, notes, revision, updated_at`
    if (rows[0]) return privateJson({ application: rows[0] })
    // A retry after a lost response may already have saved these exact values.
    const [saved] = await sql`SELECT id, company, role, stage, url, notes, revision, updated_at FROM brickbybrick.applications
      WHERE user_id = ${user.id} AND id = ${id}`
    if (saved && saved.company === company && saved.role === role && saved.stage === stage && saved.url === url && saved.notes === notes) {
      return privateJson({ application: saved })
    }
    throw new ApiError("This application changed in another tab. Review the latest saved version before editing again.", 409)
  } catch (error) {
    return errorResponse(error)
  }
}
