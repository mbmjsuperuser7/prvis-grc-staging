"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import "./workspace-switcher.css";

export type WorkspaceMode =
  | "internal"
  | "internal-administrative"
  | "internal-global"
  | "customer"
  | "customer-administrative";

type OrgClaim = {
  id?: string;
  orgId?: string;
  org_id?: string;
  tenantId?: string;
  tenant_id?: string;
  name?: string;
  displayName?: string;
  display_name?: string;
  legalName?: string;
  legal_name?: string;
  alias?: string;
  role?: string;
  roles?: string[];
  relationship?: string;
};

type SessionUser = {
  name?: string;
  email?: string;
  orgId?: string;
  activeOrgId?: string;
  orgs?: Array<OrgClaim | string>;
  realmRoles?: string[];
  roles?: string[];
  staffRole?: string;
};

type Workspace = {
  key: string;
  name: string;
  label: string;
  initials: string;
  orgId?: string;
  href: string;
};

const ADMIN_ROLES = new Set(["tenant_admin", "org_admin", "org_owner"]);
const PRVIS_ADMIN_ROLES = new Set(["prvis_admin", "grc_admin", "site_admin", "global_admin"]);
const GLOBAL_ROLES = new Set(["site_admin", "global_admin"]);

function initials(name: string) {
  return name.split(/\s+/).filter(Boolean).map((part) => part[0]).join("").toUpperCase().slice(0, 2) || "WS";
}

function roleSet(user?: SessionUser) {
  return new Set([...(user?.realmRoles ?? []), ...(user?.roles ?? []), ...(user?.staffRole ? [user.staffRole] : [])]);
}

function hasAny(values: Set<string>, expected: Set<string>) {
  return [...values].some((value) => expected.has(value));
}

function normaliseOrg(value: OrgClaim | string) {
  if (typeof value === "string") return { id: value, name: value, roles: [] as string[], relationship: "" };
  const id = value.id || value.orgId || value.org_id || value.tenantId || value.tenant_id || value.alias || "";
  const name = value.name || value.displayName || value.display_name || value.legalName || value.legal_name || value.alias || id;
  const roles = [...(value.roles ?? []), ...(value.role ? [value.role] : [])];
  return { id, name, roles, relationship: value.relationship || "" };
}

function buildWorkspaces(user: SessionUser | undefined, current: Workspace): Workspace[] {
  const roles = roleSet(user);
  const staff = Boolean(user?.staffRole) || hasAny(roles, new Set(["prvis_admin", "grc_admin", "grc_consultant", "consultant", "site_admin", "global_admin"]));
  const result: Workspace[] = [];
  const add = (workspace: Workspace) => {
    if (!result.some((item) => item.key === workspace.key || (item.name === workspace.name && item.label === workspace.label))) result.push(workspace);
  };

  add(current);
  if (staff) add({ key: "prvis", name: "PRVIS", label: "Internal workspace", initials: "PR", href: "https://dashboard.prvis.com" });
  if (staff && hasAny(roles, PRVIS_ADMIN_ROLES)) add({ key: "prvis-admin", name: "PRVIS Administration", label: "Internal administrative workspace", initials: "PA", href: "/admin" });
  if (staff && hasAny(roles, GLOBAL_ROLES)) add({ key: "prvis-global", name: "PRVIS Global Administration", label: "Internal global workspace", initials: "PG", href: "https://login.prvis.com/admin/platform" });

  for (const raw of user?.orgs ?? []) {
    const org = normaliseOrg(raw);
    if (!org.id || !org.name) continue;
    const internal = org.relationship === "home" || org.relationship === "internal" || org.id === user?.orgId;
    add({ key: `org:${org.id}`, name: org.name, label: internal ? "Internal workspace" : "Customer workspace", initials: initials(org.name), orgId: org.id, href: "/dashboard" });
    if (org.roles.some((role) => ADMIN_ROLES.has(role))) {
      add({
        key: `org-admin:${org.id}`,
        name: `${org.name} Administration`,
        label: internal ? "Internal administrative workspace" : "Customer administrative workspace",
        initials: initials(`${org.name} Administration`),
        orgId: org.id,
        href: "https://user.prvis.com/org-settings",
      });
    }
  }

  return result;
}

export default function WorkspaceSwitcher({
  name,
  label,
  mode,
}: {
  name: string;
  label: string;
  mode: WorkspaceMode;
}) {
  const [user, setUser] = useState<SessionUser>();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [switching, setSwitching] = useState("");
  const root = useRef<HTMLDivElement>(null);
  const current: Workspace = useMemo(() => ({ key: `current:${mode}`, name, label, initials: initials(name), href: locationPath(mode) }), [name, label, mode]);
  const workspaces = useMemo(() => buildWorkspaces(user, current), [user, current]);
  const filtered = workspaces.filter((item) => `${item.name} ${item.label}`.toLowerCase().includes(query.trim().toLowerCase()));

  useEffect(() => {
    fetch("/api/auth/session", { credentials: "include", cache: "no-store" })
      .then((response) => (response.ok ? response.json() : null))
      .then((session) => setUser(session?.user ?? undefined))
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    const close = (event: MouseEvent) => {
      if (root.current && !root.current.contains(event.target as Node)) setOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", escape);
    };
  }, []);

  async function select(workspace: Workspace) {
    if (workspace.key === current.key) return setOpen(false);
    setSwitching(workspace.key);
    if (workspace.orgId) {
      const response = await fetch("/api/workspaces/switch", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orgId: workspace.orgId }),
      }).catch(() => null);
      if (!response?.ok) {
        setSwitching("");
        return;
      }
    }
    window.location.assign(workspace.href);
  }

  return (
    <div className="workspace-switcher" ref={root} data-workspace-mode={mode}>
      <button type="button" className="workspace-switcher-trigger" aria-haspopup="listbox" aria-expanded={open} onClick={() => setOpen((value) => !value)}>
        <span className="workspace-switcher-avatar" aria-hidden="true">{current.initials}</span>
        <span className="workspace-switcher-copy"><strong>{name}</strong><small>{label}</small></span>
        <span className="workspace-switcher-chevron" aria-hidden="true">⌄</span>
      </button>
      {open && (
        <div className="workspace-switcher-menu">
          <label className="workspace-switcher-search"><span className="sr-only">Find workspace</span><input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Find workspace" /></label>
          <div className="workspace-switcher-options" role="listbox" aria-label="Available workspaces">
            {filtered.map((workspace) => (
              <button type="button" role="option" aria-selected={workspace.key === current.key} disabled={Boolean(switching)} key={workspace.key} onClick={() => select(workspace)}>
                <span className="workspace-switcher-option-avatar">{workspace.initials}</span>
                <span><strong>{workspace.name}</strong><small>{workspace.label}</small></span>
                {switching === workspace.key && <em>Opening…</em>}
              </button>
            ))}
            {!filtered.length && <p>No assigned workspace matches your search.</p>}
          </div>
        </div>
      )}
    </div>
  );
}

function locationPath(mode: WorkspaceMode) {
  if (mode === "internal-administrative") return "/admin";
  if (mode === "internal-global") return "https://login.prvis.com/admin/platform";
  return "/dashboard";
}
