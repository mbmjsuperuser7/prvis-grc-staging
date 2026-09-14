"use client";

import "../../check.html/shared.css";
import "../third-parties.css";
import { useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  CircleHelp,
  ClipboardCheck,
  Clock3,
  FileCheck2,
  Link2,
  LockKeyhole,
  MessageSquare,
  Plus,
  Settings,
  ShieldCheck,
  TriangleAlert,
  Users,
} from "lucide-react";
import {
  EntityListView,
  ListColumn,
  ListFacet,
  ListSegment,
} from "@/components/entity-list-view";
import {
  ThirdPartyNav,
  ThirdPartySidebar,
} from "@/components/third-party-shell";
import {
  FocusedEditField,
  InlineEditField,
} from "@/components/inline-edit-field";

type Assessment = {
  id: string;
  vendor: string;
  title: string;
  type: string;
  tier: "Critical" | "High" | "Moderate";
  owner: string;
  status:
    "Waiting on vendor" | "Analyst review" | "Follow-up required" | "Complete";
  due: string;
  questions: string;
  evidence: string;
  findings: number;
  decision: string;
  respondent: string;
  documents: string[];
  linkedRisks: string[];
  fields: { label: string; value: string; available: boolean }[];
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
const assessments: Assessment[] = [
  {
    id: "TPA-026",
    vendor: "CloudDesk",
    title: "Cloud service security assessment",
    type: "Onboarding",
    tier: "High",
    owner: "Daniel Weber",
    status: "Waiting on vendor",
    due: "12 Sep 2026",
    questions: "18 / 42",
    evidence: "4 / 9",
    findings: 2,
    decision: "Pending",
    respondent: "Nora Ellis · CloudDesk Security",
    documents: [
      "ISO 27001 certificate",
      "Data processing agreement",
      "SOC 2 Type II requested",
    ],
    linkedRisks: [
      "TPR-031 · Customer information exposure",
      "TPR-032 · Service dependency",
    ],
    fields: [
      {
        label: "Assessment scope",
        value: "Customer information and SSO",
        available: true,
      },
      { label: "Named respondent", value: "Nora Ellis", available: true },
      { label: "Questionnaire", value: "18 of 42 answered", available: false },
      {
        label: "Required evidence",
        value: "4 of 9 received",
        available: false,
      },
      { label: "Analyst conclusion", value: "Not recorded", available: false },
    ],
  },
  {
    id: "TPA-022",
    vendor: "Northstar Payroll",
    title: "Annual supplier security review",
    type: "Annual review",
    tier: "Critical",
    owner: "Jonas Keller",
    status: "Analyst review",
    due: "9 Sep 2026",
    questions: "64 / 64",
    evidence: "11 / 11",
    findings: 1,
    decision: "Pending",
    respondent: "Priya Raman · Security Assurance",
    documents: [
      "SOC 2 Type II",
      "Penetration-test summary",
      "Business continuity test",
    ],
    linkedRisks: ["TPR-024 · Payroll service outage"],
    fields: [
      {
        label: "Assessment scope",
        value: "Payroll processing service",
        available: true,
      },
      { label: "Questionnaire", value: "Complete", available: true },
      {
        label: "Required evidence",
        value: "11 of 11 received",
        available: true,
      },
      { label: "Exception review", value: "1 item open", available: false },
      { label: "Analyst conclusion", value: "Draft", available: false },
    ],
  },
  {
    id: "TPA-019",
    vendor: "Atlas Hosting",
    title: "Critical infrastructure reassessment",
    type: "Periodic review",
    tier: "Critical",
    owner: "Lena Hoffmann",
    status: "Follow-up required",
    due: "6 Sep 2026",
    questions: "38 / 38",
    evidence: "8 / 8",
    findings: 3,
    decision: "Approve with conditions",
    respondent: "Marc Dubois · Compliance",
    documents: ["ISO 27001 certificate", "SOC 2 Type II", "Resilience report"],
    linkedRisks: [
      "TPR-018 · Recovery capability",
      "TPR-019 · Subprocessor visibility",
    ],
    fields: [
      { label: "Questionnaire", value: "Complete", available: true },
      { label: "Assurance documents", value: "Reviewed", available: true },
      { label: "Findings", value: "3 recorded", available: true },
      {
        label: "Vendor actions",
        value: "2 responses overdue",
        available: false,
      },
      { label: "Final decision", value: "Awaiting owner", available: false },
    ],
  },
  {
    id: "TPA-017",
    vendor: "Beacon Support",
    title: "Customer support processor review",
    type: "Onboarding",
    tier: "Moderate",
    owner: "Maria Chen",
    status: "Complete",
    due: "Completed 28 Aug",
    questions: "30 / 30",
    evidence: "6 / 6",
    findings: 0,
    decision: "Approved",
    respondent: "Evan Scott · Operations",
    documents: ["Security overview", "DPA", "Subprocessor list"],
    linkedRisks: [],
    fields: [
      { label: "Questionnaire", value: "Complete", available: true },
      { label: "Evidence", value: "6 of 6 accepted", available: true },
      { label: "Decision", value: "Approved", available: true },
      { label: "Next review", value: "28 Aug 2027", available: true },
    ],
  },
  {
    id: "TPA-028",
    vendor: "MetricFlow",
    title: "Analytics platform initial review",
    type: "Onboarding",
    tier: "High",
    owner: "Aisha Khan",
    status: "Waiting on vendor",
    due: "18 Sep 2026",
    questions: "0 / 36",
    evidence: "1 / 7",
    findings: 0,
    decision: "Pending",
    respondent: "Invitation not accepted",
    documents: ["Privacy notice"],
    linkedRisks: [],
    fields: [
      {
        label: "Assessment scope",
        value: "Product analytics",
        available: true,
      },
      {
        label: "Named respondent",
        value: "Invitation pending",
        available: false,
      },
      { label: "Questionnaire", value: "Not started", available: false },
      {
        label: "Required evidence",
        value: "1 of 7 received",
        available: false,
      },
    ],
  },
];
const segments: ListSegment<Assessment>[] = [
  { key: "active", label: "Active", match: (a) => a.status !== "Complete" },
  {
    key: "waiting",
    label: "Waiting on vendor",
    match: (a) => a.status === "Waiting on vendor",
  },
  {
    key: "review",
    label: "In review",
    match: (a) =>
      a.status === "Analyst review" || a.status === "Follow-up required",
  },
  { key: "complete", label: "Complete", match: (a) => a.status === "Complete" },
  { key: "all", label: "All", match: () => true },
];
const facets: ListFacet<Assessment>[] = [
  {
    key: "status",
    label: "Assessment status",
    pinned: true,
    values: (a) => [a.status],
  },
  { key: "tier", label: "Vendor risk", pinned: true, values: (a) => [a.tier] },
  { key: "owner", label: "Owner", pinned: true, values: (a) => [a.owner] },
  { key: "type", label: "Review type", values: (a) => [a.type] },
  {
    key: "evidence",
    label: "Evidence",
    values: (a) => [
      a.evidence.split(" / ")[0] === a.evidence.split(" / ")[1]
        ? "Complete"
        : "Incomplete",
    ],
  },
  {
    key: "findings",
    label: "Findings",
    values: (a) => [a.findings ? "Open findings" : "None"],
  },
  { key: "decision", label: "Decision", values: (a) => [a.decision] },
];
const columns: ListColumn<Assessment>[] = [
  {
    key: "assessment",
    label: "Assessment",
    preset: "compact",
    className: "minmax(230px,1.55fr)",
    sortValue: (a) => a.title,
    render: (a) => (
      <span className="tp-name">
        <FocusedEditField
          className="vendor-name-field"
          onEdit={() => {
            window.location.href = `/third-parties/assessments/tpa-026?assessment=${a.id}`;
          }}
        >
          {a.title}
        </FocusedEditField>
        <small>
          {a.id} · {a.type}
        </small>
      </span>
    ),
  },
  {
    key: "vendor",
    label: "Vendor",
    preset: "compact",
    className: "130px",
    sortValue: (a) => a.vendor,
    render: (a) => <span className="tp-owner">{a.vendor}</span>,
  },
  {
    key: "tier",
    label: "Risk",
    preset: "detailed",
    className: "76px",
    sortValue: (a) => a.tier,
    render: (a) => (
      <span className={`tp-tier ${a.tier.toLowerCase()}`}>
        <i />
        {a.tier}
      </span>
    ),
  },
  {
    key: "questions",
    label: "Questionnaire",
    preset: "comfortable",
    className: "96px",
    render: (a) => (
      <span className="tp-progress">
        <strong>{a.questions}</strong>
        <small>answered</small>
      </span>
    ),
  },
  {
    key: "evidence",
    label: "Evidence",
    preset: "comfortable",
    className: "78px",
    render: (a) => (
      <span className="tp-progress">
        <strong>{a.evidence}</strong>
        <small>received</small>
      </span>
    ),
  },
  {
    key: "findings",
    label: "Findings",
    preset: "compact",
    className: "68px",
    sortValue: (a) => a.findings,
    render: (a) => (
      <span className={a.findings ? "tp-finding-open" : "tp-finding-clear"}>
        {a.findings}
      </span>
    ),
  },
  {
    key: "owner",
    label: "Owner",
    preset: "detailed",
    className: "105px",
    sortValue: (a) => a.owner,
    render: (a) => <InlineEditField value={a.owner} />,
  },
  {
    key: "due",
    label: "Due",
    preset: "comfortable",
    className: "94px",
    sortValue: (a) => a.due,
    render: (a) => <InlineEditField value={a.due} />,
  },
  {
    key: "status",
    label: "Status",
    preset: "compact",
    className: "128px",
    sortValue: (a) => a.status,
    render: (a) => (
      <span
        className={`tp-status ${a.status.toLowerCase().replaceAll(" ", "-")}`}
      >
        <i />
        {a.status}
      </span>
    ),
  },
  {
    key: "decision",
    label: "Decision",
    preset: "detailed",
    className: "105px",
    sortValue: (a) => a.decision,
    render: (a) => <span className="tp-owner">{a.decision}</span>,
  },
];

export default function AssessmentsPage() {
  const [selectedId, setSelectedId] = useState("TPA-026");
  const selected =
    assessments.find((a) => a.id === selectedId) ?? assessments[0];
  return (
    <div className="prvis-app tp-app">
      <ThirdPartySidebar />
      {/* Shared customer navigation; record editing belongs to the register. */}
      {false && (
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
            {nav.map((label) => (
              <a
                href={
                  label === "My work"
                    ? "/my-work.html"
                    : label === "Programmes"
                      ? "/programme.html"
                      : label === "Controls & checks"
                        ? "/controls.html"
                        : label === "Risk management"
                          ? "/risk-management"
                          : label === "Third parties"
                            ? "/third-parties"
                            : "#"
                }
                className={label === "Third parties" ? "active" : ""}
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
      )}
      <main className="programme-main">
        <header className="workspace-topbar" />
        <div className="programme-content tp-content">
          <section className="tp-title">
            <div>
              <h1>Third-party assessments</h1>
              <p>Questionnaires, assurance reviews, findings and decisions.</p>
            </div>
          </section>
          {false && (
            <nav className="tp-subnav">
              <a href="/third-parties">Relationships</a>
              <a className="active" href="/third-parties/assessments">
                Assessments
              </a>
              <a href="/third-parties/risks">Third-party risks</a>
              <a href="#">Monitoring</a>
              <a href="#">Setup</a>
            </nav>
          )}
          <ThirdPartyNav active="assessments" />
          <section className="tp-summary">
            <div>
              <ClipboardCheck size={14} />
              <span>
                <small>Active assessments</small>
                <strong>4</strong>
              </span>
            </div>
            <div>
              <Users size={14} />
              <span>
                <small>Waiting on vendor</small>
                <strong>2</strong>
              </span>
            </div>
            <div>
              <Clock3 size={14} />
              <span>
                <small>Due within 14 days</small>
                <strong>4</strong>
              </span>
            </div>
            <div>
              <TriangleAlert size={14} />
              <span>
                <small>Open findings</small>
                <strong>6</strong>
              </span>
            </div>
          </section>
          <section className="tp-register">
            <header>
              <div>
                <h2>Assessment register</h2>
                <p>
                  Select an assessment to review its coverage, evidence,
                  findings and linked risks.
                </p>
              </div>
              <a className="compact-add" href="/third-parties/assessments/new">
                <Plus size={11} />
                Initiate assessment
              </a>
            </header>
            <EntityListView
              rows={assessments}
              segments={segments}
              facets={facets}
              columns={columns}
              selectedId={selected.id}
              onSelect={(a) => setSelectedId(a.id)}
              searchText={(a) =>
                [a.id, a.title, a.vendor, a.owner, a.type, a.status].join(" ")
              }
              defaultSegment="active"
              noun="assessments"
              searchPlaceholder="Search assessments"
            />
          </section>
        </div>
      </main>
      <aside className="context-pane tp-context">
        <div className="context-utility-bar" />
        <div className="context-top">
          <p>SECURITY ASSESSMENT</p>
          <span
            className={`status-pill ${selected.status.toLowerCase().replaceAll(" ", "-")}`}
          >
            {selected.status}
          </span>
          <h2>{selected.title}</h2>
          <span>
            {selected.id} · {selected.vendor}
          </span>
        </div>
        <div className="context-body">
          <section>
            <small>Vendor and scope</small>
            <p>
              {selected.vendor} · {selected.tier} risk
            </p>
            <span>{selected.type}</span>
          </section>
          <section>
            <small>Assessment progress</small>
            <div className="tp-pane-progress">
              <div>
                <span>Questionnaire</span>
                <strong>{selected.questions}</strong>
              </div>
              <div>
                <span>Evidence</span>
                <strong>{selected.evidence}</strong>
              </div>
              <div>
                <span>Findings</span>
                <strong>{selected.findings}</strong>
              </div>
            </div>
          </section>
          <section>
            <small>Authenticated respondent</small>
            <div className="tp-auth">
              <LockKeyhole size={12} />
              <p>
                {selected.respondent}
                <small>
                  Responses and evidence are attributed to the signed-in
                  account.
                </small>
              </p>
            </div>
          </section>
          <section>
            <small>Assurance reviewed</small>
            <div className="tp-docs">
              {selected.documents.map((d) => (
                <span key={d}>
                  <FileCheck2 size={11} />
                  {d}
                </span>
              ))}
            </div>
          </section>
          <section>
            <small>Required record</small>
            <div className="required-fields">
              {selected.fields.map((f) => (
                <div key={f.label}>
                  <span className={f.available ? "available" : "missing"}>
                    {f.available ? (
                      <CheckCircle2 size={12} />
                    ) : (
                      <TriangleAlert size={12} />
                    )}
                  </span>
                  <p>
                    <strong>{f.label}</strong>
                    <small>{f.value}</small>
                  </p>
                </div>
              ))}
            </div>
          </section>
          <section>
            <small>Linked third-party risks</small>
            {selected.linkedRisks.length ? (
              <div className="tp-links">
                {selected.linkedRisks.map((r) => (
                  <a href="/third-parties/risks" key={r}>
                    <Link2 size={11} />
                    {r}
                  </a>
                ))}
              </div>
            ) : (
              <p>No risk has been raised from this assessment.</p>
            )}
            <button className="tp-inline-action">
              <Plus size={11} />
              Create risk from finding
            </button>
          </section>
          <section>
            <small>Assessment decision</small>
            <p>{selected.decision}</p>
            <a
              className="tp-inline-action"
              href="/third-parties/assessments/tpa-026/decision"
            >
              Open decision workspace
            </a>
          </section>
        </div>
        <div className="context-footer">
          <button className="secondary-action">
            <MessageSquare size={12} />
            Ask PRVIS
          </button>
          <a
            className="primary-action"
            href={`/third-parties/assessments/tpa-026?assessment=${selected.id}`}
          >
            Open assessment <ArrowRight size={11} />
          </a>
        </div>
      </aside>
    </div>
  );
}
