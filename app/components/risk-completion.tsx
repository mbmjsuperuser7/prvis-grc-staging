"use client";
import { useState } from "react";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronRight,
  CirclePlus,
  Clock3,
  FileClock,
  History,
  Import,
  Link2,
  Pencil,
  Plus,
  Save,
  ShieldCheck,
  TriangleAlert,
} from "lucide-react";
import { RiskNav, RiskRecordNav, RiskSection, RiskSidebar } from "./risk-shell";

type View =
  | "methodologies"
  | "method-history"
  | "authorities"
  | "review-rules"
  | "new-risk"
  | "import"
  | "snapshots"
  | "assessment"
  | "monitoring"
  | "history";

function Frame({
  active = "setup",
  title,
  description,
  action,
  context,
  children,
}: {
  active?: RiskSection;
  title: string;
  description: string;
  action?: React.ReactNode;
  context: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="prvis-app risk-foundation-app">
      <RiskSidebar />
      <main className="programme-main">
        <header className="workspace-topbar" />
        <div className="programme-content risk-foundation-content">
          <header className="foundation-title">
            <div>
              <span>RISK MANAGEMENT</span>
              <h1>{title}</h1>
              <p>{description}</p>
            </div>
            {action}
          </header>
          <RiskNav active={active} />
          {children}
        </div>
      </main>
      {context}
    </div>
  );
}
function Context({
  eyebrow,
  title,
  children,
  href,
  label,
}: {
  eyebrow: string;
  title: string;
  children: React.ReactNode;
  href?: string;
  label?: string;
}) {
  return (
    <aside className="context-pane foundation-context">
      <div className="context-utility-bar" />
      <div className="context-top">
        <p>{eyebrow}</p>
        <h2>{title}</h2>
      </div>
      <div className="context-body">{children}</div>
      {href && (
        <div className="context-footer">
          <a className="primary-action" href={href}>
            {label}
            <ArrowRight size={12} />
          </a>
        </div>
      )}
    </aside>
  );
}
function Field({
  label,
  value,
  note,
}: {
  label: string;
  value: string;
  note?: string;
}) {
  return (
    <div className="editable-value" tabIndex={0}>
      <div>
        <small>{label}</small>
        <strong>{value}</strong>
        {note && <p>{note}</p>}
      </div>
      <button aria-label={`Edit ${label}`}>
        <Pencil size={12} />
      </button>
    </div>
  );
}

const methods = [
  [
    "RM-001",
    "Acme information-security risk methodology",
    "NIST SP 800-30 aligned",
    "Enterprise, product and third-party registers",
    "Maria Chen",
    "Active",
    "1 Jul 2027",
  ],
  [
    "RM-002",
    "Privacy impact methodology",
    "ISO/IEC 27557 aligned",
    "Privacy register",
    "Lena Hoffmann",
    "Active",
    "15 Feb 2027",
  ],
  [
    "RM-003",
    "OT risk methodology",
    "IEC 62443 and BSI context",
    "OT sites and systems",
    "Aisha Khan",
    "Draft",
    "—",
  ],
];

function Methodologies() {
  return (
    <Frame
      title="Risk methodologies"
      description="Approved methods that determine required fields, calculation, decision rules and review behaviour."
      context={
        <Context
          eyebrow="METHODOLOGY"
          title="RM-001 · Information security"
          href="/risk-management/methodologies/rm-001"
          label="Open methodology"
        >
          <section>
            <small>Basis</small>
            <p>
              NIST SP 800-30 aligned, with organisation-defined scales and
              authorities.
            </p>
          </section>
          <section>
            <small>Assignments</small>
            <p>
              Information security, third-party and operational-resilience
              registers.
            </p>
          </section>
          <section>
            <small>Governance</small>
            <p>Owner Maria Chen · annual review · Risk Committee approval.</p>
          </section>
        </Context>
      }
      action={
        <a
          className="primary-compact"
          href="/risk-management/methodologies/new"
        >
          <Plus size={13} />
          Add methodology
        </a>
      }
    >
      <section className="foundation-card">
        <div className="complete-table methods-table">
          <div className="table-head">
            <span>ID and methodology</span>
            <span>Basis</span>
            <span>Assigned scope</span>
            <span>Owner</span>
            <span>Status</span>
            <span>Next review</span>
          </div>
          {methods.map((r, i) => (
            <a
              className="table-row"
              href={i === 0 ? "/risk-management/methodologies/rm-001" : "#"}
              key={r[0]}
            >
              <span>
                <small>{r[0]}</small>
                <strong>{r[1]}</strong>
              </span>
              {r.slice(2).map((v) => (
                <span key={v}>{v}</span>
              ))}
              <ChevronRight size={13} />
            </a>
          ))}
        </div>
      </section>
    </Frame>
  );
}

function MethodHistory() {
  return (
    <Frame
      title="Methodology version history"
      description="RM-001 · approved changes, assignments and assessment effects."
      context={
        <Context eyebrow="VERSION 3" title="Active since 1 July 2026">
          <section>
            <small>Approved by</small>
            <p>Risk Committee · 25 June 2026</p>
          </section>
          <section>
            <small>Change</small>
            <p>
              Added regulatory impact and separated High from Severe acceptance
              authority.
            </p>
          </section>
          <section>
            <small>Assessment handling</small>
            <p>
              Existing assessments were not silently rescored. Owners received
              reassessment tasks.
            </p>
          </section>
        </Context>
      }
    >
      <section className="foundation-card history-stream">
        <article>
          <i className="current">
            <Check size={12} />
          </i>
          <div>
            <small>VERSION 3 · ACTIVE</small>
            <h2>1 July 2026</h2>
            <p>
              Five-point likelihood and impact scales; four rating bands;
              executive approval for High and committee approval for Severe.
            </p>
            <div>
              <span>Approved · Risk Committee</span>
              <span>86 assigned risks</span>
              <a href="/risk-methodologies">Open version</a>
            </div>
          </div>
        </article>
        <article>
          <i>
            <History size={12} />
          </i>
          <div>
            <small>VERSION 2 · RETIRED</small>
            <h2>1 January 2026 – 30 June 2026</h2>
            <p>
              Introduced separate inherent and residual assessment plus
              risk-based review frequency.
            </p>
            <div>
              <span>Superseded by v3</span>
              <span>Historical assessments preserved</span>
            </div>
          </div>
        </article>
        <article>
          <i>
            <History size={12} />
          </i>
          <div>
            <small>VERSION 1 · RETIRED</small>
            <h2>1 July – 31 December 2025</h2>
            <p>Initial approved methodology.</p>
          </div>
        </article>
      </section>
    </Frame>
  );
}

function Authorities() {
  const rows = [
    ["Low", "Risk owner", "May accept", "Annual", "No"],
    ["Moderate", "Risk owner", "May accept with rationale", "Annual", "No"],
    [
      "High",
      "Executive risk owner",
      "Formal approval required",
      "Six months",
      "Yes",
    ],
    [
      "Severe",
      "Risk Committee",
      "Formal approval required",
      "Quarterly",
      "Yes",
    ],
  ];
  return (
    <Frame
      title="Decision and acceptance authorities"
      description="Who may approve treatment, exceptions and residual-risk acceptance under RM-001."
      context={
        <Context
          eyebrow="GOVERNANCE RULE"
          title="The assessor should not approve their own acceptance"
        >
          <section>
            <small>Default separation</small>
            <p>
              Risk owner and acceptance approver are different people for High
              and Severe risks.
            </p>
          </section>
          <section>
            <small>Small-company exception</small>
            <p>
              The same person may perform both roles only when the approved
              methodology allows it and the exception rationale is recorded.
            </p>
          </section>
          <section>
            <small>Delegation</small>
            <p>
              Temporary delegation requires scope, dates and approval. It does
              not silently transfer authority.
            </p>
          </section>
        </Context>
      }
    >
      <section className="foundation-card">
        <div className="complete-table authority-table">
          <div className="table-head">
            <span>Residual rating</span>
            <span>Acceptance authority</span>
            <span>Decision rule</span>
            <span>Maximum review period</span>
            <span>Step-up verification</span>
          </div>
          {rows.map((r) => (
            <div className="table-row" key={r[0]}>
              {r.map((v, i) => (
                <span className="editable-cell" tabIndex={0} key={v}>
                  {i === 0 ? <strong>{v}</strong> : v}
                  <Pencil size={10} />
                </span>
              ))}
            </div>
          ))}
        </div>
        <div className="section-actions">
          <button>Cancel changes</button>
          <button className="primary-compact">
            <Save size={12} />
            Save authorities
          </button>
        </div>
      </section>
    </Frame>
  );
}

function ReviewRules() {
  const rows = [
    [
      "Severe residual risk",
      "Every 3 months",
      "Risk owner",
      "Reassess and obtain continuing approval",
    ],
    [
      "High residual risk",
      "Every 6 months",
      "Risk owner",
      "Reassess treatment and acceptance",
    ],
    [
      "Low or Moderate residual risk",
      "Every 12 months",
      "Risk owner",
      "Confirm context, controls and decision",
    ],
    [
      "Material incident or control failure",
      "Event driven",
      "System assigns owner",
      "Immediate reassessment",
    ],
    [
      "Third-party assurance expiry",
      "Event driven",
      "Third-party owner",
      "Review evidence and linked risks",
    ],
    [
      "Material scope or service change",
      "Event driven",
      "Programme owner",
      "Review affected risk population",
    ],
  ];
  return (
    <Frame
      title="Risk review rules"
      description="Approved recurring cadences and events that create review work."
      context={
        <Context eyebrow="RULE" title="Third-party assurance expiry">
          <section>
            <small>Trigger</small>
            <p>
              An assurance document expires, is withdrawn, or its scope no
              longer covers the service.
            </p>
          </section>
          <section>
            <small>System action</small>
            <p>
              Create a review for linked risks and notify the third-party and
              risk owners.
            </p>
          </section>
          <section>
            <small>Required outcome</small>
            <p>
              Replace evidence, reassess the risk, change treatment, or record
              why no change is justified.
            </p>
          </section>
        </Context>
      }
    >
      <section className="foundation-card">
        <div className="complete-table review-rules-table">
          <div className="table-head">
            <span>Condition or event</span>
            <span>Frequency</span>
            <span>Assigned to</span>
            <span>Required outcome</span>
          </div>
          {rows.map((r) => (
            <div className="table-row" key={r[0]}>
              {r.map((v, i) => (
                <span className="editable-cell" tabIndex={0} key={v}>
                  {i === 0 ? <strong>{v}</strong> : v}
                  <Pencil size={10} />
                </span>
              ))}
            </div>
          ))}
        </div>
        <button className="row-add">
          <CirclePlus size={13} />
          Add review rule
        </button>
        <div className="section-actions">
          <button>Cancel changes</button>
          <button className="primary-compact">
            <Save size={12} />
            Save review rules
          </button>
        </div>
      </section>
    </Frame>
  );
}

function NewRisk() {
  const [step, setStep] = useState(1);
  return (
    <Frame
      active="risks"
      title="Add risk"
      description="Create a risk manually or from an existing GRC record."
      context={
        <Context
          eyebrow="REQUIRED BEFORE SAVE"
          title={
            step === 1
              ? "Identify the risk"
              : step === 2
                ? "Classify and assign"
                : "Review the draft"
          }
        >
          <section>
            <small>Methodology</small>
            <p>
              RM-001 v3 determines the required assessment fields after the
              register is selected.
            </p>
          </section>
          <section>
            <small>Plain-language structure</small>
            <p>
              Describe the cause or condition, the event that may occur, and the
              business consequence.
            </p>
          </section>
          <section>
            <small>Available sources</small>
            <p>
              Control, check, finding, incident, third party, asset, obligation,
              project, or manual entry.
            </p>
          </section>
        </Context>
      }
    >
      <ol className="wizard-steps">
        <li className={step >= 1 ? "active" : ""}>
          1 <span>Identify</span>
        </li>
        <li className={step >= 2 ? "active" : ""}>
          2 <span>Classify</span>
        </li>
        <li className={step >= 3 ? "active" : ""}>
          3 <span>Review</span>
        </li>
      </ol>
      <section className="foundation-card intake-form">
        {step === 1 ? (
          <>
            <div className="form-pair">
              <label>
                <span>Risk source</span>
                <select>
                  <option>Manual entry</option>
                  <option>Third-party assessment</option>
                  <option>Finding</option>
                  <option>Control or check</option>
                  <option>Incident</option>
                </select>
              </label>
              <label>
                <span>Linked record</span>
                <select>
                  <option>No linked record</option>
                  <option>TPA-026 · CloudDesk assessment</option>
                  <option>F-004 · MFA enforcement</option>
                </select>
              </label>
            </div>
            <label>
              <span>Risk title</span>
              <input defaultValue="Customer information may be exposed through a service provider" />
            </label>
            <label>
              <span>Cause or condition</span>
              <textarea defaultValue="A service provider processes customer information and connects to corporate identity." />
            </label>
            <label>
              <span>Potential event</span>
              <textarea defaultValue="Supplier safeguards fail or authorised access is misused." />
            </label>
            <label>
              <span>Business consequence</span>
              <textarea defaultValue="Customer information is exposed or the service becomes unavailable." />
            </label>
          </>
        ) : step === 2 ? (
          <>
            <div className="form-pair">
              <label>
                <span>Risk register</span>
                <select>
                  <option>Third party and supply chain</option>
                  <option>Information security</option>
                  <option>Privacy</option>
                </select>
              </label>
              <label>
                <span>Category</span>
                <select>
                  <option>Supplier service</option>
                  <option>Information handling</option>
                </select>
              </label>
            </div>
            <div className="form-pair">
              <label>
                <span>Risk owner</span>
                <select>
                  <option>Daniel Weber</option>
                  <option>Maria Chen</option>
                </select>
              </label>
              <label>
                <span>Scope</span>
                <select>
                  <option>Customer-support service</option>
                  <option>Enterprise</option>
                </select>
              </label>
            </div>
            <div className="method-lock">
              <ShieldCheck size={14} />
              <div>
                <strong>RM-001 v3 will be used</strong>
                <p>
                  Selected through the Third party and supply chain register.
                  Change the register assignment in Risk Management setup.
                </p>
              </div>
            </div>
          </>
        ) : (
          <div className="review-record">
            <h2>
              Customer information may be exposed through a service provider
            </h2>
            <dl>
              <div>
                <dt>Register</dt>
                <dd>Third party and supply chain</dd>
              </div>
              <div>
                <dt>Owner</dt>
                <dd>Daniel Weber</dd>
              </div>
              <div>
                <dt>Methodology</dt>
                <dd>RM-001 v3</dd>
              </div>
              <div>
                <dt>Source</dt>
                <dd>Manual entry</dd>
              </div>
            </dl>
            <p>
              Saving creates the risk record and opens its inherent-risk
              assessment. It does not mark the risk treated or accepted.
            </p>
          </div>
        )}
        <div className="section-actions">
          <button onClick={() => setStep(Math.max(1, step - 1))}>
            {step === 1 ? "Save draft and exit" : "Back"}
          </button>
          {step < 3 ? (
            <button
              className="primary-compact"
              onClick={() => setStep(step + 1)}
            >
              Continue <ArrowRight size={12} />
            </button>
          ) : (
            <a
              className="primary-compact"
              href="/risk-management/risks/r-031/assessment"
            >
              Create risk <ArrowRight size={12} />
            </a>
          )}
        </div>
      </section>
    </Frame>
  );
}

function ImportRisks() {
  return (
    <Frame
      active="risks"
      title="Import risks"
      description="Map an existing register into PRVIS without losing source identifiers or decision history."
      context={
        <Context eyebrow="IMPORT CHECKS" title="14 records ready">
          <section>
            <small>Ready</small>
            <p>
              14 records contain a title, owner, register and current
              assessment.
            </p>
          </section>
          <section>
            <small>Needs attention</small>
            <p>
              Two owners do not match active members. One rating uses a retired
              scale.
            </p>
          </section>
          <section>
            <small>Rule</small>
            <p>
              Imported acceptance decisions remain historical until an
              authorised PRVIS user validates them.
            </p>
          </section>
        </Context>
      }
    >
      <section className="foundation-card import-summary">
        <div>
          <Import size={18} />
          <span>
            <strong>acme-risk-register-2026.xlsx</strong>
            <small>17 rows · uploaded 8 September 2026</small>
          </span>
          <button>Replace file</button>
        </div>
        <div className="mapping-table">
          <header>
            <span>Source column</span>
            <span>PRVIS field</span>
            <span>Result</span>
          </header>
          {[
            ["Risk_ID", "Source reference", "17 mapped"],
            ["Risk_Title", "Risk title", "17 mapped"],
            ["Owner_Email", "Risk owner", "2 unmatched"],
            ["Residual_Rating", "Residual risk", "1 retired value"],
            ["Acceptance_Date", "Historical decision date", "9 mapped"],
          ].map((r) => (
            <div key={r[0]}>
              <code>{r[0]}</code>
              <select defaultValue={r[1]}>
                <option>{r[1]}</option>
              </select>
              <span
                className={
                  r[2].includes("unmatched") || r[2].includes("retired")
                    ? "warn"
                    : "good"
                }
              >
                {r[2]}
              </span>
            </div>
          ))}
        </div>
        <div className="section-actions">
          <button>Cancel import</button>
          <button className="primary-compact">Review 3 exceptions</button>
        </div>
      </section>
    </Frame>
  );
}

function Snapshots() {
  return (
    <Frame
      active="risks"
      title="Risk snapshots"
      description="Immutable portfolio views used for management review, audit and historical comparison."
      context={
        <Context eyebrow="SNAPSHOT" title="31 August 2026">
          <section>
            <small>Contents</small>
            <p>
              51 active risks · 38 treatments · 12 acceptances · 4 registers.
            </p>
          </section>
          <section>
            <small>Methodologies</small>
            <p>RM-001 v3 and RM-002 v1.</p>
          </section>
          <section>
            <small>Integrity</small>
            <p>Frozen. Later edits do not alter this snapshot.</p>
          </section>
        </Context>
      }
      action={
        <button className="primary-compact">
          <Plus size={13} />
          Create snapshot
        </button>
      }
    >
      <section className="foundation-card">
        <div className="complete-table snapshot-table">
          <div className="table-head">
            <span>Snapshot</span>
            <span>Purpose</span>
            <span>Records</span>
            <span>Created by</span>
            <span>State</span>
          </div>
          {[
            [
              "31 Aug 2026",
              "Monthly risk review",
              "51 risks · 4 registers",
              "Maria Chen",
              "Frozen",
            ],
            [
              "30 Jun 2026",
              "Risk Committee",
              "48 risks · 4 registers",
              "Maria Chen",
              "Frozen",
            ],
            [
              "31 Mar 2026",
              "ISO internal audit",
              "43 risks · 3 registers",
              "Daniel Weber",
              "Frozen",
            ],
          ].map((r) => (
            <div className="table-row" key={r[0]}>
              {r.map((v, i) => (
                <span key={v}>{i === 0 ? <strong>{v}</strong> : v}</span>
              ))}
            </div>
          ))}
        </div>
      </section>
    </Frame>
  );
}
function Assessment() {
  const [override, setOverride] = useState(false);
  return (
    <Frame
      active="risks"
      title="Inherent-risk assessment"
      description="R-031 · Cloud service processes customer information"
      context={
        <Context eyebrow="METHOD" title="RM-001 v3">
          <section>
            <small>Calculation</small>
            <p>
              Likelihood × highest applicable impact. Current result: 3 × 5 = 15
              / 25 · High.
            </p>
          </section>
          <section>
            <small>System guidance</small>
            <p>
              Based on information sensitivity, identity integration, service
              dependency and scope from TPA-026.
            </p>
          </section>
          <section>
            <small>Override rule</small>
            <p>
              The owner may override guidance, but must record a reason. A
              completed calculated assessment supersedes the initial guidance.
            </p>
          </section>
        </Context>
      }
    >
      <RiskRecordNav active="assessment" />
      <section className="foundation-card assessment-work">
        <div className="guidance-line">
          <ShieldCheck size={15} />
          <div>
            <small>SYSTEM GUIDANCE</small>
            <strong>Inherent risk · 15 / 25 · High</strong>
            <p>
              Suggested from the linked service profile. Complete the assessment
              below to establish the calculated inherent risk.
            </p>
          </div>
        </div>
        <div className="assessment-dimensions">
          <div>
            <label>
              Likelihood
              <select>
                <option>3 · Possible</option>
              </select>
            </label>
            <label>
              Information impact
              <select>
                <option>5 · Severe</option>
              </select>
            </label>
            <label>
              Service impact
              <select>
                <option>4 · Major</option>
              </select>
            </label>
            <label>
              Regulatory impact
              <select>
                <option>4 · Major</option>
              </select>
            </label>
          </div>
          <aside>
            <small>CALCULATED INHERENT RISK</small>
            <strong>15 / 25</strong>
            <span>High</span>
            <p>
              This result supersedes the system guidance when the assessment is
              approved.
            </p>
          </aside>
        </div>
        <label className="confirm-line">
          <input
            type="checkbox"
            checked={override}
            onChange={(e) => setOverride(e.target.checked)}
          />
          <span>Override the calculated result</span>
        </label>
        {override && (
          <label>
            <span>Override reason</span>
            <textarea placeholder="Explain why the approved calculation does not represent this risk." />
          </label>
        )}
        <label>
          <span>Assessment rationale</span>
          <textarea defaultValue="The service processes customer information, uses corporate identity and is operationally important. Loss of confidentiality would have a severe impact." />
        </label>
        <div className="section-actions">
          <a href="/risk-management/risks/r-031">Save draft and exit</a>
          <button className="primary-compact">
            <Save size={12} />
            Approve assessment
          </button>
        </div>
      </section>
    </Frame>
  );
}

function Monitoring() {
  return (
    <Frame
      active="risks"
      title="Risk monitoring"
      description="R-031 · signals and review triggers affecting the approved risk position."
      context={
        <Context eyebrow="SIGNAL" title="Supplier assurance expires in 82 days">
          <section>
            <small>Source</small>
            <p>ISO certificate · evidence EV-104</p>
          </section>
          <section>
            <small>Current effect</small>
            <p>
              No immediate score change. A reassessment task is scheduled 60
              days before expiry.
            </p>
          </section>
          <section>
            <small>If unresolved</small>
            <p>
              Evidence becomes stale and the linked risk owner must reassess
              residual risk.
            </p>
          </section>
        </Context>
      }
    >
      <RiskRecordNav active="monitoring" />
      <section className="foundation-card">
        <div className="monitor-table">
          <header>
            <span>Signal</span>
            <span>Source</span>
            <span>Current result</span>
            <span>Rule</span>
            <span>Next action</span>
          </header>
          {[
            [
              "Supplier assurance validity",
              "EV-104 · ISO certificate",
              "Current · expires 15 Dec",
              "Review 60 days before expiry",
              "Scheduled · 16 Oct",
            ],
            [
              "Questionnaire completion",
              "TPA-026",
              "18 of 42 responses",
              "Review when submitted",
              "Waiting for vendor",
            ],
            [
              "Service availability",
              "Connector · CloudDesk",
              "99.93% · 30 days",
              "Review below 99.9%",
              "No action",
            ],
            [
              "Material incident",
              "Incident register",
              "No linked incident",
              "Immediate reassessment",
              "No action",
            ],
          ].map((r) => (
            <div key={r[0]}>
              {r.map((v, i) => (
                <span key={v}>{i === 0 ? <strong>{v}</strong> : v}</span>
              ))}
            </div>
          ))}
        </div>
      </section>
    </Frame>
  );
}

function RiskHistory() {
  return (
    <Frame
      active="risks"
      title="Risk record history"
      description="R-031 · immutable assessment, treatment and decision trail."
      context={
        <Context eyebrow="CHANGE" title="Residual assessment updated">
          <section>
            <small>When</small>
            <p>1 September 2026 · 14:32 UTC</p>
          </section>
          <section>
            <small>Who</small>
            <p>Maria Chen · risk assessor</p>
          </section>
          <section>
            <small>Change</small>
            <p>
              Residual risk changed from Moderate 8/25 to High 11/25 after
              assurance gaps were confirmed.
            </p>
          </section>
          <section>
            <small>Reason</small>
            <p>SOC 2 report unavailable and questionnaire incomplete.</p>
          </section>
        </Context>
      }
    >
      <RiskRecordNav active="history" />
      <section className="foundation-card audit-history">
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Event</th>
              <th>Changed by</th>
              <th>Version/result</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>1 Sep 2026</td>
              <td>
                <strong>Residual assessment updated</strong>
                <span>
                  SOC 2 report unavailable and questionnaire incomplete.
                </span>
              </td>
              <td>Maria Chen</td>
              <td>11/25 · High</td>
            </tr>
            <tr>
              <td>28 Aug 2026</td>
              <td>
                <strong>Treatment plan approved</strong>
                <span>Three measures assigned with evidence requirements.</span>
              </td>
              <td>Daniel Weber</td>
              <td>Plan v2</td>
            </tr>
            <tr>
              <td>20 Aug 2026</td>
              <td>
                <strong>Inherent assessment approved</strong>
                <span>Calculated assessment superseded system guidance.</span>
              </td>
              <td>Maria Chen</td>
              <td>15/25 · High</td>
            </tr>
            <tr>
              <td>18 Aug 2026</td>
              <td>
                <strong>Risk created</strong>
                <span>Originated from CloudDesk onboarding TPA-026.</span>
              </td>
              <td>Daniel Weber</td>
              <td>Draft v1</td>
            </tr>
          </tbody>
        </table>
      </section>
    </Frame>
  );
}

export function RiskCompletion({ view }: { view: View }) {
  return view === "methodologies" ? (
    <Methodologies />
  ) : view === "method-history" ? (
    <MethodHistory />
  ) : view === "authorities" ? (
    <Authorities />
  ) : view === "review-rules" ? (
    <ReviewRules />
  ) : view === "new-risk" ? (
    <NewRisk />
  ) : view === "import" ? (
    <ImportRisks />
  ) : view === "snapshots" ? (
    <Snapshots />
  ) : view === "assessment" ? (
    <Assessment />
  ) : view === "monitoring" ? (
    <Monitoring />
  ) : (
    <RiskHistory />
  );
}
