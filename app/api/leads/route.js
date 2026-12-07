import { submitLead } from "@/lib/leads/submit-lead";

/**
 * Lead capture over HTTP. The pipeline itself — rate limit, honeypot,
 * validation, delivery — lives in `lib/leads/submit-lead.js`, shared with the
 * form Server Actions in `lib/actions/`; this only adapts it to a JSON POST.
 *
 * Besides the site's own pages, the readiness-checklist tools on
 * media.edstellar.com/tools/ post here (source "ld-tool"). They are another
 * origin, so the browser asks first (OPTIONS) and needs the CORS headers
 * below — granted to that one origin only, never `*`.
 */

export const runtime = "nodejs";

const ALLOWED_ORIGINS = new Set(["https://media.edstellar.com"]);

function corsHeaders(request) {
  const origin = request.headers.get("origin");
  if (!origin || !ALLOWED_ORIGINS.has(origin)) return {};
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };
}

export function OPTIONS(request) {
  return new Response(null, { status: 204, headers: corsHeaders(request) });
}

export async function POST(request) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";

  let body;
  try {
    body = await request.json();
  } catch {
    body = null;
  }

  const { status, body: response } = await submitLead(body, ip);
  return Response.json(response, {
    status,
    headers: {
      ...corsHeaders(request),
      ...(status === 429 ? { "Retry-After": "60" } : {}),
    },
  });
}
