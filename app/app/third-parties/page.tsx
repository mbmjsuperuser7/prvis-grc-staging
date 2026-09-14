"use client";

import "../check.html/shared.css";
import "./third-parties.css";
import { useMemo, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  FileCheck2,
  Link2,
  MessageSquare,
  Pencil,
  Plus,
  ShieldCheck,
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

type Relationship = {
  id: string;
  direction: "Vendor" | "Customer";
  organisation: string;
  service: string;
  criticality: "Critical" | "High" | "Moderate";
  owner: string;
  businessOwner: string;
  category: string;
  vendorStatus: "Active" | "Procurement" | "Archived";
  monitoring: "On" | "Off";
  assessmentStatus: string;
  assessment: string;
  progress: string;
  assessmentCount: number;
  latestAssessment: string;
  assessmentDate: string;
  evidenceFiles: string[];
  evidenceMeta: string;
  inherent: string;
  residual: string;
  rating: "Severe" | "High" | "Moderate" | "Low";
  status: string;
  due: string;
  nextAction: string;
  providerContext: string;
  basis: string[];
  missing: string[];
};
const relationships: Relationship[] = [
  {
    id: "REL-001",
    direction: "Vendor",
    organisation: "Amazon Web Services",
    service: "Production hosting and managed databases",
    criticality: "Critical",
    owner: "Lena Hoffmann",
    businessOwner: "Maria Chen",
    category: "Cloud provider",
    vendorStatus: "Active",
    monitoring: "On",
    assessmentStatus: "Complete",
    assessment: "Assurance-document and shared-control review",
    progress: "Complete",
    assessmentCount: 2,
    latestAssessment: "Shared-control review",
    assessmentDate: "15 Aug 2026",
    evidenceFiles: [
      "AWS SOC 2 Type II 2025.pdf",
      "AWS ISO 27001 certificate.pdf",
      "Shared responsibility matrix.xlsx",
    ],
    evidenceMeta: "3 files · v2 · updated 5 Sep",
    inherent: "20 / 25 · Severe",
    residual: "8 / 25 · Moderate",
    rating: "Moderate",
    status: "Active",
    due: "15 Dec 2026",
    nextAction: "Customer recovery test",
    providerContext:
      "Established hyperscale provider. Reputation informs assessment depth and confidence; it does not reduce workload impact by itself.",
    basis: [
      "SOC 2 Type II reviewed",
      "ISO 27001 scope matched",
      "Shared-responsibility controls mapped",
    ],
    missing: ["One customer-side recovery test due"],
  },
  {
    id: "REL-002",
    direction: "Vendor",
    organisation: "Microsoft Azure",
    service: "Identity integration and disaster recovery",
    criticality: "Critical",
    owner: "Jonas Keller",
    businessOwner: "Maria Chen",
    category: "Cloud provider",
    vendorStatus: "Active",
    monitoring: "On",
    assessmentStatus: "Complete",
    assessment: "Assurance-document and configuration review",
    progress: "Complete",
    assessmentCount: 3,
    latestAssessment: "Configuration review",
    assessmentDate: "4 Feb 2026",
    evidenceFiles: [
      "Azure SOC reports 2026.zip",
      "ISO certificates register.xlsx",
      "Customer recovery test.pdf",
    ],
    evidenceMeta: "3 files · v3 · updated 4 Feb",
    inherent: "20 / 25 · Severe",
    residual: "7 / 25 · Moderate",
    rating: "Moderate",
    status: "Active",
    due: "4 Feb 2027",
    nextAction: "Annual reassessment",
    providerContext:
      "Provider capability is well established. Acme configuration, identities, recovery design and shared responsibilities remain within scope.",
    basis: [
      "SOC reports reviewed",
      "ISO certificates verified",
      "Customer controls tested",
    ],
    missing: [],
  },
  {
    id: "REL-003",
    direction: "Vendor",
    organisation: "CloudDesk",
    service: "Customer support platform",
    criticality: "High",
    owner: "Daniel Weber",
    businessOwner: "Aisha Khan",
    category: "Customer support",
    vendorStatus: "Procurement",
    monitoring: "Off",
    assessmentStatus: "Vendor response due",
    assessment: "Questionnaire and evidence review",
    progress: "31 / 42",
    assessmentCount: 1,
    latestAssessment: "Onboarding assessment",
    assessmentDate: "2 Sep 2026",
    evidenceFiles: [
      "CloudDesk ISO certificate.pdf",
      "Data processing agreement.pdf",
    ],
    evidenceMeta: "2 of 6 files · v1 · updated today",
    inherent: "15 / 25 · High",
    residual: "11 / 25 · High",
    rating: "High",
    status: "Assessment in progress",
    due: "12 Sep 2026",
    nextAction: "Vendor response deadline",
    providerContext:
      "Limited operating history and incomplete independent assurance require a full questionnaire and evidence review.",
    basis: ["DPA received", "Vendor users registered"],
    missing: [
      "SOC 2 report",
      "Recovery-test evidence",
      "11 questionnaire answers",
    ],
  },
  {
    id: "REL-004",
    direction: "Vendor",
    organisation: "Vercel",
    service: "Public web application delivery",
    criticality: "High",
    owner: "Aisha Khan",
    businessOwner: "Maria Chen",
    category: "Cloud platform",
    vendorStatus: "Active",
    monitoring: "On",
    assessmentStatus: "Evidence required",
    assessment: "Assurance-document and service review",
    progress: "7 / 8",
    assessmentCount: 2,
    latestAssessment: "Annual service review",
    assessmentDate: "20 Aug 2026",
    evidenceFiles: ["Vercel SOC 2 Type II.pdf", "Production data-flow.png"],
    evidenceMeta: "2 of 3 files · v2 · updated 20 Aug",
    inherent: "15 / 25 · High",
    residual: "6 / 25 · Moderate",
    rating: "Moderate",
    status: "Evidence follow-up",
    due: "20 Sep 2026",
    nextAction: "Missing evidence deadline",
    providerContext:
      "Public documentation and assurance establish a baseline; Acme deployment configuration and data flows determine the remaining exposure.",
    basis: ["SOC 2 Type II reviewed", "Data flow confirmed"],
    missing: ["Subprocessor change notice"],
  },
  {
    id: "REL-101",
    direction: "Customer",
    organisation: "Northstar Bio",
    service: "Acme analytics service",
    criticality: "High",
    owner: "Nora Ellis",
    businessOwner: "Maria Chen",
    category: "Customer",
    vendorStatus: "Active",
    monitoring: "Off",
    assessmentStatus: "Response in progress",
    assessment: "Customer security questionnaire",
    progress: "68 / 74",
    assessmentCount: 1,
    latestAssessment: "Customer questionnaire",
    assessmentDate: "1 Sep 2026",
    evidenceFiles: ["Security overview.pdf", "ISO 27001 certificate.pdf"],
    evidenceMeta: "2 files approved · updated 6 Sep",
    inherent: "15 / 25 · High",
    residual: "Not assessed",
    rating: "High",
    status: "Response in progress",
    due: "18 Sep 2026",
    nextAction: "Response deadline",
    providerContext:
      "Northstar Bio is assessing Acme. Only evidence specifically approved for this customer is visible in the exchange.",
    basis: [
      "Responder assigned",
      "Approver assigned",
      "Security profile reused",
    ],
    missing: ["Six answers", "Two evidence approvals"],
  },
  {
    id: "REL-102",
    direction: "Customer",
    organisation: "Luma Retail",
    service: "Acme SaaS platform",
    criticality: "Moderate",
    owner: "Nora Ellis",
    businessOwner: "Maria Chen",
    category: "Customer",
    vendorStatus: "Active",
    monitoring: "Off",
    assessmentStatus: "Approval required",
    assessment: "Customer security questionnaire",
    progress: "51 / 51",
    assessmentCount: 2,
    latestAssessment: "Annual customer review",
    assessmentDate: "28 Aug 2026",
    evidenceFiles: ["Security profile v4.pdf", "Pen-test summary 2026.pdf"],
    evidenceMeta: "6 files approved · package v4",
    inherent: "10 / 25 · Moderate",
    residual: "Not assessed",
    rating: "Moderate",
    status: "Awaiting vendor approval",
    due: "10 Sep 2026",
    nextAction: "Approver deadline",
    providerContext:
      "Acme is the supplier in this relationship. Luma Retail cannot see other customers' requests or evidence exchanges.",
    basis: ["Questionnaire complete", "Evidence package prepared"],
    missing: ["Vendor approver sign-off"],
  },
];
const segments: ListSegment<Relationship>[] = [
  {
    key: "all_active",
    label: "All active",
    match: (r) => !r.status.includes("Archived"),
  },
  {
    key: "attention",
    label: "Needs attention",
    match: (r) =>
      r.status.includes("progress") ||
      r.status.includes("follow-up") ||
      r.status.includes("Awaiting"),
  },
  { key: "in_use", label: "In use", match: (r) => r.status === "Active" },
  { key: "all", label: "All", match: () => true },
];
const facets: ListFacet<Relationship>[] = [
  {
    key: "rating",
    label: "Residual risk",
    pinned: true,
    values: (r) => [r.rating],
  },
  {
    key: "criticality",
    label: "Service criticality",
    pinned: true,
    values: (r) => [r.criticality],
  },
  {
    key: "status",
    label: "Relationship status",
    pinned: true,
    values: (r) => [r.status],
  },
  { key: "owner", label: "Owner", values: (r) => [r.owner] },
  {
    key: "assessment",
    label: "Assessment method",
    values: (r) => [r.assessment],
  },
];
const relationshipColumns = (
  onEdit: (row: Relationship) => void,
): ListColumn<Relationship>[] => [
  {
    key: "organisation",
    label: "Third party",
    preset: "compact",
    className: "minmax(165px,1.2fr)",
    sortValue: (r) => r.organisation,
    render: (r) => (
      <span className="tp-name">
        <strong>{r.organisation}</strong>
        <small>{r.service}</small>
      </span>
    ),
  },
  {
    key: "criticality",
    label: "Service criticality",
    preset: "compact",
    className: "92px",
    sortValue: (r) => r.criticality,
    render: (r) => (
      <span className={`tp-tier ${r.criticality.toLowerCase()}`}>
        <i />
        {r.criticality}
      </span>
    ),
  },
  {
    key: "assessment",
    label: "Assessment method",
    preset: "comfortable",
    className: "minmax(126px,1fr)",
    render: (r) => (
      <span className="tp-progress">
        <strong>{r.assessment}</strong>
        <small>{r.progress}</small>
      </span>
    ),
  },
  {
    key: "inherent",
    label: "Inherent",
    preset: "detailed",
    className: "102px",
    render: (r) => <span className="tp-owner">{r.inherent}</span>,
  },
  {
    key: "residual",
    label: "Residual risk",
    preset: "compact",
    className: "104px",
    render: (r) => (
      <span className={`tp-risk-value ${r.rating.toLowerCase()}`}>
        {r.residual}
      </span>
    ),
  },
  {
    key: "owner",
    label: "Owner",
    preset: "detailed",
    className: "98px",
    render: (r) => <span className="tp-owner">{r.owner}</span>,
  },
  {
    key: "due",
    label: "Next action date",
    preset: "comfortable",
    className: "112px",
    render: (r) => (
      <span className="tp-progress">
        <strong>{r.due}</strong>
        <small>{r.nextAction}</small>
      </span>
    ),
  },
  {
    key: "status",
    label: "Relationship status",
    preset: "compact",
    className: "122px",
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
    key: "assessments",
    label: "Assessments",
    preset: "compact",
    className: "155px",
    render: (r) => (
      <span
        className="record-preview assessment-preview"
        onClick={(event) => event.stopPropagation()}
      >
        <a
          href={
            r.direction === "Vendor"
              ? "/third-parties/assessments"
              : "/third-parties/portal"
          }
        >
          <strong>
            {r.assessmentCount} assessment{r.assessmentCount === 1 ? "" : "s"}
          </strong>
          <small>
            {r.latestAssessment} · {r.assessmentDate}
          </small>
        </a>
        <a
          className="record-add"
          href={
            r.direction === "Vendor"
              ? "/third-parties/assessments/new"
              : "/third-parties/portal"
          }
          aria-label={`Add assessment for ${r.organisation}`}
        >
          <Plus size={12} />
        </a>
      </span>
    ),
  },
  {
    key: "evidence",
    label: "Evidence",
    preset: "compact",
    className: "190px",
    render: (r) => (
      <span
        className="record-preview evidence-preview-link"
        onClick={(event) => event.stopPropagation()}
      >
        <FileCheck2 size={12} />
        <a
          href={
            r.direction === "Vendor"
              ? "/third-parties/assessments/tpa-026?tab=evidence"
              : "/third-parties/questionnaires/q-026"
          }
        >
          <strong>{r.evidenceFiles.slice(0, 2).join(" · ")}</strong>
          <small>{r.evidenceMeta}</small>
        </a>
        <a
          className="record-add"
          href={
            r.direction === "Vendor"
              ? "/third-parties/assessments/tpa-026?tab=evidence"
              : "/third-parties/questionnaires/q-026"
          }
          aria-label={`Add evidence for ${r.organisation}`}
        >
          <Plus size={12} />
        </a>
      </span>
    ),
  },
  {
    key: "edit",
    label: "",
    preset: "compact",
    className: "38px",
    render: (r) => (
      <button
        type="button"
        className="row-edit"
        title="Edit relationship"
        aria-label={`Edit ${r.organisation}`}
        onClick={(event) => {
          event.stopPropagation();
          onEdit(r);
        }}
      >
        <Pencil size={12} />
      </button>
    ),
  },
];

const vendorSegments: ListSegment<Relationship>[] = [
  { key: "active", label: "Active", match: (r) => r.vendorStatus === "Active" },
  {
    key: "procurement",
    label: "Procurement",
    match: (r) => r.vendorStatus === "Procurement",
  },
  {
    key: "archived",
    label: "Archived",
    match: (r) => r.vendorStatus === "Archived",
  },
  { key: "all", label: "All", match: () => true },
];

const vendorFacets: ListFacet<Relationship>[] = [
  {
    key: "vendor_status",
    label: "Vendor status",
    pinned: true,
    values: (r) => [r.vendorStatus],
  },
  {
    key: "assessment_status",
    label: "Assessment status",
    pinned: true,
    values: (r) => [r.assessmentStatus],
  },
  {
    key: "inherent",
    label: "Inherent risk",
    pinned: true,
    values: (r) => [r.inherent.split(" · ").at(-1) ?? r.inherent],
  },
  { key: "residual", label: "Residual risk", values: (r) => [r.rating] },
  { key: "category", label: "Category", values: (r) => [r.category] },
  { key: "monitoring", label: "Monitoring", values: (r) => [r.monitoring] },
  { key: "security_owner", label: "Security owner", values: (r) => [r.owner] },
  {
    key: "business_owner",
    label: "Business owner",
    values: (r) => [r.businessOwner],
  },
];

function EditableCell({
  value,
  onCommit,
  options,
  className = "",
}: {
  value: string;
  onCommit: (value: string) => void;
  options?: string[];
  className?: string;
}) {
  const [editing, setEditing] = useState(false);
  const [draftValue, setDraftValue] = useState(value);
  const commit = () => {
    if (draftValue.trim() && draftValue !== value) onCommit(draftValue.trim());
    setEditing(false);
  };
  if (editing)
    return (
      <span
        className={`field-editor ${className}`}
        onClick={(event) => event.stopPropagation()}
      >
        {options ? (
          <select
            autoFocus
            value={draftValue}
            onChange={(event) => {
              setDraftValue(event.target.value);
              onCommit(event.target.value);
              setEditing(false);
            }}
            onBlur={() => setEditing(false)}
          >
            {options.map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
        ) : (
          <input
            autoFocus
            value={draftValue}
            onChange={(event) => setDraftValue(event.target.value)}
            onBlur={commit}
            onKeyDown={(event) => {
              if (event.key === "Enter") commit();
              if (event.key === "Escape") {
                setDraftValue(value);
                setEditing(false);
              }
            }}
          />
        )}
      </span>
    );
  return (
    <span
      className={`editable-field ${className}`}
      onClick={(event) => event.stopPropagation()}
    >
      <span>{value}</span>
      <button
        type="button"
        aria-label={`Edit ${value}`}
        title="Edit field"
        onClick={() => {
          setDraftValue(value);
          setEditing(true);
        }}
      >
        <Pencil size={11} />
      </button>
    </span>
  );
}

const vendorColumns = (
  onChange: (id: string, patch: Partial<Relationship>) => void,
): ListColumn<Relationship>[] => [
  {
    key: "organisation",
    label: "Third party",
    preset: "compact",
    className: "minmax(170px,1.2fr)",
    sortValue: (r) => r.organisation,
    render: (r) => (
      <span className="editable-stack">
        <EditableCell
          value={r.organisation}
          onCommit={(value) => onChange(r.id, { organisation: value })}
          className="vendor-name-field"
        />
        <EditableCell
          value={r.service}
          onCommit={(value) => onChange(r.id, { service: value })}
          className="vendor-service-field"
        />
      </span>
    ),
  },
  {
    key: "vendor_status",
    label: "Vendor status",
    preset: "compact",
    className: "82px",
    sortValue: (r) => r.vendorStatus,
    render: (r) => (
      <EditableCell
        value={r.vendorStatus}
        options={["Active", "Procurement", "Archived"]}
        onCommit={(value) =>
          onChange(r.id, {
            vendorStatus: value as Relationship["vendorStatus"],
          })
        }
        className={`tp-status ${r.vendorStatus.toLowerCase()}`}
      />
    ),
  },
  {
    key: "monitoring",
    label: "Monitoring",
    preset: "detailed",
    className: "78px",
    render: (r) => (
      <EditableCell
        value={r.monitoring}
        options={["On", "Off"]}
        onCommit={(value) =>
          onChange(r.id, { monitoring: value as Relationship["monitoring"] })
        }
        className={`monitoring-value ${r.monitoring.toLowerCase()}`}
      />
    ),
  },
  {
    key: "criticality",
    label: "Service criticality",
    preset: "comfortable",
    className: "92px",
    sortValue: (r) => r.criticality,
    render: (r) => (
      <EditableCell
        value={r.criticality}
        options={["Critical", "High", "Moderate"]}
        onCommit={(value) =>
          onChange(r.id, { criticality: value as Relationship["criticality"] })
        }
        className={`tp-tier ${r.criticality.toLowerCase()}`}
      />
    ),
  },
  {
    key: "inherent",
    label: "Inherent risk",
    preset: "compact",
    className: "88px",
    sortValue: (r) => r.inherent,
    render: (r) => (
      <a
        className="governed-value"
        href="/third-parties/risks"
        onClick={(event) => event.stopPropagation()}
        title="Calculated through the approved risk methodology"
      >
        {r.inherent}
      </a>
    ),
  },
  {
    key: "residual",
    label: "Residual risk",
    preset: "compact",
    className: "88px",
    sortValue: (r) => r.residual,
    render: (r) => (
      <a
        className={`governed-value ${r.rating.toLowerCase()}`}
        href="/third-parties/risks"
        onClick={(event) => event.stopPropagation()}
        title="Open the governed risk record"
      >
        {r.residual}
      </a>
    ),
  },
  {
    key: "category",
    label: "Category",
    preset: "detailed",
    className: "100px",
    sortValue: (r) => r.category,
    render: (r) => (
      <EditableCell
        value={r.category}
        onCommit={(value) => onChange(r.id, { category: value })}
      />
    ),
  },
  {
    key: "assessment_status",
    label: "Assessment status",
    preset: "compact",
    className: "110px",
    sortValue: (r) => r.assessmentStatus,
    render: (r) => (
      <a
        className="assessment-state"
        href={
          r.id === "REL-003"
            ? "/third-parties/assessments/tpa-026"
            : "/third-parties/assessments"
        }
        onClick={(event) => event.stopPropagation()}
      >
        {r.assessmentStatus}
      </a>
    ),
  },
  {
    key: "assessments",
    label: "Assessments",
    preset: "compact",
    className: "125px",
    render: (r) => (
      <span
        className="record-preview assessment-preview"
        onClick={(event) => event.stopPropagation()}
      >
        <a href="/third-parties/assessments">
          <strong>
            {r.assessmentCount} assessment{r.assessmentCount === 1 ? "" : "s"}
          </strong>
          <small>
            {r.latestAssessment} · {r.assessmentDate}
          </small>
        </a>
        <a
          className="record-add"
          href="/third-parties/assessments/new"
          aria-label={`Add assessment for ${r.organisation}`}
        >
          <Plus size={12} />
        </a>
      </span>
    ),
  },
  {
    key: "evidence",
    label: "Evidence",
    preset: "compact",
    className: "150px",
    render: (r) => (
      <span
        className="record-preview evidence-preview-link"
        onClick={(event) => event.stopPropagation()}
      >
        <FileCheck2 size={12} />
        <a href="/third-parties/assessments/tpa-026?tab=evidence">
          <strong>{r.evidenceFiles.slice(0, 2).join(" · ")}</strong>
          <small>{r.evidenceMeta}</small>
        </a>
        <a
          className="record-add"
          href="/third-parties/assessments/tpa-026?tab=evidence"
          aria-label={`Add evidence for ${r.organisation}`}
        >
          <Plus size={12} />
        </a>
      </span>
    ),
  },
  {
    key: "security_owner",
    label: "Security owner",
    preset: "detailed",
    className: "112px",
    sortValue: (r) => r.owner,
    render: (r) => (
      <EditableCell
        value={r.owner}
        onCommit={(value) => onChange(r.id, { owner: value })}
      />
    ),
  },
  {
    key: "business_owner",
    label: "Business owner",
    preset: "detailed",
    className: "112px",
    sortValue: (r) => r.businessOwner,
    render: (r) => (
      <EditableCell
        value={r.businessOwner}
        onCommit={(value) => onChange(r.id, { businessOwner: value })}
      />
    ),
  },
];

export default function ThirdPartiesPage() {
  const [direction, setDirection] = useState<"Vendor" | "Customer">("Vendor");
  const [records, setRecords] = useState(relationships);
  const rows = useMemo(
    () => records.filter((item) => item.direction === direction),
    [direction, records],
  );
  const [selectedId, setSelectedId] = useState("REL-001");
  const updateRecord = (id: string, patch: Partial<Relationship>) =>
    setRecords((current) =>
      current.map((record) =>
        record.id === id ? { ...record, ...patch } : record,
      ),
    );
  const columns = useMemo(() => vendorColumns(updateRecord), []);
  const selected = rows.find((item) => item.id === selectedId) ?? rows[0];
  const switchDirection = (value: "Vendor" | "Customer") => {
    setDirection(value);
    setSelectedId(value === "Vendor" ? "REL-001" : "REL-101");
  };
  return (
    <div className="prvis-app tp-app">
      <ThirdPartySidebar />
      <main className="programme-main">
        <header className="workspace-topbar" />
        <div className="programme-content tp-content">
          <section className="tp-title">
            <div>
              <h1>Third parties</h1>
              <p>
                One organisation record, viewed according to whether Acme is the
                customer or the supplier.
              </p>
            </div>
          </section>
          <ThirdPartyNav active="relationships" />
          <div
            className="relationship-direction"
            role="tablist"
            aria-label="Relationship direction"
          >
            <button
              className={direction === "Vendor" ? "active" : ""}
              onClick={() => switchDirection("Vendor")}
            >
              Our vendors <span>4</span>
            </button>
            <button
              className={direction === "Customer" ? "active" : ""}
              onClick={() => switchDirection("Customer")}
            >
              Our customers <span>2</span>
            </button>
            <p>
              {direction === "Vendor"
                ? "Organisations providing services to Acme"
                : "Organisations assessing Acme as their supplier"}
            </p>
          </div>
          {direction === "Customer" && (
            <section className="customer-exchange-summary">
              <div>
                <small>Open customer requests</small>
                <strong>2</strong>
              </div>
              <div>
                <small>Answers remaining</small>
                <strong>6</strong>
              </div>
              <div>
                <small>Evidence awaiting approval</small>
                <strong>2</strong>
              </div>
              <div>
                <small>Next deadline</small>
                <strong>10 Sep</strong>
              </div>
            </section>
          )}
          <section className="tp-register relationship-register">
            <header>
              <div>
                <h2>
                  {direction === "Vendor"
                    ? "Vendor relationships"
                    : "Customer relationships"}
                </h2>
                <p>
                  {direction === "Vendor"
                    ? "Service criticality, risk ratings and operational status are kept as separate fields."
                    : "Customer requests remain isolated from one another, including answers and evidence."}
                </p>
              </div>
              <a
                className="compact-add"
                href={
                  direction === "Vendor"
                    ? "/third-parties/vendors/new"
                    : "/third-parties/portal"
                }
              >
                <Plus size={11} />
                {direction === "Vendor" ? "Add vendor" : "Open requests"}
              </a>
            </header>
            <EntityListView
              key={direction}
              rows={rows}
              segments={vendorSegments}
              facets={vendorFacets}
              columns={columns}
              selectedId={selected.id}
              onSelect={(r) => setSelectedId(r.id)}
              searchText={(r) =>
                [
                  r.organisation,
                  r.service,
                  r.owner,
                  r.status,
                  r.assessment,
                ].join(" ")
              }
              defaultSegment="active"
              noun="relationships"
              searchPlaceholder={`Search ${direction === "Vendor" ? "vendors" : "customers"}`}
            />
          </section>
        </div>
      </main>
      <aside className="context-pane tp-context relationship-context">
        <div className="context-utility-bar" />
        <div className="context-top">
          <p>{direction.toUpperCase()} RELATIONSHIP</p>
          <span
            className={`status-pill ${selected.status.toLowerCase().replaceAll(" ", "-")}`}
          >
            {selected.status}
          </span>
          <h2>{selected.organisation}</h2>
          <span>
            {selected.id} · {selected.service}
          </span>
        </div>
        <div className="context-body">
          <section>
            <small>Relationship</small>
            <p>
              {direction === "Vendor"
                ? `${selected.organisation} supplies Acme Cloud`
                : `Acme Cloud supplies ${selected.organisation}`}
            </p>
            <span>
              {selected.vendorStatus} · {selected.category} · Monitoring{" "}
              {selected.monitoring.toLowerCase()}
            </span>
          </section>
          <section>
            <small>Service criticality and risk</small>
            <div className="relationship-score">
              <div>
                <span>Service criticality</span>
                <strong>{selected.criticality}</strong>
              </div>
              <div>
                <span>Inherent risk</span>
                <strong>{selected.inherent}</strong>
              </div>
              <div>
                <span>Residual risk</span>
                <strong>{selected.residual}</strong>
              </div>
            </div>
          </section>
          <section>
            <small>Accountability</small>
            <div className="relationship-score owner-pair">
              <div>
                <span>Security owner</span>
                <strong>{selected.owner}</strong>
              </div>
              <div>
                <span>Business owner</span>
                <strong>{selected.businessOwner}</strong>
              </div>
            </div>
          </section>
          <section>
            <small>Provider context</small>
            <p>{selected.providerContext}</p>
          </section>
          <section>
            <small>Assessments</small>
            <div className="pane-record-previews">
              <span className="record-preview assessment-preview">
                <a
                  href={
                    direction === "Vendor"
                      ? "/third-parties/assessments"
                      : "/third-parties/portal"
                  }
                >
                  <strong>
                    {selected.assessmentCount} assessment
                    {selected.assessmentCount === 1 ? "" : "s"}
                  </strong>
                  <small>
                    Latest · {selected.latestAssessment} ·{" "}
                    {selected.assessmentDate}
                  </small>
                </a>
                <a
                  className="record-add"
                  href={
                    direction === "Vendor"
                      ? "/third-parties/assessments/new"
                      : "/third-parties/portal"
                  }
                  aria-label={`Add assessment for ${selected.organisation}`}
                >
                  <Plus size={12} />
                </a>
              </span>
            </div>
          </section>
          <section>
            <small>Evidence</small>
            <div className="pane-record-previews">
              <span className="record-preview evidence-preview-link">
                <FileCheck2 size={12} />
                <a
                  href={
                    direction === "Vendor"
                      ? "/third-parties/assessments/tpa-026?tab=evidence"
                      : "/third-parties/questionnaires/q-026"
                  }
                >
                  <strong>
                    {selected.evidenceFiles.slice(0, 2).join(" · ")}
                  </strong>
                  <small>{selected.evidenceMeta}</small>
                </a>
                <a
                  className="record-add"
                  href={
                    direction === "Vendor"
                      ? "/third-parties/assessments/tpa-026?tab=evidence"
                      : "/third-parties/questionnaires/q-026"
                  }
                  aria-label={`Add evidence for ${selected.organisation}`}
                >
                  <Plus size={12} />
                </a>
              </span>
            </div>
          </section>
          <section>
            <small>Assessment basis</small>
            <div className="required-fields">
              {selected.basis.map((item) => (
                <div key={item}>
                  <span className="available">
                    <CheckCircle2 size={12} />
                  </span>
                  <p>
                    <strong>{item}</strong>
                    <small>Available and in scope</small>
                  </p>
                </div>
              ))}
              {selected.missing.map((item) => (
                <div key={item}>
                  <span className="missing">
                    <TriangleAlert size={12} />
                  </span>
                  <p>
                    <strong>{item}</strong>
                    <small>Required to complete the decision</small>
                  </p>
                </div>
              ))}
            </div>
          </section>
          <section>
            <small>Relationship controls</small>
            <div className="tp-links">
              <a href="/control-implementation.html">
                <ShieldCheck size={11} />
                CC-VRM-003 · Supplier assurance
              </a>
              <a href="/control-implementation.html">
                <Link2 size={11} />
                CC-DP-002 · Processor safeguards
              </a>
            </div>
          </section>
        </div>
        <div className="context-footer">
          <button className="secondary-action">
            <MessageSquare size={12} />
            Ask PRVIS
          </button>
          {selected.id === "REL-003" ? (
            <a
              className="primary-action"
              href="/third-parties/assessments/tpa-026"
            >
              Open assessment <ArrowRight size={11} />
            </a>
          ) : direction === "Vendor" ? (
            <a className="primary-action" href="/third-parties/assessments/new">
              Initiate assessment <ArrowRight size={11} />
            </a>
          ) : (
            <a className="primary-action" href="/third-parties/portal">
              Open request <ArrowRight size={11} />
            </a>
          )}
        </div>
      </aside>
    </div>
  );
}
