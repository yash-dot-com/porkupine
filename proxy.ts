import { clerkMiddleware } from "@clerk/nextjs/server"
import { NextResponse, type NextFetchEvent, type NextRequest } from "next/server"

import { authConfigured } from "./lib/server/auth-config"

const origin = process.env.CLERK_APP_ORIGIN || "http://localhost:3000"
const updateSession = authConfigured() ? clerkMiddleware({ authorizedParties: [origin] }) : null

export function proxy(request: NextRequest, event: NextFetchEvent) {
  return updateSession ? updateSession(request, event) : NextResponse.next()
}

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/api/:path*",
  ],
}
