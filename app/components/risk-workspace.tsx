"use client";

import { useState } from "react";
import {
  ArrowRight,
  Check,
  ChevronDown,
  CirclePlus,
  FileText,
  Link2,
  Pencil,
  Plus,
  ShieldCheck,
  TriangleAlert,
} from "lucide-react";
import { RiskNav, RiskRecordNav, RiskSection, RiskSidebar } from "./risk-shell";

type View =
  Exclude<RiskSection, "risks"> | "detail" | "treatment" | "acceptance";
const setupRecords = [
  [
    "Methodology",
    "RM-001 · Acme information-security risk methodology",
    "Version 3 · annual review due 1 Jul 2027",
    "/risk-management/methodologies",
  ],
  [
    "Scoring criteria",
    "5 × 5 likelihood and impact matrix",
    "Five ratings · Low to Severe",
    "/risk-management/criteria",
  ],
  [
    "Risk registers",
    "Four approved registers",
    "Information security, privacy, third party, resilience",
    "/risk-management/registers",
  ],
  [
    "Categories",
    "18 risk categories",
    "Mapped to responsible functions and registers",
    "/risk-management/categories",
  ],
  [
    "Acceptance authority",
    "Authority by residual-risk rating",
    "High: executive owner · Severe: risk committee",
    "/risk-management/authorities",
  ],
  [
    "Review rules",
    "Risk-based review cadence",
    "Severe quarterly · High six-monthly · others annually",
    "/risk-management/review-rules",
  ],
] as const;

const registers = [
  ["Information security", "22", "Maria Chen", "RM-001 v3", "Active"],
  [
    "Privacy",
    "8",
    "Lena Hoffmann",
    "RM-001 v3 + privacy impact fields",
    "Active",
  ],
  [
    "Third party and supply chain",
    "14",
    "Daniel Weber",
    "RM-001 v3 + relationship context",
    "Active",
  ],
  [
    "Operational resilience",
    "7",
    "Jonas Keller",
    "RM-001 v3 + recovery impact fields",
    "Active",
  ],
];
const categories = [
  ["Identity and access", "Information security", "Security", "Maria Chen"],
  ["Information handling", "Privacy", "Privacy", "Lena Hoffmann"],
  [
    "Supplier service",
    "Third party and supply chain",
    "Procurement",
    "Daniel Weber",
  ],
  [
    "Service interruption",
    "Operational resilience",
    "Operations",
    "Jonas Keller",
  ],
  [
    "Unsupported technology",
    "Information security",
    "Engineering",
    "Aisha Khan",
  ],
];
const library = [
  [
    "Unauthorised privileged access",
    "Identity and access",
    "Accounts with elevated access may be used without authorisation, affecting systems or information.",
  ],
  [
    "Unsupported technology in use",
    "Unsupported technology",
    "Technology without security support may be compromised or fail during a business process.",
  ],
  [
    "Third-party information exposure",
    "Supplier service",
    "A service provider may expose information because agreed safeguards are absent or ineffective.",
  ],
  [
    "Critical supplier interruption",
    "Service interruption",
    "Loss of an external service may interrupt operations beyond the approved recovery objective.",
  ],
];

function Header({
  title,
  description,
  active,
  action,
}: {
  title: string;
  description: string;
  active: RiskSection;
  action?: string;
}) {
  return (
    <>
      <header className="foundation-title">
        <div>
          <span>RISK MANAGEMENT</span>
          <h1>{title}</h1>
          <p>{description}</p>
        </div>
        {action && (
          <button className="primary-compact">
            <Plus size={13} />
            {action}
          </button>
        )}
      </header>
      <RiskNav active={active} />
    </>
  );
}
function EditValue({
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
function Context({
  eyebrow,
  title,
  children,
  href,
  label = "Open record",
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
            <ArrowRight size={11} />
          </a>
        </div>
      )}
    </aside>
  );
}
function Shell({
  children,
  context,
}: {
  children: React.ReactNode;
  context: React.ReactNode;
}) {
  return (
    <div className="prvis-app risk-foundation-app">
      <RiskSidebar />
      <main className="programme-main">
        <header className="workspace-topbar" />
        <div className="programme-content risk-foundation-content">
          {children}
        </div>
      </main>
      {context}
    </div>
  );
}

function Setup() {
  return (
    <Shell
      context={
        <Context eyebrow="SETUP STATUS" title="Risk management is operational">
          <section>
            <small>Required records</small>
            <p>
              Six of six approved. Changes remain versioned and require the
              configured approval.
            </p>
          </section>
          <section>
            <small>Operating rule</small>
            <p>
              Setup records are maintained here. New risks and recurring reviews
              are handled in the risk register.
            </p>
          </section>
          <section>
            <small>Methodology review</small>
            <p>Next scheduled review · 1 July 2027</p>
          </section>
        </Context>
      }
    >
      <Header
        title="Risk management setup"
        description="The approved records that govern how every risk is identified, assessed, treated, accepted and reviewed."
        active="setup"
      />
      <div className="setup-callout">
        <ShieldCheck size={16} />
        <div>
          <strong>One-time setup, controlled change</strong>
          <p>
            Complete these records before the risk register is used. Review them
            periodically; do not recreate them for every risk.
          </p>
        </div>
      </div>
      <section className="foundation-card">
        <div className="card-heading">
          <div>
            <h2>Required setup</h2>
            <p>Hover over a field to reveal its edit control.</p>
          </div>
        </div>
        <div className="setup-record-list">
          {setupRecords.map(([name, value, note, href]) => (
            <a href={href} className="setup-record" key={name}>
              <span>
                <small>{name}</small>
                <strong>{value}</strong>
                <em>{note}</em>
              </span>
              <ArrowRight size={13} />
            </a>
          ))}
        </div>
      </section>
    </Shell>
  );
}

function RegisterView() {
  return (
    <Shell
      context={
        <Context
          eyebrow="REGISTER"
          title="Third party and supply chain"
          href="/third-parties/risks"
          label="Open third-party risks"
        >
          <section>
            <small>Purpose</small>
            <p>
              Risks originating from suppliers, processors and other external
              relationships.
            </p>
          </section>
          <EditValue label="Register owner" value="Daniel Weber" />
          <EditValue label="Methodology" value="RM-001 v3" />
          <EditValue
            label="Additional context"
            value="Relationship, service, information and dependency"
          />
        </Context>
      }
    >
      <Header
        title="Risk registers"
        description="Organise risks without creating a separate assessment method for each source."
        active="registers"
        action="Add register"
      />
      <section className="foundation-card">
        <div className="compact-table five">
          <div className="table-head">
            <span>Register</span>
            <span>Open risks</span>
            <span>Owner</span>
            <span>Methodology</span>
            <span>Status</span>
          </div>
          {registers.map((r, i) => (
            <button className="table-row" key={r[0]}>
              <span>
                <strong>{r[0]}</strong>
              </span>
              <span>{r[1]}</span>
              <span>{r[2]}</span>
              <span>{r[3]}</span>
              <span className="state-good">
                <i />
                {r[4]}
              </span>
            </button>
          ))}
        </div>
      </section>
    </Shell>
  );
}

function Categories() {
  return (
    <Shell
      context={
        <Context eyebrow="CATEGORY" title="Supplier service">
          <section>
            <EditValue
              label="Default register"
              value="Third party and supply chain"
            />
            <EditValue label="Responsible function" value="Procurement" />
            <EditValue label="Default owner" value="Daniel Weber" />
          </section>
          <section>
            <small>Used by</small>
            <p>14 active risks · 9 risk-library scenarios</p>
          </section>
        </Context>
      }
    >
      <Header
        title="Risk categories"
        description="A controlled taxonomy for reporting, ownership and routing."
        active="categories"
        action="Add category"
      />
      <section className="foundation-card">
        <div className="compact-table four">
          <div className="table-head">
            <span>Category</span>
            <span>Default register</span>
            <span>Function</span>
            <span>Default owner</span>
          </div>
          {categories.map((r) => (
            <button className="table-row" key={r[0]}>
              {r.map((v, i) => (
                <span key={v}>{i === 0 ? <strong>{v}</strong> : v}</span>
              ))}
            </button>
          ))}
        </div>
      </section>
    </Shell>
  );
}

function Criteria() {
  return (
    <Shell
      context={
        <Context
          eyebrow="APPROVED CRITERIA"
          title="5 × 5 likelihood and impact"
        >
          <section>
            <small>Methodology</small>
            <p>RM-001 v3 · effective 1 July 2026</p>
          </section>
          <section>
            <small>Calculation</small>
            <p>
              Likelihood × highest applicable impact dimension. The organisation
              can replace this formula through a controlled methodology version.
            </p>
          </section>
          <section>
            <small>Ratings</small>
            <p>Low 1–4 · Moderate 5–9 · High 10–16 · Severe 17–25</p>
          </section>
        </Context>
      }
    >
      <Header
        title="Scoring criteria"
        description="Configure numeric scales, rating bands, impact dimensions and the organisation’s decision threshold."
        active="criteria"
      />
      <section className="foundation-card criteria-grid">
        <div>
          <h2>Assessment scale</h2>
          <EditValue
            label="Likelihood scale"
            value="1–5"
            note="Rare, Unlikely, Possible, Likely, Almost certain"
          />
          <EditValue
            label="Impact scale"
            value="1–5"
            note="Insignificant, Minor, Moderate, Major, Severe"
          />
          <EditValue
            label="Rating bands"
            value="4 ratings"
            note="Low, Moderate, High, Severe"
          />
        </div>
        <div>
          <h2>Impact dimensions</h2>
          <EditValue
            label="Information"
            value="Confidentiality, integrity, availability"
          />
          <EditValue
            label="Business"
            value="Operations, customers, financial, reputation"
          />
          <EditValue
            label="Obligations"
            value="Legal, regulatory and contractual"
          />
        </div>
        <div>
          <h2>Decision rules</h2>
          <EditValue
            label="Treatment threshold"
            value="Above 9 / 25 requires action"
          />
          <EditValue
            label="System guidance"
            value="Enabled; owner may override with reason"
          />
          <EditValue
            label="Qualitative and numeric display"
            value="Both enabled"
          />
        </div>
      </section>
    </Shell>
  );
}

function Library() {
  return (
    <Shell
      context={
        <Context
          eyebrow="RISK TEMPLATE"
          title="Third-party information exposure"
          href="/risk-management/risks/r-031"
          label="Use template"
        >
          <section>
            <small>Suggested statement</small>
            <p>
              A service provider may expose information because agreed
              safeguards are absent or ineffective.
            </p>
          </section>
          <section>
            <small>Prompts</small>
            <p>
              Information processed · access and integration · location ·
              contractual controls · available assurance.
            </p>
          </section>
          <section>
            <small>Rule</small>
            <p>
              The template is reusable. The created risk identifies the specific
              relationship in its linked records, not by forcing a vendor name
              into every generic statement.
            </p>
          </section>
        </Context>
      }
    >
      <Header
        title="Risk library"
        description="Reusable risk scenarios with guided fields; tailor them to the organisation before approval."
        active="library"
        action="Add template"
      />
      <section className="foundation-card">
        <div className="compact-table library-table">
          <div className="table-head">
            <span>Scenario</span>
            <span>Category</span>
            <span>Suggested risk statement</span>
          </div>
          {library.map((r) => (
            <button className="table-row" key={r[0]}>
              <span>
                <strong>{r[0]}</strong>
              </span>
              <span>{r[1]}</span>
              <span>{r[2]}</span>
            </button>
          ))}
        </div>
      </section>
    </Shell>
  );
}

function Reviews() {
  return (
    <Shell
      context={
        <Context eyebrow="REVIEW" title="R-014 · Privileged-access MFA">
          <section>
            <small>Review reason</small>
            <p>Six-monthly review required by the current residual rating.</p>
          </section>
          <EditValue label="Reviewer" value="Maria Chen" />
          <EditValue label="Due date" value="30 September 2026" />
          <section>
            <small>Required outcome</small>
            <p>
              Confirm context and assessment; update treatment; or record no
              change with rationale.
            </p>
          </section>
        </Context>
      }
    >
      <Header
        title="Risk reviews"
        description="Recurring reviews generated from approved methodology rules and individual risk decisions."
        active="reviews"
      />
      <section className="foundation-card">
        <div className="compact-table review-table">
          <div className="table-head">
            <span>Risk</span>
            <span>Reason</span>
            <span>Owner</span>
            <span>Due date</span>
            <span>State</span>
          </div>
          {[
            [
              "R-014 · Privileged-access MFA",
              "Six-monthly review",
              "Maria Chen",
              "30 Sep 2026",
              "Due soon",
            ],
            [
              "R-009 · Former-worker access",
              "Material control failure",
              "Lena Hoffmann",
              "28 Aug 2026",
              "Overdue",
            ],
            [
              "R-031 · CloudDesk service",
              "Assessment response received",
              "Daniel Weber",
              "10 Sep 2026",
              "Ready",
            ],
          ].map((r) => (
            <button className="table-row" key={r[0]}>
              {r.map((v, i) => (
                <span key={v} className={v === "Overdue" ? "state-bad" : ""}>
                  {i === 0 ? <strong>{v}</strong> : v}
                </span>
              ))}
            </button>
          ))}
        </div>
      </section>
    </Shell>
  );
}

function Reports() {
  return (
    <Shell
      context={
        <Context eyebrow="REPORT BASIS" title="RM-001 v3">
          <section>
            <small>Included records</small>
            <p>51 active risks across four registers.</p>
          </section>
          <section>
            <small>Reporting scale</small>
            <p>
              Low, Moderate, High and Severe with the approved 1–25 score. No
              monetary estimate is invented.
            </p>
          </section>
          <section>
            <small>As of</small>
            <p>8 September 2026 · current approved assessments</p>
          </section>
        </Context>
      }
    >
      <Header
        title="Risk reports"
        description="Portfolio reporting uses the approved methodology, rating bands and current assessments."
        active="reports"
      />
      <section className="report-grid">
        <article className="foundation-card">
          <h2>Residual risk distribution</h2>
          <div className="distribution">
            <span style={{ height: "22%" }}>
              <b>11</b>
              <em>Low</em>
            </span>
            <span style={{ height: "58%" }}>
              <b>23</b>
              <em>Moderate</em>
            </span>
            <span className="warn" style={{ height: "37%" }}>
              <b>14</b>
              <em>High</em>
            </span>
            <span className="danger" style={{ height: "14%" }}>
              <b>3</b>
              <em>Severe</em>
            </span>
          </div>
        </article>
        <article className="foundation-card">
          <h2>Decision state</h2>
          <dl className="report-list">
            <div>
              <dt>Treatment operating</dt>
              <dd>21</dd>
            </div>
            <div>
              <dt>Acceptance current</dt>
              <dd>12</dd>
            </div>
            <div>
              <dt>Decision required</dt>
              <dd>5</dd>
            </div>
            <div>
              <dt>Review overdue</dt>
              <dd>2</dd>
            </div>
          </dl>
        </article>
      </section>
    </Shell>
  );
}

function Detail() {
  return (
    <Shell
      context={
        <Context
          eyebrow="RISK RECORD"
          title="R-031"
          href="/risk-management/risks/r-031/treatment"
          label="Open treatment"
        >
          <section>
            <small>Record completeness</small>
            <p>Assessment complete · treatment decision requires approval.</p>
          </section>
          <section>
            <small>Origin</small>
            <p>CloudDesk · third-party onboarding TPA-026</p>
          </section>
          <section>
            <small>Standards context</small>
            <p>
              ISO 27001 · GDPR · NIS2. These references add required context;
              RM-001 v3 governs the assessment.
            </p>
          </section>
        </Context>
      }
    >
      <Header
        title="Cloud service processes customer information"
        description="Risk R-031 · Third party and supply chain"
        active="risks"
      />
      <RiskRecordNav active="record" />
      <section className="detail-layout">
        <article className="foundation-card">
          <h2>Risk identification</h2>
          <EditValue
            label="Risk statement"
            value="A cloud service processes customer information and connects to corporate identity. Weak safeguards or service failure could expose information or interrupt operations."
          />
          <EditValue label="Owner" value="Daniel Weber" />
          <EditValue
            label="Source"
            value="Third-party onboarding · CloudDesk · TPA-026"
          />
          <EditValue label="Category" value="Supplier service" />
        </article>
        <article className="foundation-card">
          <h2>Assessment</h2>
          <EditValue
            label="System-guided inherent risk"
            value="15 / 25 · High"
            note="Based on information sensitivity, access, dependency and approved RM-001 criteria."
          />
          <EditValue
            label="Owner assessment"
            value="15 / 25 · High"
            note="Override available; a reason is mandatory."
          />
          <EditValue
            label="Residual risk"
            value="11 / 25 · High"
            note="Calculated after verified measures; acceptance or further treatment required."
          />
        </article>
        <article className="foundation-card">
          <h2>Decision</h2>
          <EditValue label="Treatment approach" value="Reduce" />
          <EditValue
            label="Decision rationale"
            value="Assurance review and questionnaire are required before production use."
          />
          <EditValue label="Approval" value="Awaiting Daniel Weber" />
        </article>
      </section>
    </Shell>
  );
}

function Treatment() {
  const [added, setAdded] = useState(false);
  return (
    <Shell
      context={
        <Context eyebrow="TREATMENT" title="R-031 · Reduce">
          <section>
            <small>Decision requirement</small>
            <p>
              Residual risk remains above the approved threshold. Complete more
              measures or obtain acceptance from the authorised owner.
            </p>
          </section>
          <section>
            <small>Linked assessment</small>
            <p>CloudDesk security assessment · 18 of 42 responses</p>
          </section>
          <section>
            <a
              className="inline-link"
              href="/third-parties/assessments/tpa-026"
            >
              Open assessment <ArrowRight size={11} />
            </a>
          </section>
        </Context>
      }
    >
      <Header
        title="Risk treatment"
        description="R-031 · Link measures, controls, evidence and accountable owners."
        active="risks"
      />
      <RiskRecordNav active="treatment" />
      <section className="foundation-card">
        <div className="card-heading">
          <div>
            <h2>Treatment plan</h2>
            <p>
              The approach alone does not resolve a risk. Measures, rationale,
              evidence and approval remain explicit.
            </p>
          </div>
          <select>
            <option>Reduce</option>
            <option>Avoid</option>
            <option>Share</option>
            <option>Accept</option>
          </select>
        </div>
        <div className="treatment-list">
          <div className="treatment-head">
            <span>Measure</span>
            <span>Linked control or capability</span>
            <span>Owner</span>
            <span>Due</span>
            <span>State</span>
          </div>
          {[
            [
              "Review certification scope",
              "CC-VRM-003 · Supplier assurance",
              "Daniel Weber",
              "12 Sep",
              "Complete",
            ],
            [
              "Review SOC 2 exceptions",
              "CC-VRM-003 · Supplier assurance",
              "Maria Chen",
              "18 Sep",
              "In progress",
            ],
            [
              "Complete security questionnaire",
              "CC-DP-002 · Processor safeguards",
              "Nora Ellis",
              "25 Sep",
              "Waiting",
            ],
          ].map((r) => (
            <div className="treatment-row" key={r[0]}>
              {r.map((v, i) => (
                <span className="editable-cell" tabIndex={0} key={v}>
                  {i === 0 ? <strong>{v}</strong> : v}
                  <Pencil size={10} />
                </span>
              ))}
            </div>
          ))}
          {added && (
            <div className="treatment-row draft">
              <span className="editable-cell">
                New measure
                <Pencil size={10} />
              </span>
              <span>Select control</span>
              <span>Assign owner</span>
              <span>Set date</span>
              <span>Draft</span>
            </div>
          )}
        </div>
        <button className="row-add" onClick={() => setAdded(true)}>
          <CirclePlus size={13} />
          Add measure
        </button>
        <div className="section-actions">
          <button>Cancel changes</button>
          <button className="primary-compact">Save treatment plan</button>
        </div>
      </section>
      <section className="foundation-card residual-card">
        <div>
          <small>Calculated residual risk</small>
          <strong>11 / 25 · High</strong>
          <p>
            Calculated under RM-001 v3 from the current assessment and verified
            measures.
          </p>
        </div>
        <ArrowRight size={16} />
        <div>
          <small>Required next decision</small>
          <strong>Further treatment or acceptance</strong>
          <a href="/risk-management/risks/r-031/acceptance">
            Request acceptance
          </a>
        </div>
      </section>
    </Shell>
  );
}

function Acceptance() {
  const [confirmed, setConfirmed] = useState(false);
  return (
    <Shell
      context={
        <Context eyebrow="ACCEPTANCE AUTHORITY" title="High residual risk">
          <section>
            <small>Required approver</small>
            <p>Executive risk owner under RM-001 v3.</p>
          </section>
          <section>
            <small>Separation</small>
            <p>
              Daniel Weber owns the risk. Jonas Keller is the authorised
              approver for this rating.
            </p>
          </section>
          <section>
            <small>Expiry rule</small>
            <p>
              Acceptance cannot remain current after its review date or a
              material context change.
            </p>
          </section>
        </Context>
      }
    >
      <Header
        title="Residual-risk acceptance"
        description="R-031 · A recorded rationale and authorised sign-off are mandatory."
        active="risks"
      />
      <RiskRecordNav active="acceptance" />
      <section className="foundation-card acceptance-form">
        <EditValue
          label="Residual risk presented for acceptance"
          value="11 / 25 · High"
        />
        <label>
          <span>Acceptance rationale</span>
          <textarea defaultValue="Current safeguards reduce exposure, but requested supplier evidence is incomplete. Business use is accepted until the assessment deadline, subject to the stated monitoring and review." />
        </label>
        <div className="form-pair">
          <label>
            <span>Acceptance owner</span>
            <select>
              <option>Jonas Keller · authorised executive</option>
            </select>
          </label>
          <label>
            <span>Review or expiry date</span>
            <input value="15 December 2026" readOnly />
          </label>
        </div>
        <label className="confirm-line">
          <input
            type="checkbox"
            checked={confirmed}
            onChange={(e) => setConfirmed(e.target.checked)}
          />
          <span>
            I confirm the rationale, treatment state, residual assessment and
            review date are complete.
          </span>
        </label>
        <div className="section-actions">
          <button>Return to risk</button>
          <button className="primary-compact" disabled={!confirmed}>
            <Check size={13} />
            Approve acceptance
          </button>
        </div>
      </section>
    </Shell>
  );
}

export function RiskWorkspace({ view }: { view: View }) {
  return view === "setup" ? (
    <Setup />
  ) : view === "registers" ? (
    <RegisterView />
  ) : view === "categories" ? (
    <Categories />
  ) : view === "criteria" ? (
    <Criteria />
  ) : view === "library" ? (
    <Library />
  ) : view === "reviews" ? (
    <Reviews />
  ) : view === "reports" ? (
    <Reports />
  ) : view === "detail" ? (
    <Detail />
  ) : view === "treatment" ? (
    <Treatment />
  ) : (
    <Acceptance />
  );
}
