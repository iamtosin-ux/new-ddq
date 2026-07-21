import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { createRemoteJWKSet, jwtVerify } from "jose"

// Next 16's `proxy.ts` — the modern middleware convention — runs the Cloudflare
// Access gate. This is the file your dev server sees: `proxy.ts` emits NO
// "middleware is deprecated" warning, and the dev bypass below keeps `next dev`
// from 403'ing. It runs on the Node.js runtime.
//
// At DEPLOY this can't ship as-is: @opennextjs/cloudflare requires EDGE
// middleware and rejects a Node `proxy.ts` ("Node.js middleware is not currently
// supported. Consider switching to Edge Middleware."). So `vui-run deploy`
// transiently rewrites this file to an edge `middleware.ts` for the OpenNext
// build only, then restores `proxy.ts` (see utils/cloudflare.ts
// materializeEdgeMiddleware). You never see `middleware.ts` — or the deprecation
// warning — in your dev loop.

// --- Cloudflare Access gate --------------------------------------------------
// On a Worker custom domain the Worker IS the origin, so a hostname-scoped CF
// Access app does NOT enforce at the edge — we validate the Access assertion
// ourselves and FAIL CLOSED. POLICY_AUD + TEAM_DOMAIN are injected as Worker
// secrets by the dashboard's /api/proto/publish at publish time.
// ACCESS_DEV_BYPASS=1 (.dev.vars) skips the gate for local
// `wrangler`/OpenNext preview only — it is NEVER injected on a deployed Worker.
let jwksCache: ReturnType<typeof createRemoteJWKSet> | undefined
function jwks(teamDomain: string) {
  jwksCache ??= createRemoteJWKSet(new URL(`${teamDomain}/cdn-cgi/access/certs`))
  return jwksCache
}

async function accessAllowed(request: NextRequest): Promise<boolean> {
  // `next dev` (development) has no Access in front of it and never sets the
  // Worker secrets, so the gate would otherwise 403 the whole app locally.
  // Open it in dev only — the deployed Worker and `opennextjs-cloudflare
  // preview` both run with NODE_ENV=production, so production stays fail-closed.
  if (process.env.NODE_ENV !== "production") return true
  if (process.env.ACCESS_DEV_BYPASS === "1") return true
  const teamDomain = process.env.TEAM_DOMAIN?.replace(/\/$/, "")
  const aud = process.env.POLICY_AUD
  if (!teamDomain || !aud) return false // not yet published → fail closed
  const token =
    request.headers.get("cf-access-jwt-assertion") ??
    request.cookies.get("CF_Authorization")?.value
  if (!token) return false
  try {
    await jwtVerify(token, jwks(teamDomain), { issuer: teamDomain, audience: aud })
    return true
  } catch {
    return false
  }
}

export async function proxy(request: NextRequest) {
  // Cloudflare Access (Vega SSO — Google or email-OTP) is the ONLY auth gate;
  // it applies to every matched path, incl. /api. There is no in-app password.
  if (!(await accessAllowed(request))) {
    return new NextResponse("Forbidden", { status: 403 })
  }
  return NextResponse.next()
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
}
