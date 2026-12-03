import { requireUser } from "@/lib/server/auth"
import { checkOrigin, errorResponse, privateJson } from "@/lib/server/http"
import { matchState } from "@/lib/server/matches"

export const maxDuration = 60

export async function GET() {
  try {
    const user = await requireUser()
    return privateJson(await matchState(user.id))
  } catch (error) {
    return errorResponse(error)
  }
}

export async function POST(request: Request) {
  try {
    checkOrigin(request)
    const user = await requireUser()
    return privateJson(await matchState(user.id, true))
  } catch (error) {
    return errorResponse(error)
  }
}
