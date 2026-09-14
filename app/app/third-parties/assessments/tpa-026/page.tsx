"use client";

import "../../../check.html/shared.css";
import "../../third-parties.css";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  ChevronDown,
  Clock3,
  ExternalLink,
  FileCheck2,
  Link2,
  LockKeyhole,
  Mail,
  MessageSquare,
  Plus,
  ShieldCheck,
  TriangleAlert,
  Users,
} from "lucide-react";
import {
  ThirdPartyNav,
  ThirdPartySidebar,
} from "@/components/third-party-shell";

const tabs = [
  "Overview",
  "Questionnaire",
  "Evidence",
  "Findings",
  "Decision",
] as const;
const activity = [
  {
    time: "Today · 09:41",
    title: "CloudDesk uploaded recovery-test summary",
    actor: "Nora Ellis",
  },
  {
    time: "Today · 08:12",
    title: "Three questionnaire answers submitted",
    actor: "Owen Price",
  },
  {
    time: "6 Sep · 16:33",
    title: "Rita Gomez approved commercial and contractual answers",
    actor: "Rita Gomez",
  },
];
const evidenceItems = [
  {
    name: "CloudDesk ISO 27001 certificate.pdf",
    meta: "Certificate v2 · issued 14 Mar 2026 · uploaded 2 Sep",
    status: "Accepted",
    ready: true,
  },
  {
    name: "Data processing agreement.pdf",
    meta: "Signed version 4 · effective 1 Jul 2026 · uploaded 2 Sep",
    status: "Accepted",
    ready: true,
  },
  {
    name: "SOC 2 Type II report",
    meta: "Required period · 1 Jan–30 Jun 2026",
    status: "Not received",
    ready: false,
  },
  {
    name: "Recovery-test evidence.pdf",
    meta: "Version 1 · tested 28 Aug 2026 · uploaded today",
    status: "Review required",
    ready: false,
  },
];

export default function AssessmentDetailPage() {
  const [tab, setTab] = useState<(typeof tabs)[number]>("Overview");
  const [deadline, setDeadline] = useState("2026-09-12");
  const [readOnly, setReadOnly] = useState(false);
  const [saved, setSaved] = useState(true);
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("tab") === "evidence")
      setTab("Evidence");
  }, []);
  return (
    <div className="prvis-app tp-app">
      <ThirdPartySidebar />
      <main className="programme-main">
        <header className="workspace-topbar" />
        <div className="programme-content tp-content assessment-detail-content">
          <section className="assessment-detail-heading">
            <div>
              <a href="/third-parties/assessments">Third-party assessments</a>
              <p>SECURITY ASSESSMENT · TPA-026</p>
              <h1>CloudDesk security assessment</h1>
              <span>Customer support platform · onboarding review</span>
            </div>
            <span className="status-pill waiting-on-vendor">
              Vendor response in progress
            </span>
          </section>
          <ThirdPartyNav active="assessments" />
          <section className="assessment-progress-strip">
            <div>
              <small>Questionnaire</small>
              <strong>31 / 42</strong>
              <span>74% complete</span>
            </div>
            <div>
              <small>Evidence</small>
              <strong>6 / 9</strong>
              <span>3 items required</span>
            </div>
            <div>
              <small>Participants</small>
              <strong>3 / 3</strong>
              <span>All registered</span>
            </div>
            <div>
              <small>Risk position</small>
              <strong>11 / 25 · High</strong>
              <span>Provisional residual</span>
            </div>
          </section>
          <nav className="record-tabs">
            {tabs.map((item) => (
              <button
                className={tab === item ? "active" : ""}
                onClick={() => setTab(item)}
                key={item}
              >
                {item}
                {item === "Findings" && <span>2</span>}
              </button>
            ))}
          </nav>
          {tab === "Overview" && (
            <>
              <section className="detail-grid">
                <article>
                  <header>
                    <h2>Scope and assessment basis</h2>
                  </header>
                  <dl>
                    <div>
                      <dt>Service</dt>
                      <dd>Customer support platform</dd>
                    </div>
                    <div>
                      <dt>Information</dt>
                      <dd>Customer contact and support records</dd>
                    </div>
                    <div>
                      <dt>Integration</dt>
                      <dd>SSO, API and support mailbox</dd>
                    </div>
                    <div>
                      <dt>Criticality</dt>
                      <dd>High · customer adjustable</dd>
                    </div>
                    <div>
                      <dt>Risk methodology</dt>
                      <dd>RM-001 v3 · 5 × 5</dd>
                    </div>
                    <div>
                      <dt>Assessment references</dt>
                      <dd>NIST SP 800-161 · ISO 27036 · CSA CCM</dd>
                    </div>
                  </dl>
                </article>
                <article>
                  <header>
                    <h2>Vendor responsibility</h2>
                    <span className="locked-label">
                      <LockKeyhole size={11} />
                      Customer assigned
                    </span>
                  </header>
                  <div className="assigned-people">
                    <div>
                      <span>NE</span>
                      <p>
                        <strong>Nora Ellis</strong>
                        <small>Responder · nora.ellis@clouddesk.com</small>
                      </p>
                    </div>
                    <div>
                      <span>OP</span>
                      <p>
                        <strong>Owen Price</strong>
                        <small>Responder · owen.price@clouddesk.com</small>
                      </p>
                    </div>
                    <div>
                      <span>RG</span>
                      <p>
                        <strong>Rita Gomez</strong>
                        <small>Approver · rita.gomez@clouddesk.com</small>
                      </p>
                    </div>
                  </div>
                  <p className="role-note">
                    The vendor cannot change these assignments. All participants
                    signed in using their invited PRVIS accounts.
                  </p>
                </article>
              </section>
              <section className="assessment-section">
                <header>
                  <div>
                    <h2>Deadline and access</h2>
                    <p>
                      The questionnaire closes at the deadline unless the
                      customer grants an extension.
                    </p>
                  </div>
                </header>
                <div className="deadline-grid">
                  <label>
                    Response deadline
                    <input
                      type="date"
                      value={deadline}
                      onChange={(event) => {
                        setDeadline(event.target.value);
                        setSaved(false);
                      }}
                    />
                    <small>
                      Customer administrators may change this date before or
                      after expiry.
                    </small>
                  </label>
                  <label className="readonly-option">
                    <span>Read-only access after deadline</span>
                    <button
                      className={readOnly ? "on" : ""}
                      onClick={() => {
                        setReadOnly(!readOnly);
                        setSaved(false);
                      }}
                      aria-pressed={readOnly}
                    >
                      <i />
                    </button>
                    <small>
                      Default is No. When disabled, vendor users cannot open the
                      questionnaire after expiry.
                    </small>
                  </label>
                  <div>
                    <small>Extension requests</small>
                    <strong>None pending</strong>
                    <span>
                      The vendor may request an extension with a reason and
                      proposed date.
                    </span>
                  </div>
                </div>
                <footer className="section-save">
                  <span className={!saved ? "dirty" : ""}>
                    {saved
                      ? "Deadline policy saved"
                      : "Unsaved deadline changes"}
                  </span>
                  <div>
                    <button
                      disabled={saved}
                      onClick={() => {
                        setDeadline("2026-09-12");
                        setReadOnly(false);
                        setSaved(true);
                      }}
                    >
                      Cancel
                    </button>
                    <button
                      className="primary-action"
                      disabled={saved}
                      onClick={() => setSaved(true)}
                    >
                      Save deadline policy
                    </button>
                  </div>
                </footer>
              </section>
              <section className="assessment-section">
                <header>
                  <div>
                    <h2>Recent exchange</h2>
                    <p>
                      Every answer, evidence item, approval and deadline change
                      is attributed to an authenticated account.
                    </p>
                  </div>
                  <a href="/third-parties/questionnaires/q-026">
                    Open questionnaire <ExternalLink size={11} />
                  </a>
                </header>
                <div className="activity-list">
                  {activity.map((item) => (
                    <div key={item.time}>
                      <span>{item.time}</span>
                      <p>
                        <strong>{item.title}</strong>
                        <small>{item.actor}</small>
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            </>
          )}
          {tab === "Questionnaire" && (
            <section className="assessment-section tab-placeholder">
              <h2>Questionnaire review</h2>
              <p>
                31 of 42 answers have been submitted. Eleven answers remain with
                the vendor.
              </p>
              <a href="/third-parties/questionnaires/q-026">
                Open questionnaire workspace <ArrowRight size={12} />
              </a>
            </section>
          )}
          {tab === "Evidence" && (
            <section className="assessment-section evidence-review">
              <header>
                <div>
                  <h2>Evidence review</h2>
                  <p>
                    Filename, version, applicable date and review state remain
                    visible before opening a file.
                  </p>
                </div>
                <button className="compact-add">
                  <Plus size={12} />
                  Add evidence
                </button>
              </header>
              <div className="evidence-review-list">
                {evidenceItems.map((item) => (
                  <a
                    href="/third-parties/evidence/ev-104"
                    className={item.ready ? "" : "pending"}
                    key={item.name}
                  >
                    {item.ready ? (
                      <FileCheck2 size={14} />
                    ) : (
                      <TriangleAlert size={14} />
                    )}
                    <span>
                      <strong>{item.name}</strong>
                      <small>{item.meta}</small>
                    </span>
                    <em>{item.status}</em>
                  </a>
                ))}
              </div>
            </section>
          )}
          {tab === "Findings" && (
            <section className="assessment-section finding-review">
              <header>
                <div>
                  <h2>Assessment findings</h2>
                  <p>
                    Findings may create or update third-party risks without
                    duplicating the source record.
                  </p>
                </div>
              </header>
              <a href="/third-parties/risks">
                <TriangleAlert size={13} />
                <span>
                  <strong>
                    F-TP-071 · Current operating assurance unavailable
                  </strong>
                  <small>Linked to TPR-031 · High residual risk</small>
                </span>
              </a>
              <a href="/third-parties/risks">
                <TriangleAlert size={13} />
                <span>
                  <strong>F-TP-073 · Recovery evidence incomplete</strong>
                  <small>Linked to TPR-032 · treatment required</small>
                </span>
              </a>
            </section>
          )}
          {tab === "Decision" && (
            <section className="assessment-section decision-review">
              <header>
                <div>
                  <h2>Assessment decision</h2>
                  <p>
                    A final decision is unavailable until required answers,
                    evidence reviews and risk decisions are complete.
                  </p>
                </div>
              </header>
              <div>
                <TriangleAlert size={15} />
                <span>
                  <strong>Decision blocked</strong>
                  <small>
                    11 answers, 3 evidence items and 2 linked risks remain
                    incomplete.
                  </small>
                </span>
              </div>
            </section>
          )}
        </div>
      </main>
      <aside className="context-pane tp-context">
        <div className="context-utility-bar" />
        <div className="context-top">
          <p>ASSESSMENT READINESS</p>
          <span className="status-pill waiting-on-vendor">In progress</span>
          <h2>What remains</h2>
          <span>TPA-026 · due 12 September</span>
        </div>
        <div className="context-body">
          <section>
            <small>Vendor response</small>
            <div className="required-fields">
              <div>
                <span className="available">
                  <CheckCircle2 size={12} />
                </span>
                <p>
                  <strong>Participants registered</strong>
                  <small>3 of 3</small>
                </p>
              </div>
              <div>
                <span className="missing">
                  <TriangleAlert size={12} />
                </span>
                <p>
                  <strong>Questionnaire</strong>
                  <small>11 answers remaining</small>
                </p>
              </div>
              <div>
                <span className="missing">
                  <TriangleAlert size={12} />
                </span>
                <p>
                  <strong>Evidence</strong>
                  <small>3 items remaining</small>
                </p>
              </div>
              <div>
                <span className="missing">
                  <TriangleAlert size={12} />
                </span>
                <p>
                  <strong>Vendor approval</strong>
                  <small>Available after response completion</small>
                </p>
              </div>
            </div>
          </section>
          <section>
            <small>Risk assessment</small>
            <div className="tp-risk-scores">
              <div>
                <span>Inherent</span>
                <strong>15 / 25 · High</strong>
              </div>
              <ArrowRight size={13} />
              <div>
                <span>Residual</span>
                <strong>11 / 25 · High</strong>
              </div>
            </div>
            <p>
              Residual risk remains provisional until the evidence review is
              complete.
            </p>
          </section>
          <section>
            <small>Permissions</small>
            <p>
              Only the three invited CloudDesk accounts can access this
              exchange. Other CloudDesk users require an authorised
              member-addition request.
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
        </div>
        <div className="context-footer">
          <button className="secondary-action">
            <MessageSquare size={12} />
            Ask PRVIS
          </button>
          <a
            className="primary-action"
            href="/third-parties/questionnaires/q-026"
          >
            View vendor response <ArrowRight size={11} />
          </a>
        </div>
      </aside>
    </div>
  );
}
