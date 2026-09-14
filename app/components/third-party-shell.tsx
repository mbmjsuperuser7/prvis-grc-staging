"use client";

import { ChevronDown, CircleHelp, Settings, ShieldCheck } from "lucide-react";

const nav = [
  "Home",
  "My work",
  "Programmes",
  "Standards",
  "Controls & checks",
  "Risk management",
  "Third parties",
  "Audits",
  "Trust Centre",
];
const customerHref: Record<string, string> = {
  Home: "/",
  "My work": "/my-work.html",
  Programmes: "/programme.html",
  Standards: "/control-library",
  "Controls & checks": "/controls.html",
  "Risk management": "/risk-management",
  "Third parties": "/third-parties",
};

export function ThirdPartySidebar({
  portal = false,
  portalActive = "requests",
}: {
  portal?: boolean;
  portalActive?: "requests" | "evidence" | "profile" | "members";
}) {
  if (portal)
    return (
      <aside className="prvis-sidebar vendor-sidebar">
        <div className="prvis-brand">
          <span className="prvis-mark">
            <ShieldCheck size={18} />
          </span>
          <strong>PRVIS</strong>
        </div>
        <button className="org-switch">
          <span>CD</span>
          <div>
            <strong>CloudDesk</strong>
            <small>Vendor workspace</small>
          </div>
          <ChevronDown size={15} />
        </button>
        <nav>
          <p>Assessments</p>
          <a
            className={portalActive === "requests" ? "active" : ""}
            href="/third-parties/portal"
          >
            <span>Customer requests</span>
            <em>3</em>
          </a>
          <a href="/third-parties">
            <span>Our vendor assessments</span>
          </a>
          <a
            className={portalActive === "evidence" ? "active" : ""}
            href="/third-parties/portal/evidence"
          >
            <span>Approved evidence</span>
          </a>
          <a
            className={portalActive === "profile" ? "active" : ""}
            href="/third-parties/portal/profile"
          >
            <span>Organisation profile</span>
          </a>
          <a
            className={portalActive === "members" ? "active" : ""}
            href="/third-parties/portal/members"
          >
            <span>Members and access</span>
          </a>
        </nav>
        <div className="side-bottom">
          <a href="#">
            <CircleHelp size={16} />
            Help & guidance
          </a>
          <a href="#">
            <Settings size={16} />
            Settings
          </a>
          <div className="signed-user">
            <span>NE</span>
            <div>
              <strong>Nora Ellis</strong>
              <small>Vendor responder</small>
            </div>
            <ChevronDown size={14} />
          </div>
        </div>
      </aside>
    );
  return (
    <aside className="prvis-sidebar">
      <div className="prvis-brand">
        <span className="prvis-mark">
          <ShieldCheck size={18} />
        </span>
        <strong>PRVIS</strong>
      </div>
      <button className="org-switch">
        <span>AC</span>
        <div>
          <strong>Acme Cloud</strong>
          <small>Customer workspace</small>
        </div>
        <ChevronDown size={15} />
      </button>
      <nav>
        <p>Workspace</p>
        {nav.map((label) =>
          customerHref[label] ? (
            <a
              href={customerHref[label]}
              className={label === "Third parties" ? "active" : ""}
              key={label}
            >
              <span>{label}</span>
              {label === "Standards" && <em>3</em>}
            </a>
          ) : (
            <span
              className="nav-unavailable"
              aria-disabled="true"
              title="Page not yet built"
              key={label}
            >
              <span>{label}</span>
            </span>
          ),
        )}
      </nav>
      <div className="side-bottom">
        <a href="#">
          <CircleHelp size={16} />
          Help & guidance
        </a>
        <a href="#">
          <Settings size={16} />
          Settings
        </a>
        <div className="signed-user">
          <span>MC</span>
          <div>
            <strong>Maria Chen</strong>
            <small>Programme owner</small>
          </div>
          <ChevronDown size={14} />
        </div>
      </div>
    </aside>
  );
}

export function ThirdPartyNav({
  active,
}: {
  active: "relationships" | "assessments" | "risks" | "monitoring" | "setup";
}) {
  const links = [
    { key: "relationships", label: "Relationships", href: "/third-parties" },
    {
      key: "assessments",
      label: "Assessments",
      href: "/third-parties/assessments",
    },
    { key: "risks", label: "Third-party risks", href: "/third-parties/risks" },
    {
      key: "monitoring",
      label: "Monitoring",
      href: "/third-parties/monitoring",
    },
    { key: "setup", label: "Setup", href: "/third-parties/setup" },
  ] as const;
  return (
    <nav className="tp-subnav">
      {links.map((link) => (
        <a
          className={active === link.key ? "active" : ""}
          href={link.href}
          key={link.key}
        >
          {link.label}
        </a>
      ))}
    </nav>
  );
}

export function RiskBandStrip({
  counts,
  total,
}: {
  counts: { severe: number; high: number; moderate: number; low: number };
  total: number;
}) {
  const entries = [
    { key: "severe", label: "Severe", value: counts.severe },
    { key: "high", label: "High", value: counts.high },
    { key: "moderate", label: "Moderate", value: counts.moderate },
    { key: "low", label: "Low", value: counts.low },
  ] as const;
  return (
    <section className="tp-risk-distribution">
      <div className="risk-method">
        <small>Active risk method</small>
        <strong>RM-001 v3 · 5 × 5</strong>
        <span>Acme&apos;s approved organisational risk methodology</span>
      </div>
      <div className="risk-bands">
        {entries.map((item) => (
          <div className={item.key} key={item.key}>
            <i />
            <span>
              <strong>{item.value}</strong>
              <small>{item.label}</small>
            </span>
          </div>
        ))}
      </div>
      <div className="risk-scale">
        <span>Residual risk distribution</span>
        <div>
          {entries.map((item) => (
            <i
              className={item.key}
              style={{
                width: `${Math.max(5, (item.value / Math.max(1, total)) * 100)}%`,
              }}
              key={item.key}
            />
          ))}
        </div>
        <small>{total} active third-party risks</small>
      </div>
    </section>
  );
}
