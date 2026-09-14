"use client";

import { useMemo, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  FileCheck2,
  Link2,
  LockKeyhole,
  MessageSquare,
  Plus,
  Send,
  ShieldCheck,
  TriangleAlert,
  UserRoundPlus,
} from "lucide-react";
import {
  ThirdPartyNav,
  ThirdPartySidebar,
} from "@/components/third-party-shell";
import { InlineEditField } from "@/components/inline-edit-field";

export type ThirdPartyCompletionView =
  | "templates"
  | "review-send"
  | "decision"
  | "evidence"
  | "members"
  | "reassessments"
  | "agreements"
  | "onboarding";

type Row = {
  id: string;
  name: string;
  meta: string;
  status: string;
  owner: string;
  next: string;
};

const content: Record<
  Exclude<
    ThirdPartyCompletionView,
    "review-send" | "decision" | "evidence" | "onboarding"
  >,
  { title: string; subtitle: string; heading: string; rows: Row[] }
> = {
  templates: {
    title: "Questionnaire templates",
    subtitle:
      "Reusable question sets selected from vendor, service, information and integration attributes.",
    heading: "Template library",
    rows: [
      {
        id: "QT-001",
        name: "Cloud and SaaS security",
        meta: "64 questions · 12 conditional",
        status: "Released",
        owner: "Daniel Weber",
        next: "Review 15 Jan 2027",
      },
      {
        id: "QT-004",
        name: "Critical processor assurance",
        meta: "81 questions · privacy and resilience",
        status: "Released",
        owner: "Maria Chen",
        next: "Review 1 Feb 2027",
      },
      {
        id: "QT-007",
        name: "Established cloud provider",
        meta: "24 questions · customer responsibilities",
        status: "Draft",
        owner: "Lena Hoffmann",
        next: "Complete mapping",
      },
    ],
  },
  members: {
    title: "Vendor workspace members",
    subtitle:
      "Authenticated people who may respond to, approve or administer customer requests.",
    heading: "CloudDesk members",
    rows: [
      {
        id: "NE",
        name: "Nora Ellis",
        meta: "nora.ellis@clouddesk.com · corporate account",
        status: "Responder",
        owner: "Active",
        next: "3 open requests",
      },
      {
        id: "OP",
        name: "Owen Price",
        meta: "owen.price@clouddesk.com · corporate account",
        status: "Responder",
        owner: "Active",
        next: "2 open requests",
      },
      {
        id: "RG",
        name: "Rita Gomez",
        meta: "rita.gomez@clouddesk.com · corporate account",
        status: "Approver",
        owner: "Active",
        next: "1 approval due",
      },
    ],
  },
  reassessments: {
    title: "Reassessment schedules",
    subtitle:
      "Review frequency follows criticality, change, evidence expiry and the organisation's risk methodology.",
    heading: "Scheduled reassessments",
    rows: [
      {
        id: "RS-031",
        name: "CloudDesk",
        meta: "High criticality · combined assessment",
        status: "Due soon",
        owner: "Daniel Weber",
        next: "12 Sep 2026",
      },
      {
        id: "RS-018",
        name: "Amazon Web Services",
        meta: "Critical · assurance and shared responsibility",
        status: "Scheduled",
        owner: "Lena Hoffmann",
        next: "15 Dec 2026",
      },
      {
        id: "RS-024",
        name: "Northstar Payroll",
        meta: "Critical processor · annual",
        status: "Scheduled",
        owner: "Jonas Keller",
        next: "9 Feb 2027",
      },
    ],
  },
  agreements: {
    title: "Agreements and responsibilities",
    subtitle:
      "Contracts, data-processing terms and shared responsibilities linked to vendor services.",
    heading: "Agreement register",
    rows: [
      {
        id: "AGR-026",
        name: "CloudDesk service agreement",
        meta: "Security schedule · DPA · SCCs",
        status: "Current",
        owner: "Aisha Khan",
        next: "Review 30 Jun 2027",
      },
      {
        id: "AGR-011",
        name: "AWS customer agreement",
        meta: "DPA · shared-responsibility model",
        status: "Current",
        owner: "Maria Chen",
        next: "Review 15 Dec 2026",
      },
      {
        id: "AGR-019",
        name: "Atlas Hosting agreement",
        meta: "Recovery commitment under amendment",
        status: "Action required",
        owner: "Lena Hoffmann",
        next: "Confirm executed copy",
      },
    ],
  },
};

function CompactRegister({
  view,
}: {
  view: "templates" | "members" | "reassessments" | "agreements";
}) {
  const config = content[view];
  const [rows, setRows] = useState(config.rows);
  const [selectedId, setSelectedId] = useState(rows[0].id);
  const selected = rows.find((row) => row.id === selectedId) ?? rows[0];
  const addLabel =
    view === "templates"
      ? "Add template"
      : view === "members"
        ? "Add member"
        : view === "reassessments"
          ? "Add schedule"
          : "Add agreement";
  const add = () => {
    const row = {
      id: `NEW-${rows.length + 1}`,
      name: `New ${view === "members" ? "member" : view.slice(0, -1)}`,
      meta: "Required information not complete",
      status: "Draft",
      owner: "Not assigned",
      next: "Complete setup",
    };
    setRows((current) => [row, ...current]);
    setSelectedId(row.id);
  };
  return (
    <TPFrame
      active={view === "members" ? "assessments" : "setup"}
      title={config.title}
      subtitle={config.subtitle}
      portal={view === "members"}
      portalActive={view === "members" ? "members" : undefined}
    >
      <section className="tp-register completion-register">
        <header>
          <div>
            <h2>{config.heading}</h2>
            <p>Select a row for its governed fields and next action.</p>
          </div>
          <button className="compact-add" onClick={add}>
            <Plus size={12} />
            {addLabel}
          </button>
        </header>
        <div className="completion-table">
          <header>
            <span>Record</span>
            <span>Status / role</span>
            <span>Owner / access</span>
            <span>Next action</span>
          </header>
          {rows.map((row) => (
            <button
              className={row.id === selected.id ? "selected" : ""}
              key={row.id}
              onClick={() => setSelectedId(row.id)}
            >
              <span>
                <strong>{row.name}</strong>
                <small>
                  {row.id} · {row.meta}
                </small>
              </span>
              <InlineEditField value={row.status} />
              <InlineEditField value={row.owner} />
              <span>
                <strong>{row.next}</strong>
              </span>
            </button>
          ))}
        </div>
      </section>
      <TPContext
        title={selected.name}
        eyebrow={view === "members" ? "MEMBER" : "THIRD-PARTY SETUP"}
        status={selected.status}
      >
        <section>
          <small>Record</small>
          <dl>
            <div>
              <dt>ID</dt>
              <dd>{selected.id}</dd>
            </div>
            <div>
              <dt>Owner</dt>
              <dd>{selected.owner}</dd>
            </div>
            <div>
              <dt>Next action</dt>
              <dd>{selected.next}</dd>
            </div>
          </dl>
        </section>
        <section>
          <small>Required information</small>
          <div className="required-fields">
            <Ready label="Identity and scope" />
            <Ready label="Named owner" />
            <Missing
              label={
                selected.status === "Draft" ? "Approval" : "No missing fields"
              }
            />
          </div>
        </section>
        <section>
          <small>Change control</small>
          <p>
            Changes are attributed to the authenticated user and retained in
            record history.
          </p>
        </section>
      </TPContext>
    </TPFrame>
  );
}

function ReviewSend() {
  const [sent, setSent] = useState(false);
  const [deadline, setDeadline] = useState("2026-09-30");
  const sections = [
    ["Vendor and service", "CloudDesk · customer support platform", true],
    [
      "Scope and questionnaire",
      "Cloud and SaaS security · 42 applicable questions",
      true,
    ],
    ["Responders", "Nora Ellis and Owen Price", true],
    ["Approver", "Rita Gomez", true],
    [
      "Access",
      "Invited corporate accounts only · read-only after deadline: no",
      true,
    ],
  ] as const;
  return (
    <TPFrame
      active="assessments"
      title="Review and send"
      subtitle="Confirm the assessment package before invitations are issued."
    >
      <section className="assessment-section completion-card">
        <header>
          <div>
            <h2>CloudDesk security assessment</h2>
            <p>TPA-026 · customer support platform</p>
          </div>
          <span className={`status-pill ${sent ? "complete" : "draft"}`}>
            {sent ? "Sent" : "Draft"}
          </span>
        </header>
        <div className="review-sections">
          {sections.map(([label, value]) => (
            <div key={label}>
              <CheckCircle2 size={14} />
              <span>
                <small>{label}</small>
                <strong>{value}</strong>
              </span>
              <a
                href={
                  label === "Vendor and service"
                    ? "/third-parties/assessments/new"
                    : "/third-parties/assessments/new/roles"
                }
              >
                Edit
              </a>
            </div>
          ))}
        </div>
        <label className="deadline-field">
          <span>Response deadline</span>
          <input
            type="date"
            value={deadline}
            onChange={(event) => setDeadline(event.target.value)}
          />
          <small>
            The vendor can request an extension. Only the customer changes the
            effective deadline.
          </small>
        </label>
        <footer className="section-actions">
          <a href="/third-parties/assessments/new/roles">Back</a>
          <button
            className="primary-action"
            onClick={() => setSent(true)}
            disabled={sent}
          >
            <Send size={12} />
            {sent ? "Invitations sent" : "Send questionnaire"}
          </button>
        </footer>
      </section>
      <TPContext
        eyebrow="SEND READINESS"
        title="Assessment package"
        status={sent ? "Sent" : "Ready to send"}
      >
        <section>
          <small>Recipients</small>
          <p>
            Three named CloudDesk users will receive individual PRVIS links.
            Each must register and authenticate before accessing the
            questionnaire.
          </p>
        </section>
        <section>
          <small>Gate</small>
          <div className="required-fields">
            <Ready label="At least one responder" />
            <Ready label="Approver assigned" />
            <Ready label="Corporate email addresses" />
            <Ready label="Deadline defined" />
          </div>
        </section>
      </TPContext>
    </TPFrame>
  );
}

function Decision() {
  const [decision, setDecision] = useState("Further action required");
  const [rationale, setRationale] = useState("");
  const [approver, setApprover] = useState("");
  const [saved, setSaved] = useState(false);
  return (
    <TPFrame
      active="assessments"
      title="Assessment decision"
      subtitle="Record the assessment conclusion without replacing the organisation's risk decision."
    >
      <section className="assessment-section completion-card">
        <header>
          <div>
            <h2>CloudDesk · TPA-026</h2>
            <p>Questionnaire, evidence and findings reviewed together.</p>
          </div>
          <span className="status-pill review">Awaiting decision</span>
        </header>
        <div className="decision-summary">
          <div>
            <small>Questionnaire</small>
            <strong>42 / 42</strong>
            <span>Vendor approved</span>
          </div>
          <div>
            <small>Evidence</small>
            <strong>7 / 8</strong>
            <span>One follow-up</span>
          </div>
          <div>
            <small>Findings</small>
            <strong>2 open</strong>
            <span>Linked to risks</span>
          </div>
          <div>
            <small>Residual risk</small>
            <strong>11 / 25 · High</strong>
            <span>Provisional</span>
          </div>
        </div>
        <div className="decision-form">
          <label>
            Assessment conclusion
            <select
              value={decision}
              onChange={(event) => setDecision(event.target.value)}
            >
              <option>Further action required</option>
              <option>Sufficient for current use</option>
              <option>Use restricted</option>
              <option>Do not onboard</option>
            </select>
          </label>
          <label className="wide">
            Decision rationale
            <textarea
              value={rationale}
              onChange={(event) => setRationale(event.target.value)}
              placeholder="Explain the evidence considered, unresolved matters and permitted use."
            />
          </label>
          <label>
            Approver
            <input
              value={approver}
              onChange={(event) => setApprover(event.target.value)}
              placeholder="Named approval authority"
            />
          </label>
        </div>
        <footer className="section-actions">
          <button>Cancel</button>
          <button
            className="primary-action"
            disabled={!rationale.trim() || !approver.trim()}
            onClick={() => setSaved(true)}
          >
            <ShieldCheck size={12} />
            {saved ? "Decision saved" : "Approve decision"}
          </button>
        </footer>
      </section>
      <TPContext
        eyebrow="ASSESSMENT BOUNDARY"
        title="Decision and risk"
        status={saved ? "Approved" : "Incomplete"}
      >
        <section>
          <small>Rule</small>
          <p>
            This conclusion governs the vendor assessment. Any resulting risk,
            treatment or acceptance remains in Risk Management under RM-001.
          </p>
        </section>
        <section>
          <small>Linked risks</small>
          <div className="tp-links">
            <a href="/third-parties/risks">
              <Link2 size={11} />
              TPR-031 · Information exposure
            </a>
            <a href="/third-parties/risks">
              <Link2 size={11} />
              TPR-032 · Service dependency
            </a>
          </div>
        </section>
      </TPContext>
    </TPFrame>
  );
}

function EvidenceDetail() {
  const [version, setVersion] = useState(3);
  return (
    <TPFrame
      active="assessments"
      title="Evidence record"
      subtitle="Version, validity, scope and authorised uses remain visible before the file is opened."
    >
      <section className="assessment-section completion-card">
        <header>
          <div>
            <h2>CloudDesk SOC 2 Type II report</h2>
            <p>EV-104 · independent assurance</p>
          </div>
          <button
            className="compact-add"
            onClick={() => setVersion((current) => current + 1)}
          >
            <Plus size={12} />
            Add version
          </button>
        </header>
        <div className="evidence-detail-grid">
          <dl>
            <div>
              <dt>Current version</dt>
              <dd>v{version}</dd>
            </div>
            <div>
              <dt>Report period</dt>
              <dd>1 Jul 2025–30 Jun 2026</dd>
            </div>
            <div>
              <dt>Valid until</dt>
              <dd>30 Jun 2027</dd>
            </div>
            <div>
              <dt>Scope match</dt>
              <dd>CloudDesk production service</dd>
            </div>
            <div>
              <dt>Source</dt>
              <dd>Nora Ellis · authenticated vendor account</dd>
            </div>
            <div>
              <dt>Integrity</dt>
              <dd>Original retained · checksum recorded</dd>
            </div>
          </dl>
          <div className="version-stack">
            <strong>Version history</strong>
            {Array.from({ length: version }, (_, index) => version - index).map(
              (item) => (
                <button key={item}>
                  <FileCheck2 size={13} />
                  <span>
                    <strong>Version {item}</strong>
                    <small>
                      {item === version
                        ? "Current · uploaded 7 Sep 2026"
                        : "Superseded · retained for history"}
                    </small>
                  </span>
                </button>
              ),
            )}
          </div>
        </div>
      </section>
      <TPContext
        eyebrow="EVIDENCE"
        title="SOC 2 Type II report"
        status="Current"
      >
        <section>
          <small>Authorised use</small>
          <p>TPA-026 · critical supplier assurance and processor safeguards.</p>
        </section>
        <section>
          <small>Availability</small>
          <div className="required-fields">
            <Ready label="File available" />
            <Ready label="Scope verified" />
            <Ready label="Validity recorded" />
            <Ready label="Review decision recorded" />
          </div>
        </section>
        <section>
          <small>Restrictions</small>
          <p>
            Customer-only. Download disabled for vendor-portal users outside
            this assessment.
          </p>
        </section>
      </TPContext>
    </TPFrame>
  );
}

function Onboarding() {
  const [approved, setApproved] = useState(false);
  const checks = [
    ["Business owner", "Daniel Weber", true],
    [
      "Service and information",
      "Customer support platform · customer records",
      true,
    ],
    ["Assessment", "TPA-026 · decision pending", false],
    ["Agreement", "Security schedule requires execution", false],
    ["Risk decision", "TPR-031 · acceptance not recorded", false],
  ] as const;
  return (
    <TPFrame
      active="relationships"
      title="Vendor onboarding approval"
      subtitle="Commercial onboarding cannot complete until required assurance and risk decisions are recorded."
    >
      <section className="assessment-section completion-card">
        <header>
          <div>
            <h2>CloudDesk onboarding</h2>
            <p>V-026 · requested by Customer Operations</p>
          </div>
          <span className="status-pill action-required">Approval blocked</span>
        </header>
        <div className="onboarding-checks">
          {checks.map(([name, value, ready]) => (
            <div key={name}>
              {ready ? <CheckCircle2 size={14} /> : <TriangleAlert size={14} />}
              <span>
                <small>{name}</small>
                <strong>{value}</strong>
              </span>
              <a
                href={
                  name === "Assessment"
                    ? "/third-parties/assessments/tpa-026/decision"
                    : name === "Agreement"
                      ? "/third-parties/agreements"
                      : name === "Risk decision"
                        ? "/third-parties/risks"
                        : "/third-parties"
                }
              >
                Open
              </a>
            </div>
          ))}
        </div>
        <footer className="section-actions">
          <button>Reject request</button>
          <button
            className="primary-action"
            disabled={!approved}
            onClick={() => setApproved(true)}
          >
            Approve onboarding
          </button>
        </footer>
      </section>
      <TPContext
        eyebrow="ONBOARDING GATE"
        title="Three decisions remain"
        status="Blocked"
      >
        <section>
          <small>Required before approval</small>
          <div className="required-fields">
            <Missing label="Assessment conclusion" />
            <Missing label="Executed security schedule" />
            <Missing label="Risk-owner decision" />
          </div>
        </section>
        <section>
          <small>Override</small>
          <p>
            No silent override. An authorised exception must contain a reason,
            expiry and sign-off.
          </p>
          <button
            className="secondary-action"
            onClick={() => setApproved(true)}
          >
            Record authorised exception
          </button>
        </section>
      </TPContext>
    </TPFrame>
  );
}

function TPFrame({
  title,
  subtitle,
  active,
  children,
  portal = false,
  portalActive,
}: {
  title: string;
  subtitle: string;
  active: "relationships" | "assessments" | "risks" | "monitoring" | "setup";
  children: React.ReactNode;
  portal?: boolean;
  portalActive?: "requests" | "evidence" | "profile" | "members";
}) {
  const parts = useMemo(() => {
    const all = Array.isArray(children) ? children : [children];
    return { body: all[0], context: all[1] };
  }, [children]);
  return (
    <div className="prvis-app tp-app">
      <ThirdPartySidebar portal={portal} portalActive={portalActive} />
      <main className="programme-main">
        <header className="workspace-topbar" />
        <div className="programme-content tp-content">
          <section className="tp-title">
            <div>
              <h1>{title}</h1>
              <p>{subtitle}</p>
            </div>
          </section>
          {!portal && <ThirdPartyNav active={active} />} {parts.body}
        </div>
      </main>
      {parts.context}
    </div>
  );
}

function TPContext({
  eyebrow,
  title,
  status,
  children,
}: {
  eyebrow: string;
  title: string;
  status: string;
  children: React.ReactNode;
}) {
  return (
    <aside className="context-pane tp-context">
      <div className="context-utility-bar" />
      <div className="context-top">
        <p>{eyebrow}</p>
        <span className="status-pill">{status}</span>
        <h2>{title}</h2>
      </div>
      <div className="context-body">{children}</div>
      <div className="context-footer">
        <button className="secondary-action">
          <MessageSquare size={12} />
          Ask PRVIS
        </button>
        <button className="primary-action">
          Open record <ArrowRight size={11} />
        </button>
      </div>
    </aside>
  );
}

function Ready({ label }: { label: string }) {
  return (
    <div>
      <span className="available">
        <CheckCircle2 size={12} />
      </span>
      <p>
        <strong>{label}</strong>
        <small>Available</small>
      </p>
    </div>
  );
}
function Missing({ label }: { label: string }) {
  return (
    <div>
      <span className="missing">
        <TriangleAlert size={12} />
      </span>
      <p>
        <strong>{label}</strong>
        <small>Required</small>
      </p>
    </div>
  );
}

export default function ThirdPartyCompletion({
  view,
}: {
  view: ThirdPartyCompletionView;
}) {
  if (view === "review-send") return <ReviewSend />;
  if (view === "decision") return <Decision />;
  if (view === "evidence") return <EvidenceDetail />;
  if (view === "onboarding") return <Onboarding />;
  return <CompactRegister view={view} />;
}
