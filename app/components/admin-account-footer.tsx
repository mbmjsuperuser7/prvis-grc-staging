"use client";

import { useEffect, useRef, useState } from "react";
import "./admin-account-footer.css";

export type AccountUser = {
  name?: string;
  email?: string;
  title?: string;
  staffRole?: string;
  realmRoles?: string[];
  realm_access?: { roles?: string[] };
  roles?: string[];
  orgId?: string;
  activeOrgId?: string;
  orgs?: Array<{ id?: string; orgId?: string; role?: string; roles?: string[] }>;
  organizations?: Array<{ id?: string; orgId?: string; role?: string; roles?: string[] }>;
};

function humanise(value: string) {
  return value.replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function displayRole(user: AccountUser) {
  const organisations = user.orgs ?? user.organizations ?? [];
  const membership = organisations.find((org) => (org.id || org.orgId) === (user.activeOrgId || user.orgId));
  const roles = new Set([...(user.realmRoles ?? user.realm_access?.roles ?? []), ...(user.roles ?? []), ...(membership?.roles ?? []), ...(membership?.role ? [membership.role] : []), ...(user.staffRole ? [user.staffRole] : [])]);
  const priority = [
    ["global_admin", "Global Administrator"],
    ["site_admin", "Global Administrator"],
    ["prvis_admin", "PRVIS Administrator"],
    ["grc_admin", "GRC Administrator"],
    ["tenant_admin", "Tenant Administrator"],
    ["org_admin", "Organisation Administrator"],
    ["org_owner", "Organisation Owner"],
    ["grc_consultant", "GRC Consultant"],
    ["consultant", "Consultant"],
    ["auditor", "Auditor"],
    ["reader", "Reader"],
  ] as const;
  return priority.find(([role]) => roles.has(role))?.[1] || user.title || (user.staffRole ? humanise(user.staffRole) : "PRVIS user");
}

export default function AdminAccountFooter({ initialUser }: { initialUser?: AccountUser }) {
  const [user, setUser] = useState<AccountUser>(initialUser ?? {});
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (initialUser) return;
    fetch("/api/auth/session", { credentials: "include", cache: "no-store" })
      .then((response) => (response.ok ? response.json() : null))
      .then((session) => setUser(session?.user ?? {}))
      .catch(() => undefined);
  }, [initialUser]);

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

  const initials =
    user.name
      ?.split(/\s+/)
      .filter(Boolean)
      .map((part) => part[0])
      .join("")
      .toUpperCase()
      .slice(0, 2) || "UA";
  const role = displayRole(user);

  return (
    <div className="admin-account-footer" ref={root}>
      {open && (
        <nav className="admin-account-menu" aria-label="User account">
          <div className="admin-account-summary">
            <strong>{user.name || "User account"}</strong>
            <small>{user.email || "Signed-in PRVIS user"}</small>
          </div>
          <a href="https://user.prvis.com">My profile</a>
          <a href="https://user.prvis.com/auth">Sign-in &amp; security</a>
          <a href="https://user.prvis.com/linked-accounts">Linked accounts</a>
          <a href="https://user.prvis.com/notifications">Notifications</a>
          <a href="https://user.prvis.com/org-settings">Organisation settings</a>
          <a href="/admin">Admin panel</a>
          <a className="admin-account-signout" href="https://login.prvis.com/api/auth/logout">Sign out</a>
        </nav>
      )}
      <button type="button" className="admin-account-trigger" aria-expanded={open} onClick={() => setOpen((current) => !current)}>
        <span className="admin-account-avatar" aria-hidden="true">
          {initials}
        </span>
        <span className="admin-account-identity">
          <strong>{user.name || "User account"}</strong>
          <small>{role}</small>
        </span>
        <span className="admin-account-chevron" aria-hidden="true">{open ? "⌄" : "⌃"}</span>
      </button>
    </div>
  );
}
