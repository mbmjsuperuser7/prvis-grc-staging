import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

// The identity service remains authoritative. This same-origin route only
// forwards the shared session cookie so browsers do not need cross-origin CORS
// permission to call login.prvis.com/api/session directly.
export async function POST(request: NextRequest) {
  const cookie = request.headers.get("cookie") || "";
  const body = await request.text();
  const upstream = await fetch("https://login.prvis.com/api/session", {
    method: "POST",
    cache: "no-store",
    redirect: "manual",
    headers: { "Content-Type": "application/json", cookie },
    body,
  }).catch(() => null);

  if (!upstream) return NextResponse.json({ error: "Workspace service unavailable" }, { status: 502 });
  const payload = await upstream.text();
  const response = new NextResponse(payload, {
    status: upstream.status,
    headers: { "Content-Type": upstream.headers.get("content-type") || "application/json" },
  });
  const getSetCookie = (upstream.headers as Headers & { getSetCookie?: () => string[] }).getSetCookie;
  const cookies = getSetCookie ? getSetCookie.call(upstream.headers) : [upstream.headers.get("set-cookie")].filter(Boolean) as string[];
  for (const value of cookies) response.headers.append("set-cookie", value);
  return response;
}
