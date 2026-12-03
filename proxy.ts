import { authkitProxy } from "@workos-inc/authkit-nextjs"
import { NextResponse, type NextFetchEvent, type NextRequest } from "next/server"

import { authConfigured } from "./lib/server/auth-config"

const updateSession = authConfigured() ? authkitProxy() : null

export function proxy(request: NextRequest, event: NextFetchEvent) {
  return updateSession ? updateSession(request, event) : NextResponse.next()
}

export const config = {
  matcher: [
    "/sign-in", "/profile", "/callback", "/api/applications", "/api/discovery",
    "/api/profile/:path*", "/api/matches", "/api/job-matches",
  ],
}
