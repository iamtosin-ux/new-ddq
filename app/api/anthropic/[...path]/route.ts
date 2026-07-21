// Keyless Anthropic proxy for this prototype — App Router catch-all at
// /api/anthropic/*. Mirrors the static-template Worker proxy (worker.mjs): the
// server injects ANTHROPIC_API_KEY so browser code never handles a key. Runs
// AFTER the Cloudflare Access gate in proxy.ts. Uses the default Node.js runtime
// — that's what @opennextjs/cloudflare executes on the Worker (not the Edge
// runtime), so there's no `export const runtime = "edge"` here.
//
// In `npm run dev` the request is proxied by next.config / the dev setup the
// same way; in production OpenNext exposes the Worker's ANTHROPIC_API_KEY secret
// as process.env.ANTHROPIC_API_KEY.

const UPSTREAM = "https://api.anthropic.com"
const DEFAULT_VERSION = "2023-06-01"

function cleanKey(value: string | undefined | null): string {
  const v = value ?? ""
  return (v.charCodeAt(0) === 0xfeff ? v.slice(1) : v).trim()
}

function json(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  })
}

// Only the conversational surface is exposed — messages (+ token counting) and
// the model catalog.
function isAllowedUpstreamPath(method: string, path: string): boolean {
  if (method === "POST") {
    return path === "/v1/messages" || path === "/v1/messages/count_tokens"
  }
  if (method === "GET") {
    return /^\/v1\/models(\/[A-Za-z0-9._-]+)?$/.test(path)
  }
  return false
}

async function handler(
  request: Request,
  ctx: { params: Promise<{ path?: string[] }> },
): Promise<Response> {
  const apiKey = cleanKey(process.env.ANTHROPIC_API_KEY)
  if (!apiKey) {
    return json(503, {
      error:
        "Anthropic access for this prototype is not configured (ANTHROPIC_API_KEY secret missing on the Worker).",
    })
  }

  const { path = [] } = await ctx.params
  const upstreamPath = "/" + path.join("/")
  if (!isAllowedUpstreamPath(request.method, upstreamPath)) {
    return json(404, {
      error: `Not proxied: ${request.method} ${upstreamPath}. Available: POST /v1/messages, POST /v1/messages/count_tokens, GET /v1/models.`,
    })
  }

  const headers = new Headers({
    "x-api-key": apiKey,
    "anthropic-version": request.headers.get("anthropic-version") || DEFAULT_VERSION,
    accept: "application/json, text/event-stream",
  })
  const beta = request.headers.get("anthropic-beta")
  if (beta) headers.set("anthropic-beta", beta)
  const contentType = request.headers.get("content-type")
  if (contentType) headers.set("content-type", contentType)

  let upstream: Response
  try {
    upstream = await fetch(UPSTREAM + upstreamPath, {
      method: request.method,
      headers,
      body: request.method === "POST" ? request.body : undefined,
      // @ts-expect-error - duplex is required for a streaming request body
      duplex: "half",
    })
  } catch (err) {
    return json(502, {
      error: `Anthropic upstream unreachable: ${err instanceof Error ? err.message : String(err)}`,
    })
  }

  const respHeaders = new Headers()
  for (const name of ["content-type", "request-id"]) {
    const value = upstream.headers.get(name)
    if (value) respHeaders.set(name, value)
  }
  respHeaders.set("cache-control", "no-store")
  return new Response(upstream.body, { status: upstream.status, headers: respHeaders })
}

export const GET = handler
export const POST = handler
