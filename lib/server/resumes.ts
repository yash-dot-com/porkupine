import { del, get } from "@vercel/blob"
import { maxResumeSize } from "../profile"
import { database } from "./db"
import { ApiError } from "./http"
import { extractResumePdf, maxResumeTextLength } from "./resume-pdf"

export function isResumePath(pathname: unknown): pathname is string {
  return typeof pathname === "string" && /^resumes\/[a-f0-9-]{36}\.pdf$/.test(pathname)
}

export async function reserveResumeUpload(userId: string, pathname: string) {
  if (!isResumePath(pathname)) throw new ApiError("Invalid résumé upload path.", 400)
  const sql = database()
  const [reservation] = await sql`
    INSERT INTO brickbybrick.resume_objects (pathname, user_id, expires_at)
    SELECT ${pathname}, ${userId}, now() + interval '10 minutes'
    WHERE (SELECT count(*) FROM brickbybrick.resume_objects WHERE user_id = ${userId} AND expires_at > now()) < 5
    ON CONFLICT (pathname) DO NOTHING
    RETURNING pathname
  `
  if (!reservation) throw new ApiError("Upload limit reached. Try again in a few minutes.", 429)
}

export async function readPendingResume(userId: string, pathname: string) {
  const sql = database()
  const [pending] = await sql`
    SELECT pathname FROM brickbybrick.resume_objects
    WHERE user_id = ${userId} AND pathname = ${pathname} AND expires_at > now()
  `
  if (!pending) throw new ApiError("The résumé upload expired. Choose the PDF again.", 409)
  const result = await get(pathname, { access: "private", useCache: false })
  if (!result || result.statusCode !== 200) throw new ApiError("The uploaded PDF couldn’t be read. Try choosing it again.", 422)
  const stream = result.stream
  if (result.blob.size > maxResumeSize) {
    await stream.cancel()
    throw new ApiError("Choose a PDF that is 8 MB or smaller.", 422)
  }
  const data = new Uint8Array(await new Response(stream).arrayBuffer())
  const { text } = await extractResumePdf(data)
  return text.slice(0, maxResumeTextLength)
}

export async function cleanExpiredResumes() {
  if (!process.env.BLOB_READ_WRITE_TOKEN) return
  const sql = database()
  const rows = await sql`
    SELECT pathname FROM brickbybrick.resume_objects
    WHERE expires_at < now() - interval '1 hour'
      AND NOT EXISTS (SELECT 1 FROM brickbybrick.profiles WHERE profiles.user_id = resume_objects.user_id AND profiles.resume_path = resume_objects.pathname)
    ORDER BY expires_at
    LIMIT 50
  `
  const paths: string[] = rows.map((row) => row.pathname)
  if (!paths.length) return
  await del(paths)
  await sql`DELETE FROM brickbybrick.resume_objects WHERE pathname = ANY(${paths}::text[]) AND expires_at < now() - interval '1 hour'`
}
