"use client";

import { useMemo, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  CircleHelp,
  Clock3,
  FileCheck2,
  Settings,
  ShieldCheck,
  TriangleAlert,
} from "lucide-react";

type WorkStatus = "overdue" | "due-today" | "due-soon" | "blocked" | "review";
type Field = { label: string; value: string; available: boolean };
type WorkItem = {
  id: string;
  title: string;
  source: string;
  standard: string[];
  area: string;
  control: string;
  due: string;
  status: WorkStatus;
  guidance: string;
  fields: Field[];
};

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
const statusLabel: Record<WorkStatus, string> = {
  overdue: "Overdue",
  "due-today": "Due today",
  "due-soon": "Due soon",
  blocked: "Blocked",
  review: "Awaiting review",
};
const work: WorkItem[] = [
  {
    id: "T-208",
    title: "Confirm MFA enforcement exceptions",
    source: "Identity access control",
    standard: ["ISO 27001", "SOC 2", "NIS2"],
    area: "Identity and access management",
    control:
      "Access to information and associated assets must be restricted in accordance with the established access-control policy.",
    due: "4 Sep",
    status: "due-soon",
    guidance:
      "Confirm every account excluded from MFA, record the business and technical reason, identify the approving risk owner and give each exception an expiry date.",
    fields: [
      {
        label: "In-scope accounts",
        value: "184 accounts imported",
        available: true,
      },
      {
        label: "MFA exceptions",
        value: "6 exceptions detected",
        available: true,
      },
      {
        label: "Business justification",
        value: "Missing for 2 exceptions",
        available: false,
      },
      { label: "Risk-owner approval", value: "Missing", available: false },
      { label: "Exception expiry", value: "4 of 6 recorded", available: false },
    ],
  },
  {
    id: "T-193",
    title: "Complete management review minutes",
    source: "ISO 27001 programme",
    standard: ["ISO 27001"],
    area: "Governance and management review",
    control:
      "Top management must review the ISMS at planned intervals to ensure its continuing suitability, adequacy and effectiveness.",
    due: "31 Aug",
    status: "overdue",
    guidance:
      "Record who attended, the information reviewed, decisions made, resources approved and every resulting action with an owner and due date.",
    fields: [
      { label: "Meeting date", value: "28 Aug 2026", available: true },
      { label: "Attendees", value: "7 participants", available: true },
      { label: "Required inputs", value: "9 of 11 covered", available: false },
      { label: "Management decisions", value: "Missing", available: false },
      { label: "Actions and owners", value: "Draft only", available: false },
    ],
  },
  {
    id: "T-221",
    title: "Validate leaver access revocation",
    source: "Common control CC-AC-002",
    standard: ["ISO 27001", "SOC 2", "GDPR"],
    area: "Personnel and access lifecycle",
    control:
      "Access rights must be removed promptly when employment or engagement ends.",
    due: "Today",
    status: "due-today",
    guidance:
      "Reconcile the authoritative leaver population against identity, application and device records. Investigate unmatched accounts and retain proof of verified revocation.",
    fields: [
      {
        label: "Leaver population",
        value: "12 leavers confirmed",
        available: true,
      },
      { label: "Identity accounts", value: "12 matched", available: true },
      {
        label: "Application accounts",
        value: "47 of 49 verified",
        available: false,
      },
      {
        label: "Device recovery",
        value: "11 of 12 confirmed",
        available: false,
      },
      { label: "Reviewer conclusion", value: "Not recorded", available: false },
    ],
  },
  {
    id: "T-229",
    title: "Approve recruitment DPIA",
    source: "Privacy assessment",
    standard: ["GDPR"],
    area: "Privacy risk management",
    control:
      "High-risk personal-data processing must be assessed before processing begins and residual risks must receive the required approval.",
    due: "8 Sep",
    status: "review",
    guidance:
      "Review the processing purpose, necessity, data flows, risks, safeguards and residual-risk decision. Return incomplete sections instead of approving conditionally without evidence.",
    fields: [
      { label: "Processing description", value: "Complete", available: true },
      { label: "Data-flow map", value: "Attached", available: true },
      { label: "Risk assessment", value: "8 risks assessed", available: true },
      { label: "DPO consultation", value: "Comment received", available: true },
      {
        label: "Residual-risk approval",
        value: "Awaiting your decision",
        available: false,
      },
    ],
  },
  {
    id: "T-235",
    title: "Respond to Stage 1 evidence request",
    source: "Certification audit",
    standard: ["ISO 27001"],
    area: "External audit",
    control:
      "The organisation must provide controlled, current evidence supporting the defined ISMS scope and readiness for certification assessment.",
    due: "10 Sep",
    status: "blocked",
    guidance:
      "Provide the approved scope, current Statement of Applicability and risk-treatment plan. The package cannot be released until the scope owner resolves the pending boundary change.",
    fields: [
      { label: "Approved scope", value: "Change pending", available: false },
      {
        label: "Statement of Applicability",
        value: "Version 3 approved",
        available: true,
      },
      {
        label: "Risk-treatment plan",
        value: "Current to 1 Sep",
        available: true,
      },
      { label: "Package reviewer", value: "Aisha Rao", available: true },
      {
        label: "Release approval",
        value: "Blocked by scope change",
        available: false,
      },
    ],
  },
];

const intent = [
  {
    label: "Continue programme",
    detail: "Resume the next eligible implementation step",
    icon: ArrowRight,
    filter: "all",
  },
  {
    label: "Finish urgent work",
    detail: "2 overdue or due today",
    icon: Clock3,
    filter: "urgent",
  },
  {
    label: "Review decisions",
    detail: "Approvals waiting for you",
    icon: FileCheck2,
    filter: "review",
  },
  {
    label: "Resolve blockers",
    detail: "1 item cannot progress",
    icon: TriangleAlert,
    filter: "blocked",
  },
];

export default function MyWorkPage() {
  const [selectedId, setSelectedId] = useState("T-221");
  const [filter, setFilter] = useState("all");
  const visible = useMemo(
    () =>
      work.filter(
        (item) =>
          filter === "all" ||
          (filter === "urgent" &&
            (item.status === "overdue" || item.status === "due-today")) ||
          item.status === filter,
      ),
    [filter],
  );
  const selected = work.find((item) => item.id === selectedId) || work[0];
  return (
    <div className="prvis-app my-work-app">
      <aside className="prvis-sidebar">
        <div className="prvis-brand">
          <span className="prvis-mark">
            <ShieldCheck size={18} />
          </span>
          <strong>PRVIS</strong>
        </div>
        <button className="org-switch" type="button">
          <span>AC</span>
          <div>
            <strong>Acme Cloud</strong>
            <small>Customer workspace</small>
          </div>
          <ChevronDown size={15} />
        </button>
        <nav aria-label="Main navigation">
          <p>Workspace</p>
          {nav.map((label) => {
            const href =
              label === "Home"
                ? "/"
                : label === "My work"
                  ? "/my-work.html"
                  : label === "Programmes"
                    ? "/programme.html"
                    : label === "Standards"
                      ? "/control-library"
                      : label === "Controls & checks"
                        ? "/controls.html"
                        : label === "Risk management"
                          ? "/risk-management"
                          : label === "Third parties"
                            ? "/third-parties"
                            : null;
            return href ? (
              <a
                href={href}
                className={label === "My work" ? "active" : ""}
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
            );
          })}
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
      <main className="programme-main">
        <header
          className="workspace-topbar"
          aria-label="Reserved page navigation"
        />
        <div className="programme-content work-content">
          <section className="programme-title">
            <div>
              <h1>My work</h1>
              <span>
                Decisions and actions assigned to you across the compliance
                programme.
              </span>
            </div>
          </section>
          <section className="work-intent">
            <div className="work-section-heading">
              <h2>What do you want to achieve today?</h2>
            </div>
            <div className="intent-grid">
              {intent.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.label}
                    className={filter === item.filter ? "selected" : ""}
                    onClick={() => setFilter(item.filter)}
                  >
                    <Icon size={16} />
                    <span>
                      <strong>{item.label}</strong>
                      <small>{item.detail}</small>
                    </span>
                    <ArrowRight size={14} />
                  </button>
                );
              })}
            </div>
          </section>
          <section className="work-list-section">
            <header>
              <div>
                <h2>Tasks assigned to me</h2>
                <span>{visible.length} shown</span>
              </div>
              <div className="work-filters">
                {[
                  ["all", "All"],
                  ["urgent", "Urgent"],
                  ["review", "Review"],
                  ["blocked", "Blocked"],
                ].map(([value, label]) => (
                  <button
                    key={value}
                    className={filter === value ? "active" : ""}
                    onClick={() => setFilter(value)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </header>
            <div className="work-list-head">
              <span>Task</span>
              <span>Source</span>
              <span>Due</span>
              <span>Status</span>
            </div>
            <div className="work-list">
              {visible.map((item) => (
                <button
                  key={item.id}
                  className={`work-row ${selectedId === item.id ? "selected" : ""}`}
                  onClick={() => setSelectedId(item.id)}
                >
                  <span className="work-task">
                    <strong>{item.title}</strong>
                    <small>
                      {item.id} · {item.standard.join(" · ")}
                    </small>
                  </span>
                  <span>{item.source}</span>
                  <span>{item.due}</span>
                  <span className={`work-status ${item.status}`}>
                    <i />
                    {statusLabel[item.status]}
                  </span>
                </button>
              ))}
            </div>
            {visible.length === 0 && (
              <div className="work-empty">
                <CheckCircle2 size={18} />
                <span>No tasks match this view.</span>
              </div>
            )}
          </section>
        </div>
      </main>
      <aside className="context-pane work-context" aria-live="polite">
        <div
          className="context-utility-bar"
          aria-label="Reserved contextual navigation"
        />
        <div className="context-top">
          <p>SELECTED TASK</p>
          <span className={`status-pill ${selected.status}`}>
            {statusLabel[selected.status]}
          </span>
          <h2>{selected.title}</h2>
          <span>
            {selected.id} · Due {selected.due}
          </span>
        </div>
        <div className="context-body">
          <section>
            <small>Applies to</small>
            <div className="standard-tags">
              {selected.standard.map((value) => (
                <span key={value}>{value}</span>
              ))}
            </div>
            <dl className="task-map">
              <div>
                <dt>Knowledge area</dt>
                <dd>{selected.area}</dd>
              </div>
              <div>
                <dt>Source</dt>
                <dd>{selected.source}</dd>
              </div>
            </dl>
          </section>
          <section>
            <small>Control statement</small>
            <p>{selected.control}</p>
          </section>
          <section className="guidance-block">
            <small>How to fulfil it</small>
            <p>{selected.guidance}</p>
          </section>
          <section>
            <small>Required information</small>
            <div className="required-fields">
              {selected.fields.map((field) => (
                <div key={field.label}>
                  <span className={field.available ? "available" : "missing"}>
                    {field.available ? (
                      <CheckCircle2 size={12} />
                    ) : (
                      <TriangleAlert size={12} />
                    )}
                  </span>
                  <p>
                    <strong>{field.label}</strong>
                    <small>{field.value}</small>
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>
        <div className="context-footer">
          <button className="secondary-action">Open source record</button>
          <button className="primary-action">
            Work on task
            <ArrowRight size={13} />
          </button>
        </div>
      </aside>
    </div>
  );
}
