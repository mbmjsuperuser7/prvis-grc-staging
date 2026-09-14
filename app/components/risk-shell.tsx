"use client";

import { ChevronDown, CircleHelp, Settings, ShieldCheck } from "lucide-react";

const main = [
  ["Home", "/"],
  ["My work", "/my-work.html"],
  ["Programmes", "/programme.html"],
  ["Standards", "/control-library"],
  ["Controls & checks", "/controls.html"],
  ["Risk management", "/risk-management"],
  ["Third parties", "/third-parties"],
] as const;

export function RiskSidebar() {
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
        {main.map(([label, href]) => (
          <a
            href={href}
            className={label === "Risk management" ? "active" : ""}
            key={label}
          >
            <span>{label}</span>
            {label === "Standards" && <em>3</em>}
          </a>
        ))}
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

export type RiskSection =
  | "risks"
  | "setup"
  | "registers"
  | "categories"
  | "criteria"
  | "library"
  | "reviews"
  | "reports";

export function RiskNav({ active }: { active: RiskSection }) {
  const links: [RiskSection, string, string][] = [
    ["risks", "Risks", "/risk-management"],
    ["setup", "Setup", "/risk-management/setup"],
    ["registers", "Registers", "/risk-management/registers"],
    ["categories", "Categories", "/risk-management/categories"],
    ["criteria", "Scoring criteria", "/risk-management/criteria"],
    ["library", "Risk library", "/risk-management/library"],
    ["reviews", "Reviews", "/risk-management/reviews"],
    ["reports", "Reports", "/risk-management/reports"],
  ];
  return (
    <nav className="risk-foundation-nav" aria-label="Risk management sections">
      {links.map(([key, label, href]) => (
        <a className={active === key ? "active" : ""} href={href} key={key}>
          {label}
        </a>
      ))}
    </nav>
  );
}

export function RiskRecordNav({
  active,
}: {
  active:
    | "record"
    | "assessment"
    | "treatment"
    | "acceptance"
    | "monitoring"
    | "history";
}) {
  const links = [
    ["record", "Risk record", "/risk-management/risks/r-031"],
    ["assessment", "Assessment", "/risk-management/risks/r-031/assessment"],
    ["treatment", "Treatment", "/risk-management/risks/r-031/treatment"],
    ["acceptance", "Acceptance", "/risk-management/risks/r-031/acceptance"],
    ["monitoring", "Monitoring", "/risk-management/risks/r-031/monitoring"],
    ["history", "History", "/risk-management/risks/r-031/history"],
  ] as const;
  return (
    <nav className="risk-record-nav" aria-label="Risk record sections">
      {links.map(([key, label, href]) => (
        <a className={active === key ? "active" : ""} href={href} key={key}>
          {label}
        </a>
      ))}
    </nav>
  );
}
