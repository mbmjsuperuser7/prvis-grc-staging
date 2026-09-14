"use client";

import "../../check.html/shared.css";
import "../third-parties.css";
import { useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Link2,
  MessageSquare,
  Plus,
  TriangleAlert,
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FocusedEditField } from "@/components/inline-edit-field";

type TPRisk = {
  id: string;
  title: string;
  vendor: string;
  assessment: string;
  finding: string;
  method: string;
  owner: string;
  inherent: string;
  residual: string;
  treatment: string;
  treatmentJustification?: string;
  signOff?: string;
  signOffDate?: string;
  status:
    | "Treatment required"
    | "Vendor action pending"
    | "Acceptance required"
    | "Monitoring"
    | "Closed";
  review: string;
  enterprise: string;
  statement: string;
  measures: string[];
  controls: string[];
  fields: { label: string; value: string; available: boolean }[];
};
const initialRisks: TPRisk[] = [
  {
    id: "TPR-031",
    title: "Customer information may be exposed through the support service",
    vendor: "CloudDesk",
    assessment: "TPA-026",
    finding: "F-TP-071 · SOC 2 report unavailable",
    method: "RM-001 v3",
    owner: "Daniel Weber",
    inherent: "15 / 25 · High",
    residual: "11 / 25 · High",
    treatment: "Reduce",
    treatmentJustification:
      "Current independent assurance and questionnaire evidence do not yet cover the service used by Acme Cloud.",
    signOff: "Pending — Daniel Weber",
    status: "Vendor action pending",
    review: "12 Sep 2026",
    enterprise: "R-031",
    statement:
      "CloudDesk processes customer information, but current operating assurance has not been provided and questionnaire coverage remains incomplete.",
    measures: [
      "Obtain current SOC 2 Type II report",
      "Complete questionnaire evidence requests",
      "Confirm breach-notification obligation",
    ],
    controls: [
      "CC-VRM-003 · Critical supplier assurance",
      "CC-DP-002 · Processor safeguards",
    ],
    fields: [
      { label: "Source assessment", value: "TPA-026", available: true },
      { label: "Named risk owner", value: "Daniel Weber", available: true },
      {
        label: "Vendor response",
        value: "18 of 42 questions",
        available: false,
      },
      {
        label: "Residual assessment",
        value: "11 / 25 · provisional",
        available: false,
      },
      { label: "Owner decision", value: "Not recorded", available: false },
    ],
  },
  {
    id: "TPR-032",
    title: "Customer support service dependency may interrupt operations",
    vendor: "CloudDesk",
    assessment: "TPA-026",
    finding: "F-TP-073 · Recovery evidence incomplete",
    method: "RM-001 v3",
    owner: "Jonas Keller",
    inherent: "16 / 25 · High",
    residual: "12 / 25 · High",
    treatment: "Share",
    treatmentJustification:
      "Contractual recovery commitments transfer part of the exposure; Acme Cloud retains responsibility for its alternative operating procedure.",
    signOff: "Pending — Jonas Keller",
    status: "Treatment required",
    review: "18 Sep 2026",
    enterprise: "R-021",
    statement:
      "Loss of the CloudDesk service may interrupt customer operations beyond the approved recovery objective because recovery arrangements have not been demonstrated.",
    measures: [
      "Confirm contracted recovery objective",
      "Obtain recovery-test result",
      "Document alternative operating procedure",
    ],
    controls: ["CC-BCM-003 · Supplier continuity"],
    fields: [
      { label: "Source assessment", value: "TPA-026", available: true },
      {
        label: "Business impact",
        value: "Customer operations",
        available: true,
      },
      { label: "Recovery evidence", value: "Not received", available: false },
      { label: "Treatment owner", value: "Jonas Keller", available: true },
      { label: "Residual assessment", value: "Pending", available: false },
    ],
  },
  {
    id: "TPR-024",
    title: "Payroll recovery capability is not fully demonstrated",
    vendor: "Northstar Payroll",
    assessment: "TPA-022",
    finding: "F-TP-058 · Recovery exercise exception",
    method: "RM-001 v3",
    owner: "Jonas Keller",
    inherent: "20 / 25 · Severe",
    residual: "8 / 25 · Moderate",
    treatment: "Reduce",
    treatmentJustification:
      "The compensating procedure reduces the exposure, but the remaining risk requires the designated authority's decision.",
    signOff: "Pending — CFO",
    status: "Acceptance required",
    review: "9 Sep 2026",
    enterprise: "R-044",
    statement:
      "A material payroll service disruption may exceed the organisation's tolerated outage while one recovery-test exception remains unresolved.",
    measures: [
      "Review exception response",
      "Validate compensating recovery procedure",
      "Obtain risk-owner decision",
    ],
    controls: [
      "CC-BCM-003 · Supplier continuity",
      "CC-VRM-003 · Critical supplier assurance",
    ],
    fields: [
      { label: "Source finding", value: "F-TP-058", available: true },
      { label: "Compensating measure", value: "Reviewed", available: true },
      { label: "Residual risk", value: "8 / 25 · Moderate", available: true },
      { label: "Acceptance authority", value: "CFO", available: true },
      { label: "Decision", value: "Not recorded", available: false },
    ],
  },
  {
    id: "TPR-018",
    title: "Hosting recovery capability requires follow-up",
    vendor: "Atlas Hosting",
    assessment: "TPA-019",
    finding: "F-TP-044 · Recovery result outside target",
    method: "RM-001 v3",
    owner: "Lena Hoffmann",
    inherent: "20 / 25 · Severe",
    residual: "9 / 25 · Moderate",
    treatment: "Reduce",
    treatmentJustification:
      "Corrective configuration and monthly recovery reporting are operating until the scheduled retest.",
    signOff: "Lena Hoffmann",
    signOffDate: "18 Aug 2026",
    status: "Monitoring",
    review: "6 Dec 2026",
    enterprise: "R-038",
    statement:
      "A recovery test exceeded the contracted recovery objective, but corrective action and monthly reporting are now in operation.",
    measures: [
      "Correct recovery configuration",
      "Provide monthly recovery metric",
      "Retest before December",
    ],
    controls: ["CC-BCM-003 · Supplier continuity"],
    fields: [
      { label: "Corrective action", value: "Implemented", available: true },
      { label: "Vendor evidence", value: "Accepted", available: true },
      { label: "Residual risk", value: "9 / 25 · Moderate", available: true },
      { label: "Next retest", value: "6 Dec 2026", available: true },
    ],
  },
  {
    id: "TPR-019",
    title: "Subprocessor changes lack timely notice",
    vendor: "Atlas Hosting",
    assessment: "TPA-019",
    finding: "F-TP-046 · Notice period gap",
    method: "Privacy RM-002",
    owner: "Maria Chen",
    inherent: "High",
    residual: "Low",
    treatment: "Share",
    treatmentJustification:
      "The amended contract establishes advance notice while Acme Cloud retains review and objection responsibilities.",
    signOff: "Maria Chen",
    signOffDate: "15 Aug 2026",
    status: "Closed",
    review: "15 Aug 2027",
    enterprise: "R-039",
    statement:
      "Subprocessor changes could occur without enough time to assess privacy and security implications before customer information is transferred.",
    measures: [
      "Amend notification period",
      "Maintain approved subprocessor register",
    ],
    controls: ["CC-DP-002 · Processor safeguards"],
    fields: [
      { label: "Contract amendment", value: "Executed", available: true },
      { label: "Subprocessor register", value: "Current", available: true },
      { label: "Residual assessment", value: "Low", available: true },
      { label: "Closure decision", value: "Approved 15 Aug", available: true },
    ],
  },
];
const segments: ListSegment<TPRisk>[] = [
  { key: "all", label: "All risks", match: () => true },
];
const facets: ListFacet<TPRisk>[] = [
  {
    key: "status",
    label: "Risk status",
    pinned: true,
    values: (r) => [r.status],
  },
  { key: "vendor", label: "Vendor", pinned: true, values: (r) => [r.vendor] },
  { key: "owner", label: "Owner", pinned: true, values: (r) => [r.owner] },
  { key: "method", label: "Methodology", values: (r) => [r.method] },
  { key: "treatment", label: "Treatment", values: (r) => [r.treatment] },
  { key: "assessment", label: "Assessment", values: (r) => [r.assessment] },
  {
    key: "enterprise",
    label: "Enterprise link",
    values: (r) => [r.enterprise ? "Linked" : "Not linked"],
  },
];
const riskColumns = (onEdit: (risk: TPRisk) => void): ListColumn<TPRisk>[] => [
  {
    key: "risk",
    label: "Third-party risk",
    preset: "compact",
    className: "minmax(250px,1.65fr)",
    sortValue: (r) => r.title,
    render: (r) => (
      <span className="tp-name">
        <FocusedEditField
          className="vendor-name-field"
          onEdit={() => onEdit(r)}
        >
          {r.title}
        </FocusedEditField>
        <small>
          {r.id} · {r.assessment}
        </small>
      </span>
    ),
  },
  {
    key: "vendor",
    label: "Vendor",
    preset: "compact",
    className: "125px",
    sortValue: (r) => r.vendor,
    render: (r) => <span className="tp-owner">{r.vendor}</span>,
  },
  {
    key: "source",
    label: "Source finding",
    preset: "detailed",
    className: "145px",
    sortValue: (r) => r.finding,
    render: (r) => <span className="tp-source">{r.finding}</span>,
  },
  {
    key: "method",
    label: "Methodology",
    preset: "detailed",
    className: "92px",
    sortValue: (r) => r.method,
    render: (r) => <span className="tp-owner">{r.method}</span>,
  },
  {
    key: "inherent",
    label: "Inherent risk",
    preset: "compact",
    className: "100px",
    sortValue: (r) => r.inherent,
    render: (r) => <span className="tp-risk-value">{r.inherent}</span>,
  },
  {
    key: "residual",
    label: "Residual risk",
    preset: "compact",
    className: "100px",
    sortValue: (r) => r.residual,
    render: (r) => <span className="tp-risk-value">{r.residual}</span>,
  },
  {
    key: "treatment",
    label: "Treatment needed",
    preset: "comfortable",
    className: "75px",
    sortValue: (r) => r.treatment,
    render: (r) => (
      <FocusedEditField onEdit={() => onEdit(r)}>
        {r.treatment} · {r.measures.length} measures
      </FocusedEditField>
    ),
  },
  {
    key: "owner",
    label: "Owner",
    preset: "comfortable",
    className: "105px",
    sortValue: (r) => r.owner,
    render: (r) => (
      <FocusedEditField onEdit={() => onEdit(r)}>{r.owner}</FocusedEditField>
    ),
  },
  {
    key: "review",
    label: "Next action",
    preset: "comfortable",
    className: "145px",
    sortValue: (r) => r.review,
    render: (r) => (
      <span className="tp-progress">
        <strong>{r.measures.at(-1)}</strong>
        <small>{r.review}</small>
      </span>
    ),
  },
  {
    key: "status",
    label: "Status",
    preset: "compact",
    className: "132px",
    sortValue: (r) => r.status,
    render: (r) => (
      <span
        className={`tp-status ${r.status.toLowerCase().replaceAll(" ", "-")}`}
      >
        <i />
        {r.status}
      </span>
    ),
  },
  {
    key: "enterprise",
    label: "Enterprise risk",
    preset: "detailed",
    className: "82px",
    render: (r) => <span className="tp-enterprise">{r.enterprise}</span>,
  },
];

export default function ThirdPartyRisksPage() {
  const [riskRows, setRiskRows] = useState(initialRisks);
  const [selectedId, setSelectedId] = useState("TPR-031");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<TPRisk | null>(null);
  const openEditor = (risk?: TPRisk) => {
    const next = risk
      ? { ...risk }
      : {
          ...initialRisks[0],
          id: `TPR-${String(riskRows.length + 33).padStart(3, "0")}`,
          title: "",
          vendor: "",
          assessment: "",
          finding: "Manual entry",
          owner: "",
          statement: "",
          status: "Treatment required" as const,
          inherent: "Not assessed",
          residual: "Not assessed",
          review: "",
        };
    setEditingId(risk?.id ?? "new");
    setDraft(next);
  };
  const columns = riskColumns(openEditor);
  const selected = riskRows.find((r) => r.id === selectedId) ?? riskRows[0];
  return (
    <div className="prvis-app tp-app">
      <ThirdPartySidebar />
      <main className="programme-main">
        <header className="workspace-topbar" />
        <div className="programme-content tp-content">
          <section className="tp-title">
            <div>
              <h1>Third-party risks</h1>
              <p>
                Risks originating from vendor assessments, findings and
                monitoring.
              </p>
            </div>
          </section>
          <ThirdPartyNav active="risks" />
          <section className="tp-register">
            <header>
              <div>
                <h2>Third-party risk register</h2>
                <p>
                  Third-party risks use the organisation&apos;s active risk
                  methodology. Status is a filter, not a separate risk
                  framework.
                </p>
              </div>
              <button
                className="compact-add"
                type="button"
                onClick={() => openEditor()}
              >
                <Plus size={11} />
                Add risk
              </button>
            </header>
            <EntityListView
              rows={riskRows}
              segments={segments}
              facets={facets}
              columns={columns}
              selectedId={selected.id}
              onSelect={(r) => setSelectedId(r.id)}
              searchText={(r) =>
                [
                  r.id,
                  r.title,
                  r.vendor,
                  r.assessment,
                  r.finding,
                  r.owner,
                ].join(" ")
              }
              defaultSegment="all"
              noun="third-party risks"
              searchPlaceholder="Search third-party risks"
            />
          </section>
        </div>
      </main>
      <aside className="context-pane tp-context">
        <div className="context-utility-bar" />
        <div className="context-top">
          <p>THIRD-PARTY RISK</p>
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
            <small>Risk statement</small>
            <p>{selected.statement}</p>
          </section>
          <section>
            <small>Origin</small>
            <div className="tp-origin">
              <a href="/third-parties/assessments">
                <ClipboardLink />
                {selected.assessment}
              </a>
              <span>{selected.finding}</span>
            </div>
          </section>
          <section>
            <small>Assessment</small>
            <div className="tp-risk-scores">
              <div>
                <span>Inherent</span>
                <strong>{selected.inherent}</strong>
              </div>
              <ArrowRight size={13} />
              <div>
                <span>Residual</span>
                <strong>{selected.residual}</strong>
              </div>
            </div>
            <dl>
              <div>
                <dt>Methodology</dt>
                <dd>{selected.method}</dd>
              </div>
              <div>
                <dt>Treatment</dt>
                <dd>{selected.treatment}</dd>
              </div>
              <div>
                <dt>Owner</dt>
                <dd>{selected.owner}</dd>
              </div>
              <div>
                <dt>Review</dt>
                <dd>{selected.review}</dd>
              </div>
            </dl>
          </section>
          <section>
            <small>Decision basis and sign-off</small>
            <p>{selected.treatmentJustification ?? "No rationale recorded."}</p>
            <dl>
              <div>
                <dt>Approved by</dt>
                <dd>{selected.signOff ?? "Not recorded"}</dd>
              </div>
              <div>
                <dt>Decision date</dt>
                <dd>{selected.signOffDate ?? "Not recorded"}</dd>
              </div>
            </dl>
          </section>
          <section>
            <small>Treatment measures</small>
            <div className="tp-measures">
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
            <small>Controls and capabilities</small>
            <div className="tp-links">
              {selected.controls.map((c) => (
                <a href="/control-implementation.html" key={c}>
                  <Link2 size={11} />
                  {c}
                </a>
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
            <small>Enterprise Risk Management</small>
            <div className="tp-enterprise-link">
              <Link2 size={12} />
              <div>
                <strong>Linked to {selected.enterprise}</strong>
                <span>
                  Status and treatment are synchronized; this is not a duplicate
                  record.
                </span>
              </div>
              <a href="/risk-management">Open</a>
            </div>
          </section>
        </div>
        <div className="context-footer">
          <button className="secondary-action">
            <MessageSquare size={12} />
            Ask PRVIS
          </button>
          <a className="primary-action" href="/risk-management">
            Open in Risk Management <ArrowRight size={11} />
          </a>
        </div>
      </aside>
      <Dialog
        open={Boolean(editingId)}
        onOpenChange={(open) => {
          if (!open) {
            setEditingId(null);
            setDraft(null);
          }
        }}
      >
        <DialogContent className="question-dialog record-editor">
          <DialogHeader>
            <DialogTitle>
              {editingId === "new"
                ? "Add third-party risk"
                : "Edit third-party risk"}
            </DialogTitle>
            <DialogDescription>
              Use the organisation&apos;s approved risk methodology. The
              assessment is the source; treatment and approval follow the same
              risk workflow as every other risk.
            </DialogDescription>
          </DialogHeader>
          {draft && (
            <div className="record-editor-grid">
              <label className="editor-wide">
                Risk title
                <input
                  value={draft.title}
                  onChange={(e) =>
                    setDraft({ ...draft, title: e.target.value })
                  }
                />
              </label>
              <label>
                Vendor
                <input
                  value={draft.vendor}
                  onChange={(e) =>
                    setDraft({ ...draft, vendor: e.target.value })
                  }
                />
              </label>
              <label>
                Source assessment
                <input
                  value={draft.assessment}
                  onChange={(e) =>
                    setDraft({ ...draft, assessment: e.target.value })
                  }
                />
              </label>
              <label>
                Risk methodology
                <select
                  value={draft.method}
                  onChange={(e) =>
                    setDraft({ ...draft, method: e.target.value })
                  }
                >
                  <option>RM-001 v3</option>
                  <option>Privacy RM-002</option>
                </select>
              </label>
              <label>
                Owner
                <input
                  value={draft.owner}
                  onChange={(e) =>
                    setDraft({ ...draft, owner: e.target.value })
                  }
                />
              </label>
              <label>
                Inherent risk
                <input
                  value={draft.inherent}
                  onChange={(e) =>
                    setDraft({ ...draft, inherent: e.target.value })
                  }
                />
              </label>
              <label>
                Residual risk
                <input
                  value={draft.residual}
                  onChange={(e) =>
                    setDraft({ ...draft, residual: e.target.value })
                  }
                />
              </label>
              <label>
                Treatment needed
                <input
                  value={draft.treatment}
                  onChange={(e) =>
                    setDraft({ ...draft, treatment: e.target.value })
                  }
                  placeholder="Reduce; share; accept; avoid"
                />
                <small>
                  Add one or more approved treatment choices. Measures are
                  recorded below.
                </small>
              </label>
              <label>
                Status
                <select
                  value={draft.status}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      status: e.target.value as TPRisk["status"],
                    })
                  }
                >
                  <option>Treatment required</option>
                  <option>Vendor action pending</option>
                  <option>Acceptance required</option>
                  <option>Monitoring</option>
                  <option>Closed</option>
                </select>
              </label>
              <label>
                Review date
                <input
                  value={draft.review}
                  onChange={(e) =>
                    setDraft({ ...draft, review: e.target.value })
                  }
                />
              </label>
              <label className="editor-wide">
                Risk statement
                <textarea
                  value={draft.statement}
                  onChange={(e) =>
                    setDraft({ ...draft, statement: e.target.value })
                  }
                />
              </label>
              <label className="editor-wide">
                Treatment rationale
                <textarea
                  value={draft.treatmentJustification ?? ""}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      treatmentJustification: e.target.value,
                    })
                  }
                  placeholder="Why this treatment is appropriate, what it changes and what remains"
                />
              </label>
              <label className="editor-wide">
                Treatment measures
                <textarea
                  value={draft.measures.join("\n")}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      measures: e.target.value
                        .split("\n")
                        .map((item) => item.trim())
                        .filter(Boolean),
                    })
                  }
                  placeholder="One owned measure per line"
                />
              </label>
              <label>
                Sign-off or designated approver
                <input
                  value={draft.signOff ?? ""}
                  onChange={(e) =>
                    setDraft({ ...draft, signOff: e.target.value })
                  }
                  placeholder="Name or pending authority"
                />
              </label>
              <label>
                Sign-off date
                <input
                  value={draft.signOffDate ?? ""}
                  onChange={(e) =>
                    setDraft({ ...draft, signOffDate: e.target.value })
                  }
                  placeholder="Required before acceptance or closure"
                />
              </label>
            </div>
          )}
          <DialogFooter>
            <button
              className="dialog-secondary"
              onClick={() => {
                setEditingId(null);
                setDraft(null);
              }}
            >
              Cancel
            </button>
            <button
              className="dialog-primary"
              disabled={
                !draft?.title.trim() ||
                !draft?.owner.trim() ||
                !draft?.treatment.trim() ||
                !draft?.treatmentJustification?.trim() ||
                ((draft?.status === "Acceptance required" ||
                  draft?.status === "Closed") &&
                  (!draft?.signOff?.trim() || !draft?.signOffDate?.trim()))
              }
              onClick={() => {
                if (!draft) return;
                setRiskRows((rows) =>
                  editingId === "new"
                    ? [draft, ...rows]
                    : rows.map((row) => (row.id === editingId ? draft : row)),
                );
                setSelectedId(draft.id);
                setEditingId(null);
                setDraft(null);
              }}
            >
              Save risk
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function ClipboardLink() {
  return <Link2 size={11} />;
}
