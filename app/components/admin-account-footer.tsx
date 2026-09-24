"use client";

import { useEffect, useRef, useState } from "react";
import "./admin-account-footer.css";

type AccountUser = { name?: string; email?: string; image?: string };

export default function AdminAccountFooter() {
  const [user, setUser] = useState<AccountUser>({});
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch("https://login.prvis.com/api/auth/session", { credentials: "include" })
      .then((response) => (response.ok ? response.json() : null))
      .then((session) => setUser(session?.user ?? {}))
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    const close = (event: MouseEvent) => {
      if (root.current && !root.current.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const initials =
    user.name
      ?.split(/\s+/)
      .filter(Boolean)
      .map((part) => part[0])
      .join("")
      .toUpperCase()
      .slice(0, 2) || "UA";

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
          <a href="https://dashboard.prvis.com">Home dashboard</a>
          <a className="admin-account-signout" href="https://login.prvis.com/api/auth/logout">Sign out</a>
        </nav>
      )}
      <button type="button" className="admin-account-trigger" aria-expanded={open} onClick={() => setOpen((current) => !current)}>
        <span className="admin-account-avatar" aria-hidden="true">
          {user.image ? <img src={user.image} alt="" /> : initials}
        </span>
        <span className="admin-account-identity">
          <strong>{user.name || "User account"}</strong>
          <small>{user.email || "Account and security"}</small>
        </span>
        <span className="admin-account-chevron" aria-hidden="true">{open ? "⌄" : "⌃"}</span>
      </button>
    </div>
  );
}
