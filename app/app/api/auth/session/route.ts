import { NextRequest, NextResponse } from "next/server";
import { getSessionClaims, getSessionFromReq } from "@/lib/session";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const claims = await getSessionClaims(request);
  if (!claims?.sub) {
    return NextResponse.json(
      { error: "session_expired" },
      { status: 401, headers: { "Cache-Control": "no-store" } },
    );
  }

  const session = getSessionFromReq(request) ?? {};
  const realmRoles = claims.realm_access?.roles ?? [];
  const staffRole = claims.staffRole || ["global_admin", "site_admin", "prvis_admin", "grc_admin", "grc_consultant", "consultant"]
    .find((role) => realmRoles.includes(role));

  return NextResponse.json(
    {
      user: {
        userId: claims.sub,
        email: claims.email,
        name: claims.name || claims.preferred_username || claims.email,
        title: claims.title || claims.job_title || claims.designation,
        orgId: session.orgId || claims.orgId || claims.org_id,
        activeOrgId: session.activeOrgId || claims.activeOrgId || session.orgId || claims.orgId || claims.org_id,
        orgName: claims.orgName || claims.org_name || claims.organizationName || claims.organization_name || claims.tenantName || claims.tenant_name,
        activeOrgName: claims.activeOrgName || claims.active_org_name,
        orgs: claims.organizations || [],
        realmRoles,
        staffRole,
      },
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
