"use client";

import "../check.html/shared.css";
import "./styles.css";
import { useState } from "react";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  CircleHelp,
  Clock3,
  Download,
  FileClock,
  FolderKanban,
  Link2,
  MessageSquare,
  MoreHorizontal,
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

type Level = "Low" | "Moderate" | "High" | "Severe";
type Risk = {
  id: string;
  title: string;
  register: string;
  classification: string;
  category: string;
  owner: string;
  source: string;
  inherent: Level;
  inherentScore: number;
  residual: Level;
  residualScore: number;
  treatment: "Reduce" | "Accept" | "Avoid" | "Share";
  status:
    | "Treatment in progress"
    | "Awaiting approval"
    | "Monitoring"
    | "Review overdue";
  review: string;
  standards: string[];
  statement: string;
  threshold: string;
  method: string;
  controls: string[];
  measures: string[];
  evidence: string[];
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
const risks: Risk[] = [
  {
    id: "R-014",
    title: "Inconsistent enforcement of privileged-access MFA",
    register: "Information security",
    classification: "Internal",
    category: "Identity and access",
    owner: "Maria Chen",
    source: "Failed control check",
    inherent: "Severe",
    inherentScore: 20,
    residual: "High",
    residualScore: 12,
    treatment: "Reduce",
    status: "Treatment in progress",
    review: "30 Sep 2026",
    standards: ["ISO 27001", "SOC 2", "NIS2"],
    statement:
      "Privileged or remote accounts without consistently enforced MFA may enable unauthorised administrative access and changes to production systems.",
    threshold: "9 / 25",
    method: "RM-001 v3",
    controls: [
      "CC-IAM-001 · MFA for privileged and remote access",
      "CC-IAM-004 · Privileged-access review",
    ],
    measures: [
      "Resolve six enforcement exceptions",
      "Remove two unapproved bypasses",
    ],
    evidence: ["Entra ID configuration", "Privileged-account population"],
    fields: [
      { label: "Risk owner", value: "Maria Chen", available: true },
      { label: "Current assessment", value: "12 / 25 · High", available: true },
      {
        label: "Treatment plan",
        value: "2 of 4 measures complete",
        available: true,
      },
      {
        label: "Effectiveness conclusion",
        value: "Not recorded",
        available: false,
      },
    ],
  },
  {
    id: "R-027",
    title: "Unsupported Windows XP test environment",
    register: "Product and engineering",
    classification: "Internal",
    category: "Unsupported technology",
    owner: "Aisha Khan",
    source: "Technology inventory",
    inherent: "High",
    inherentScore: 16,
    residual: "Moderate",
    residualScore: 8,
    treatment: "Reduce",
    status: "Monitoring",
    review: "12 Dec 2026",
    standards: ["ISO 27001", "NIST CSF", "IEC 62443"],
    statement:
      "An unsupported workstation used for compatibility testing may be compromised and provide a path into systems or information used by the test team.",
    threshold: "9 / 25",
    method: "RM-001 v3",
    controls: [
      "CC-NET-003 · Network segmentation",
      "CC-AM-004 · Unsupported technology management",
    ],
    measures: [
      "Isolate test environment",
      "Remove internet access",
      "Migrate test case",
    ],
    evidence: ["Firewall policy snapshot", "Asset exception EX-019"],
    fields: [
      { label: "Risk owner", value: "Aisha Khan", available: true },
      {
        label: "Current assessment",
        value: "8 / 25 · Moderate",
        available: true,
      },
      {
        label: "Control validation",
        value: "2 measures verified",
        available: true,
      },
      { label: "Migration date", value: "Not confirmed", available: false },
    ],
  },
  {
    id: "R-031",
    title: "CloudDesk CRM processes customer information",
    register: "Third-party and supply chain",
    classification: "Third party",
    category: "Cloud service",
    owner: "Daniel Weber",
    source: "Vendor onboarding",
    inherent: "High",
    inherentScore: 15,
    residual: "High",
    residualScore: 11,
    treatment: "Reduce",
    status: "Awaiting approval",
    review: "10 Sep 2026",
    standards: ["ISO 27001", "GDPR", "NIS2"],
    statement:
      "A cloud service processes customer contact information and connects to corporate identity. Weak supplier controls or service failure could expose information or interrupt operations.",
    threshold: "9 / 25",
    method: "RM-001 v3",
    controls: [
      "CC-VRM-003 · Critical supplier assurance",
      "CC-DP-002 · Processor safeguards",
    ],
    measures: [
      "Review ISO 27001 certification scope",
      "Review SOC 2 exceptions",
      "Complete security questionnaire",
    ],
    evidence: ["ISO certificate", "DPA", "SOC 2 report requested"],
    fields: [
      { label: "Business owner", value: "Daniel Weber", available: true },
      {
        label: "Inherent assessment",
        value: "15 / 25 · High",
        available: true,
      },
      { label: "Questionnaire", value: "18 of 42 responses", available: false },
      {
        label: "Residual-risk approval",
        value: "Not recorded",
        available: false,
      },
    ],
  },
  {
    id: "R-009",
    title: "Former-worker application access remains active",
    register: "Information security",
    classification: "Internal",
    category: "Personnel lifecycle",
    owner: "Lena Hoffmann",
    source: "Access reconciliation",
    inherent: "High",
    inherentScore: 15,
    residual: "High",
    residualScore: 12,
    treatment: "Reduce",
    status: "Review overdue",
    review: "28 Aug 2026",
    standards: ["ISO 27001", "SOC 2", "GDPR", "HIPAA"],
    statement:
      "Accounts not removed after employment ends may permit access to company or customer information without a continuing business need.",
    threshold: "9 / 25",
    method: "RM-001 v3",
    controls: ["CC-AC-002 · Timely access revocation"],
    measures: [
      "Close two unmatched application accounts",
      "Validate complete leaver population",
    ],
    evidence: ["HR leaver export", "Application account inventory"],
    fields: [
      { label: "Risk owner", value: "Lena Hoffmann", available: true },
      { label: "Population", value: "12 leavers confirmed", available: true },
      { label: "Unresolved accounts", value: "2", available: false },
      { label: "Review conclusion", value: "Overdue", available: false },
    ],
  },
  {
    id: "R-017",
    title: "Incident decisions are not exercised under realistic conditions",
    register: "Operational resilience",
    classification: "Internal",
    category: "Incident management",
    owner: "Daniel Weber",
    source: "Internal audit",
    inherent: "High",
    inherentScore: 15,
    residual: "Moderate",
    residualScore: 6,
    treatment: "Reduce",
    status: "Monitoring",
    review: "15 Jan 2027",
    standards: ["ISO 27001", "NIS2", "SOC 2", "HITRUST"],
    statement:
      "Incident roles and decisions that have not been exercised may delay containment, communication and service recovery during a material incident.",
    threshold: "9 / 25",
    method: "RM-001 v3",
    controls: ["CC-IR-002 · Incident response exercise"],
    measures: ["Conduct tabletop exercise", "Approve improvement actions"],
    evidence: ["Exercise record", "Lessons learned log"],
    fields: [
      { label: "Risk owner", value: "Daniel Weber", available: true },
      { label: "Exercise", value: "Completed 12 Sep", available: true },
      { label: "Open improvements", value: "3", available: true },
      { label: "Management approval", value: "Pending", available: false },
    ],
  },
  {
    id: "R-021",
    title: "Critical supplier outage interrupts customer operations",
    register: "Third-party and supply chain",
    classification: "Third party",
    category: "Service resilience",
    owner: "Jonas Keller",
    source: "Business impact analysis",
    inherent: "Severe",
    inherentScore: 20,
    residual: "Moderate",
    residualScore: 8,
    treatment: "Share",
    status: "Monitoring",
    review: "20 Nov 2026",
    standards: ["ISO 27001", "NIS2", "SOC 2"],
    statement:
      "Loss of a critical externally provided service may interrupt customer operations beyond the approved recovery objective.",
    threshold: "9 / 25",
    method: "RM-001 v3",
    controls: [
      "CC-BCM-003 · Supplier continuity",
      "CC-VRM-003 · Critical supplier assurance",
    ],
    measures: [
      "Contracted recovery objective",
      "Quarterly export test",
      "Alternative operating procedure",
    ],
    evidence: ["Service agreement", "Recovery test results"],
    fields: [
      { label: "Risk owner", value: "Jonas Keller", available: true },
      { label: "Recovery objective", value: "8 hours", available: true },
      { label: "Last recovery test", value: "20 Aug 2026", available: true },
      { label: "Next supplier review", value: "20 Nov 2026", available: true },
    ],
  },
];

const segments: ListSegment<Risk>[] = [
  { key: "all", label: "All risks", match: () => true },
  { key: "mine", label: "Owned by me", match: (r) => r.owner === "Maria Chen" },
  {
    key: "approval",
    label: "Awaiting approval",
    match: (r) => r.status === "Awaiting approval",
  },
  {
    key: "review",
    label: "Review due",
    match: (r) =>
      r.status === "Review overdue" || r.review.includes("Sep 2026"),
  },
];
const facets: ListFacet<Risk>[] = [
  {
    key: "register",
    label: "Risk register",
    pinned: true,
    values: (r) => [r.register],
  },
  {
    key: "residual",
    label: "Residual risk",
    pinned: true,
    values: (r) => [r.residual],
  },
  { key: "status", label: "Status", pinned: true, values: (r) => [r.status] },
  { key: "owner", label: "Owner", values: (r) => [r.owner] },
  {
    key: "classification",
    label: "Classification",
    values: (r) => [r.classification],
  },
  { key: "category", label: "Category", values: (r) => [r.category] },
  { key: "treatment", label: "Treatment", values: (r) => [r.treatment] },
  { key: "source", label: "Source", values: (r) => [r.source] },
  { key: "standard", label: "Standard", values: (r) => r.standards },
  { key: "inherent", label: "Inherent risk", values: (r) => [r.inherent] },
];
const columns: ListColumn<Risk>[] = [
  {
    key: "risk",
    label: "Risk",
    preset: "compact",
    className: "minmax(250px,1.75fr)",
    sortValue: (r) => r.title,
    render: (r) => (
      <span className="risk-name">
        <strong>{r.title}</strong>
        <small>
          {r.id} · {r.category}
        </small>
      </span>
    ),
  },
  {
    key: "register",
    label: "Register",
    preset: "comfortable",
    className: "minmax(130px,1fr)",
    sortValue: (r) => r.register,
    render: (r) => <span className="risk-register-name">{r.register}</span>,
  },
  {
    key: "owner",
    label: "Owner",
    preset: "comfortable",
    className: "110px",
    sortValue: (r) => r.owner,
    render: (r) => <span className="risk-owner">{r.owner}</span>,
  },
  {
    key: "inherent",
    label: "Inherent",
    preset: "detailed",
    className: "88px",
    sortValue: (r) => r.inherentScore,
    render: (r) => (
      <span className={`risk-level ${r.inherent.toLowerCase()}`}>
        <i />
        {r.inherent}
        <small>{r.inherentScore}/25</small>
      </span>
    ),
  },
  {
    key: "residual",
    label: "Residual",
    preset: "compact",
    className: "92px",
    sortValue: (r) => r.residualScore,
    render: (r) => (
      <span className={`risk-level ${r.residual.toLowerCase()}`}>
        <i />
        {r.residual}
        <small>{r.residualScore}/25</small>
      </span>
    ),
  },
  {
    key: "treatment",
    label: "Treatment",
    preset: "detailed",
    className: "82px",
    sortValue: (r) => r.treatment,
    render: (r) => <span className="risk-owner">{r.treatment}</span>,
  },
  {
    key: "status",
    label: "Status",
    preset: "compact",
    className: "130px",
    sortValue: (r) => r.status,
    render: (r) => (
      <span
        className={`register-status ${r.status.toLowerCase().replaceAll(" ", "-")}`}
      >
        <i />
        {r.status}
      </span>
    ),
  },
  {
    key: "review",
    label: "Next review",
    preset: "comfortable",
    className: "96px",
    sortValue: (r) => r.review,
    render: (r) => (
      <span
        className={
          r.status === "Review overdue" ? "review-overdue" : "risk-owner"
        }
      >
        {r.review}
      </span>
    ),
  },
  {
    key: "classification",
    label: "Classification",
    preset: "detailed",
    className: "92px",
    sortValue: (r) => r.classification,
    render: (r) => <span className="risk-owner">{r.classification}</span>,
  },
  {
    key: "source",
    label: "Source",
    preset: "detailed",
    className: "110px",
    sortValue: (r) => r.source,
    render: (r) => <span className="risk-owner">{r.source}</span>,
  },
  {
    key: "standards",
    label: "Standards",
    preset: "detailed",
    className: "140px",
    render: (r) => (
      <span className="risk-standards">
        {r.standards.slice(0, 2).map((s) => (
          <i key={s}>{s}</i>
        ))}
        {r.standards.length > 2 && <em>+{r.standards.length - 2}</em>}
      </span>
    ),
  },
];

export default function RiskManagementPage() {
  const [selectedId, setSelectedId] = useState("R-014");
  const [menu, setMenu] = useState(false);
  const selected = risks.find((r) => r.id === selectedId) ?? risks[0];
  const decisionRequired = risks.filter((r) => r.residualScore > 9).length;
  const due = risks.filter(
    (r) => r.status === "Review overdue" || r.review.includes("Sep 2026"),
  ).length;
  return (
    <div className="prvis-app risk-management-app">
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
          {nav.map((label) => (
            <a
              href={
                label === "My work"
                  ? "../my-work.html"
                  : label === "Programmes"
                    ? "../programme.html"
                    : label === "Controls & checks"
                      ? "../controls.html"
                      : label === "Risk management"
                        ? "../risk-management"
                        : "#"
              }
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
      <main className="programme-main">
        <header className="workspace-topbar" />
        <div className="programme-content risk-management-content">
          <section className="risk-page-title">
            <div>
              <h1>Risk management</h1>
              <p>Enterprise view across risk registers.</p>
            </div>
            <div className="risk-page-actions">
              <a href="/risk-management/snapshots">
                <FileClock size={13} />
                Snapshots
              </a>
              <a href="/risk-management/reports">
                <Download size={13} />
                Report
              </a>
              <div className="add-risk-wrap">
                <button className="add-risk" onClick={() => setMenu(!menu)}>
                  <Plus size={13} />
                  Add <ChevronDown size={11} />
                </button>
                {menu && (
                  <div className="add-risk-menu">
                    <a href="/risk-management/library">
                      <BookOpen size={13} />
                      <span>
                        <strong>From risk library</strong>
                        <small>Use an established scenario</small>
                      </span>
                    </a>
                    <a href="/risk-management/risks/new">
                      <Plus size={13} />
                      <span>
                        <strong>Create manually</strong>
                        <small>Add an organisation-specific risk</small>
                      </span>
                    </a>
                    <a href="/risk-management/import">
                      <Download size={13} />
                      <span>
                        <strong>Import</strong>
                        <small>Load risks from a spreadsheet</small>
                      </span>
                    </a>
                  </div>
                )}
              </div>
            </div>
          </section>
          <nav className="risk-subnav" aria-label="Risk management sections">
            <a className="active" href="../risk-management">
              Risks
            </a>
            <a href="/risk-management/setup">Setup</a>
            <a href="/risk-management/registers">
              <FolderKanban size={12} />
              Registers
            </a>
            <a href="/risk-management/library">
              <BookOpen size={12} />
              Risk library
            </a>
            <a href="/risk-management/reviews">Reviews</a>
            <a href="/risk-management/reports">
              <BarChart3 size={12} />
              Reports
            </a>
          </nav>
          <section
            className="risk-portfolio"
            aria-label="Risk portfolio summary"
          >
            <div>
              <ShieldCheck size={14} />
              <span>
                <small>Active risks</small>
                <strong>{risks.length}</strong>
              </span>
            </div>
            <div className="summary-alert">
              <TriangleAlert size={14} />
              <span>
                <small>Decision required</small>
                <strong>{decisionRequired}</strong>
              </span>
            </div>
            <div>
              <Clock3 size={14} />
              <span>
                <small>Reviews due</small>
                <strong>{due}</strong>
              </span>
            </div>
            <div>
              <Users size={14} />
              <span>
                <small>Registers</small>
                <strong>4</strong>
              </span>
            </div>
            <div className="risk-band-bar">
              <span>
                <i className="severe" style={{ width: "17%" }} />
                <i className="high" style={{ width: "50%" }} />
                <i className="moderate" style={{ width: "33%" }} />
              </span>
              <small>
                <b>1 Severe</b> · <b>3 High</b> · <b>2 Moderate</b>
              </small>
            </div>
          </section>
          <section className="risk-register-table">
            <header>
              <div>
                <h2>Risk register</h2>
                <p>
                  All accessible registers. Select a risk to inspect its
                  assessment and related records.
                </p>
              </div>
              <button>
                <MoreHorizontal size={15} />
              </button>
            </header>
            <EntityListView
              rows={risks}
              segments={segments}
              facets={facets}
              columns={columns}
              selectedId={selected.id}
              onSelect={(r) => setSelectedId(r.id)}
              searchText={(r) =>
                [
                  r.id,
                  r.title,
                  r.register,
                  r.owner,
                  r.category,
                  r.source,
                  ...r.standards,
                ].join(" ")
              }
              defaultSegment="all"
              noun="risks"
              searchPlaceholder="Search risks"
            />
          </section>
        </div>
      </main>
      <aside className="context-pane risk-register-context" aria-live="polite">
        <div className="context-utility-bar" />
        <div className="context-top">
          <p>RISK</p>
          <span
            className={`status-pill ${selected.status.toLowerCase().replaceAll(" ", "-")}`}
          >
            {selected.status}
          </span>
          <h2>{selected.title}</h2>
          <span>
            {selected.id} · {selected.register}
          </span>
        </div>
        <div className="context-body">
          <section>
            <small>Risk classification</small>
            <p>
              {selected.classification} · {selected.category}
            </p>
          </section>
          <section>
            <small>Risk statement</small>
            <p>{selected.statement}</p>
          </section>
          <section>
            <small>Assessment</small>
            <div className="pane-risk-scores">
              <div>
                <span>Inherent risk</span>
                <strong className={selected.inherent.toLowerCase()}>
                  {selected.inherent}
                </strong>
                <small>{selected.inherentScore} / 25</small>
              </div>
              <ArrowRight size={13} />
              <div>
                <span>Residual risk</span>
                <strong className={selected.residual.toLowerCase()}>
                  {selected.residual}
                </strong>
                <small>{selected.residualScore} / 25</small>
              </div>
            </div>
            <dl className="risk-pane-meta">
              <div>
                <dt>Treatment threshold</dt>
                <dd>{selected.threshold}</dd>
              </div>
              <div>
                <dt>Methodology</dt>
                <dd>{selected.method}</dd>
              </div>
              <div>
                <dt>Treatment approach</dt>
                <dd>{selected.treatment}</dd>
              </div>
              <div>
                <dt>Next review</dt>
                <dd>{selected.review}</dd>
              </div>
            </dl>
          </section>
          <section>
            <small>Standards</small>
            <div className="standard-tags">
              {selected.standards.map((s) => (
                <span key={s}>{s}</span>
              ))}
            </div>
          </section>
          <section>
            <small>Controls and capabilities</small>
            <div className="risk-pane-links">
              {selected.controls.map((c) => (
                <a href="../control-implementation.html" key={c}>
                  <Link2 size={11} />
                  {c}
                </a>
              ))}
            </div>
          </section>
          <section>
            <small>Treatment measures</small>
            <div className="risk-measures">
              {selected.measures.map((m, i) => (
                <div key={m}>
                  <i className={i === 0 ? "complete" : "open"}>
                    {i === 0 ? <CheckCircle2 size={10} /> : i + 1}
                  </i>
                  <span>{m}</span>
                </div>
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
            <small>Evidence references</small>
            <div className="risk-evidence">
              {selected.evidence.map((e) => (
                <span key={e}>{e}</span>
              ))}
            </div>
          </section>
          <section>
            <small>Responsibility</small>
            <dl>
              <div>
                <dt>Owner</dt>
                <dd>{selected.owner}</dd>
              </div>
              <div>
                <dt>Source</dt>
                <dd>{selected.source}</dd>
              </div>
            </dl>
          </section>
        </div>
        <div className="context-footer">
          <button className="secondary-action">
            <MessageSquare size={12} />
            Ask PRVIS
          </button>
          <a
            className="primary-action"
            href={
              selected.id === "R-031"
                ? "/risk-management/risks/r-031"
                : "../risk.html"
            }
          >
            Open risk <ArrowRight size={11} />
          </a>
        </div>
      </aside>
    </div>
  );
}
