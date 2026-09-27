"use client";

import "./styles.css";
import { useMemo, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  CircleDot,
  Clock3,
  FileCode2,
  Filter,
  Layers3,
  Link2,
  ListChecks,
  LockKeyhole,
  Search,
  ShieldCheck,
} from "lucide-react";
import AdminAccountFooter from "@/components/admin-account-footer";
import WorkspaceSwitcher from "@/components/workspace-switcher";

type Status = "built" | "partial" | "planned" | "blocked";
type WorkItem = {
  id: string;
  order: number;
  group: string;
  name: string;
  status: Status;
  production: string;
  wireframes: string;
  dependsOn: string;
  next: string;
  reason: string;
  acceptance: string[];
};

const work: WorkItem[] = [
  {
    id: "F-01",
    order: 1,
    group: "Foundation",
    name: "Tenant, organisation and scope model",
    status: "partial",
    production: "Not selected",
    wireframes: "Registers defined in specification",
    dependsOn: "None",
    next: "Build organisation, entity, location, scope and relationship registers",
    reason:
      "Every programme, risk, control, vendor and audit record must belong to an explicit tenant and scope.",
    acceptance: [
      "Tenant isolation is enforced server-side",
      "Legal entities, business units, locations and scopes are versioned",
      "Every downstream record carries tenant and scope identifiers",
    ],
  },
  {
    id: "F-02",
    order: 2,
    group: "Foundation",
    name: "Grants and entitlement integration",
    status: "planned",
    production: "Not selected",
    wireframes: "Licensing behaviour agreed",
    dependsOn: "F-01",
    next: "Define grants.prvis.com contract and entitlement cache",
    reason:
      "PRVIS Admin assigns purchased frameworks and features. Customers must never browse unpurchased standards content.",
    acceptance: [
      "Entitlements come from Grants, not client-side flags",
      "Purchased frameworks expose their detailed controls",
      "Unpurchased frameworks expose aggregate overlap only",
      "Revocation preserves historical records but removes current access",
    ],
  },
  {
    id: "F-03",
    order: 3,
    group: "Foundation",
    name: "Identity, roles and relationship permissions",
    status: "partial",
    production: "Authenticated portal pattern demonstrated",
    wireframes: "Customer, consultant and vendor roles represented",
    dependsOn: "F-01",
    next: "Implement PRVIS IdP, tenant membership, SoD and explainable access denials",
    reason:
      "Customer users, PRVIS consultants, auditors and external vendor participants have different relationships and must not share one generic administrator role.",
    acceptance: [
      "Every data contributor has an authenticated account",
      "Corporate email is default; private email requires a recorded exception",
      "Auditors receive restricted engagement access",
      "Responder and approver separation is enforced server-side with a justified exception path",
    ],
  },
  {
    id: "F-04",
    order: 4,
    group: "Foundation",
    name: "Common Control Library and framework versions",
    status: "partial",
    production: "/control-library is now its own production page (no longer aliased to the wireframe): the Framework versions tab cross-checks each of the 13 families against the imported source catalogue (7 of 13 currently validated) and links back to /admin/ccf/catalog, mappings show a real reviewed/proposed state, and an explicit PRVIS-admin access-gate banner replaces silent access. Durable storage, real grants enforcement and a mapping-approval workflow are still pending.",
    wireframes: "Framework inventories and mapping views built",
    dependsOn: "F-02",
    next: "Import the remaining 6 framework families (HITRUST, IEC 62443, IT-Grundschutz, EU CRA, VDA ISA, ISO/IEC 27019) into the source catalogue so all 13 read as catalogue-validated, then enforce PRVIS admin/grants and version controls and reviewed mappings in durable storage",
    reason:
      "Stable common-control identities let one implementation satisfy mapped requirements across purchased frameworks while preserving unique controls.",
    acceptance: [
      "Common and framework-unique controls are both retained",
      "Mappings include framework, version, article or requirement, knowledge area and relationship",
      "Only unchanged mappings auto-carry work to a new version",
      "Changed mappings require revalidation",
      "Historical releases are immutable",
    ],
  },
  {
    id: "F-05",
    order: 5,
    group: "Foundation",
    name: "People, identities, assets, applications and data registers",
    status: "partial",
    production: "Not selected",
    wireframes: "Object model and reconciliation rules specified",
    dependsOn: "F-01, F-03",
    next: "Build authoritative registers and cross-source reconciliation pages",
    reason:
      "Control checks are only trustworthy when the expected people, accounts, endpoints, applications, data and vendors are known.",
    acceptance: [
      "Authoritative source and as-of date are recorded",
      "Expected and observed populations are reconciled",
      "Unknown, unmatched and excluded objects remain visible",
      "Zero returned objects cannot produce a passing control",
    ],
  },
  {
    id: "F-06",
    order: 6,
    group: "Foundation",
    name: "Connector, collection and population-reliability layer",
    status: "planned",
    production: "Not selected",
    wireframes: "Connector-health and evidence behaviour specified",
    dependsOn: "F-03, F-05",
    next: "Define connector SDK, health states, permissions and collection envelopes",
    reason:
      "PRVIS GRC and other PRVIS tools will ingest evidence and inventory from connected services; collection success is not the same as population completeness.",
    acceptance: [
      "Read/write permission is explicit",
      "Observation time, collection time and source are preserved",
      "Connector failures produce inconclusive—not passing—results",
      "Population coverage gates automated conclusions",
    ],
  },
  {
    id: "F-07",
    order: 7,
    group: "Foundation",
    name: "Task, procedure, check and evidence engine",
    status: "partial",
    production: "Automated-check detail page",
    wireframes:
      "Control implementation, task, finding and evidence flows built",
    dependsOn: "F-04, F-05, F-06",
    next: "Implement durable workflow state, uploads, approvals, sampling and evidence lineage",
    reason:
      "Controls state what must be achieved. Tasks explain the work; procedures and checks verify it; evidence proves the result.",
    acceptance: [
      "Tasks remain distinct from requirements and controls",
      "Every task has plain-language guidance and completion criteria",
      "Evidence is attached to the task or check that needs it",
      "Evidence versions, provenance, period, scope, validity and review are preserved",
    ],
  },
  {
    id: "M-01",
    order: 8,
    group: "Operational module",
    name: "Compliance programme and milestone management",
    status: "built",
    production: "/programme",
    wireframes: "/programme.html",
    dependsOn: "F-01, F-03, F-04, F-07",
    next: "Connect to durable records, calendars and downstream work",
    reason:
      "Multiple standards run as separate projects but roll up into one programme view with planned-versus-forecast delivery and holiday-aware milestones.",
    acceptance: [
      "One production reference page and its wireframe remain available",
      "Projects remain independently editable",
      "Combined roll-up feeds GRC Home",
      "Planned and current forecast remain visible",
      "Milestones support inline edit, insert, reorder, delete, dependency and major/minor type",
      "Customer and PRVIS team contact fields and holidays are retained",
    ],
  },
  {
    id: "M-02",
    order: 9,
    group: "Operational module",
    name: "Controls and checks workspace",
    status: "partial",
    production: "Production reference page not yet selected",
    wireframes:
      "/controls, /control-implementation.html, /task.html, /check.html, /finding.html",
    dependsOn: "F-04, F-07",
    next: "Choose one page for full production treatment, then retain connected wireframes",
    reason:
      "Customers need a compact control register with modern inline filters, column presets, row expansion and actionable guidance—not exposed data-model complexity.",
    acceptance: [
      "Compact, comfortable and detailed column presets",
      "Column chooser and per-field filters",
      "Framework, type, owner, status, due date, risk and tag filters",
      "Right panel shows statement, mappings, guidance, available data and missing data",
      "Customer sees only entitled frameworks",
    ],
  },
  {
    id: "M-03",
    order: 10,
    group: "Operational module",
    name: "Risk management",
    status: "partial",
    production: "Production reference page not yet selected",
    wireframes:
      "/risk-management and setup, methodology, register, assessment, treatment, acceptance, monitoring, review and report routes",
    dependsOn: "F-01, F-03, F-05, F-07",
    next: "Stabilise the recurring risk register and choose its production reference page",
    reason:
      "All sources can create temporary or permanent risks. Setup is occasional; identification, assessment, treatment, acceptance, monitoring and review are recurring.",
    acceptance: [
      "Setup and recurring work are separate",
      "Methodology supports established, combined and custom methods",
      "3-, 5-, 10- and 100-point scales and configurable qualitative bands",
      "System guidance can be overridden with justification",
      "Treatment requires measures, justification, approval and sign-off",
      "Residual risk above threshold requires identified acceptance authority",
    ],
  },
  {
    id: "M-04",
    order: 11,
    group: "Operational module",
    name: "Third-party relationships and assessments",
    status: "partial",
    production: "Production reference page not yet selected",
    wireframes:
      "/third-parties plus vendor, assessment, questionnaire, evidence, risk, monitoring, reassessment, agreement and portal routes",
    dependsOn: "F-01, F-03, F-05, F-07, M-03",
    next: "Select one production reference page and connect risk creation to the common risk engine",
    reason:
      "Vendors and customers are relationship directions, not separate identity types. Assessments, assurance documents and questionnaires feed the same risk methodology.",
    acceptance: [
      "Vendors and customers appear as separate relationship tabs",
      "Cloud providers are assessed from workload, information, integration and dependency impact—not reputation alone",
      "Assurance documents and questionnaires are assessment methods",
      "All vendor inputs use authenticated PRVIS accounts",
      "Questionnaire responder and approver logic is server-side",
      "Evidence previews show filenames, version, date and usefulness context",
      "Third-party risks use the central risk workflow",
    ],
  },
  {
    id: "M-05",
    order: 12,
    group: "Operational module",
    name: "Policies, governance and objectives",
    status: "planned",
    production: "Not selected",
    wireframes: "Functional behaviour specified",
    dependsOn: "F-01, F-03, F-04, F-07",
    next: "Build policy register, authoring, approval, publication, acknowledgement and review",
    reason:
      "Policies and governance records translate management intent into controlled, reviewable commitments linked to controls and risks.",
    acceptance: [
      "Placeholders block approval",
      "Requirements link to controls and tasks",
      "Approvals and effective versions are immutable",
      "Acknowledgement and training use the reconciled personnel population",
    ],
  },
  {
    id: "M-06",
    order: 13,
    group: "Operational module",
    name: "Issues, exceptions, incidents, findings and corrective action",
    status: "partial",
    production: "Finding and risk-decision examples",
    wireframes: "Finding workflow represented",
    dependsOn: "F-07, M-03",
    next: "Create shared deviation model and source-specific views",
    reason:
      "Different sources create related deviations, but an audit finding, operational incident, risk exception and failed check must retain their own meaning and authority.",
    acceptance: [
      "Original condition is never overwritten",
      "Correction, root cause, corrective action and retest remain separate",
      "Source classification and closure authority are preserved",
      "Related risks, controls, tasks and evidence remain traceable",
    ],
  },
  {
    id: "A-01",
    order: 14,
    group: "Assurance",
    name: "Internal audit and management review",
    status: "planned",
    production: "Not selected",
    wireframes: "Journey and evidence rules specified",
    dependsOn: "F-07, M-01, M-02, M-03, M-05, M-06",
    next: "Build audit programme, plan, execution, findings and management-review pages",
    reason:
      "Internal assurance must operate before certification readiness and must preserve independence, evidence and management decisions.",
    acceptance: [
      "Internal-audit independence is checked",
      "Scope, criteria, samples, evidence and conclusions are recorded",
      "Management review uses a structured agenda and records decisions, resources and actions",
      "Blank templates cannot complete either activity",
    ],
  },
  {
    id: "A-02",
    order: 15,
    group: "Assurance",
    name: "Consultant readiness and certification audit workspace",
    status: "planned",
    production: "Not selected",
    wireframes: "Role boundary and audit journey specified",
    dependsOn: "A-01",
    next: "Build readiness gates, frozen packages, requests, Stage 1, Stage 2 and finding closure",
    reason:
      "Consultants validate readiness; auditors independently assess; the certification body makes the certification decision.",
    acceptance: [
      "Auditor sees only in-scope, relevant, released records",
      "Customer and consultant private work stays hidden unless shared",
      "Evidence packages are frozen with manifests",
      "Auditor working papers remain protected",
      "Auditor findings can only be closed by the authorised audit party",
    ],
  },
  {
    id: "A-03",
    order: 16,
    group: "Assurance",
    name: "Certificate lifecycle and Trust Centre",
    status: "planned",
    production: "Not selected",
    wireframes: "End-to-end journey specified",
    dependsOn: "A-02",
    next: "Build certificate register, claim validation, controlled publication and expiry reactions",
    reason:
      "Certification claims must match exact scope, issuer and validity; expired or changed claims must not remain silently reusable.",
    acceptance: [
      "Certificate scope is compared with programme scope",
      "Publication has legal/security review",
      "Public, login, NDA, approval and named-recipient access modes",
      "Expiry or suspension invalidates Trust Centre claims and questionnaire answers",
    ],
  },
  {
    id: "X-01",
    order: 17,
    group: "Platform service",
    name: "Notifications, compliance calendar and recurring work",
    status: "planned",
    production: "Not selected",
    wireframes: "Programme calendar behaviour represented",
    dependsOn: "M-01, F-07",
    next: "Build recurrence rules, reminders, ICS/calendar feeds and escalation",
    reason:
      "Compliance continues after first certification. Reviews, evidence refreshes, exercises, audits and recertification require dependable recurrence.",
    acceptance: [
      "Occurrence history is preserved",
      "Email and calendar delivery are supported",
      "User time zone and holidays influence scheduling",
      "Changing a recurrence does not rewrite past occurrences",
    ],
  },
  {
    id: "X-02",
    order: 18,
    group: "Platform service",
    name: "Reporting, exports and audit-ready packages",
    status: "planned",
    production: "Not selected",
    wireframes: "Manifest and package model specified",
    dependsOn: "F-07, A-01, A-02",
    next: "Build versioned exports, manifests, redaction and amendment workflow",
    reason:
      "A report is a view of governed records; it must not become a detached source of truth.",
    acceptance: [
      "Reports identify scope, time and source versions",
      "Packages contain manifests and checksums",
      "Redacted derivatives retain lineage",
      "Corrections create amendments rather than replacing issued packages",
    ],
  },
  {
    id: "U-01",
    order: 19,
    group: "Aggregation — build last",
    name: "My Work",
    status: "partial",
    production: "/my-work",
    wireframes: "/my-work.html",
    dependsOn: "All task-producing modules",
    next: "Rebuild after lower-level task sources stabilise",
    reason:
      "My Work is a top-level aggregation of tasks, risks, milestones, assessments and approvals. It must not invent records that lower-level modules cannot supply.",
    acceptance: [
      "Every item links to its source record",
      "Back-links return to the correct programme or module",
      "Ownership, due state, priority and blocker are consistent with source data",
      "No duplicated task state",
    ],
  },
  {
    id: "U-02",
    order: 20,
    group: "Aggregation — build last",
    name: "Multi-standard GRC Home",
    status: "partial",
    production: "Production reference page not yet selected",
    wireframes: "Multi-standard home iterations built",
    dependsOn: "All foundational and operational modules",
    next: "Rebuild last from trusted module outputs",
    reason:
      "Home answers what is on track, what changed while the user was away and what needs attention across every entitled standard.",
    acceptance: [
      "Shows all assigned standards, never an ISO-only home",
      "Order is On track, Completed while away, Needs attention",
      "Includes recommended actions, programme microcharts, controls, evidence, risks, third parties and connector health",
      "Right pane opens from the clicked alert or finding and explains standard, knowledge area, statement, guidance, available data and missing data",
      "No customer-facing Add framework action",
    ],
  },
  {
    id: "U-03",
    order: 21,
    group: "Aggregation — build last",
    name: "Executive, consultant, PRVIS Admin and auditor overview pages",
    status: "planned",
    production: "This product-plan page is the first PRVIS Admin reference",
    wireframes: "Role principles specified",
    dependsOn: "Underlying modules and permissions",
    next: "Build role-specific summaries after source data and access boundaries stabilise",
    reason:
      "Each role needs a different aggregation level; combining customer, admin, consultant and auditor into one page creates unsafe and confusing access.",
    acceptance: [
      "PRVIS Admin manages tenants, entitlements and content",
      "Customer administrator manages only its permitted tenant functions",
      "Consultant sees assigned engagements",
      "Auditor sees released audit scope only",
      "Executives see decision-grade summaries without operational noise",
    ],
  },
];

const statusLabel: Record<Status, string> = {
  built: "Reference built",
  partial: "In progress",
  planned: "Pending",
  blocked: "Blocked",
};
const sections = [
  "Mission",
  "Rules",
  "Sequence",
  "Tracker",
  "Architecture",
  "Roles",
  "Packages",
  "Routes",
  "Definition of done",
  "Handover",
];

export default function ProductPlanPage() {
  const [selectedId, setSelectedId] = useState("M-01");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<"all" | Status>("all");
  const selected = work.find((item) => item.id === selectedId) ?? work[0];
  const filtered = useMemo(
    () =>
      work.filter(
        (item) =>
          (status === "all" || item.status === status) &&
          `${item.id} ${item.group} ${item.name} ${item.next}`
            .toLowerCase()
            .includes(query.toLowerCase()),
      ),
    [query, status],
  );
  const counts = {
    built: work.filter((x) => x.status === "built").length,
    partial: work.filter((x) => x.status === "partial").length,
    planned: work.filter((x) => x.status === "planned").length,
  };

  return (
    <div className="plan-app">
      <aside className="plan-sidebar">
        <a className="plan-brand" href="/">
          <span>
            <ShieldCheck size={19} />
          </span>
          <strong>PRVIS</strong>
        </a>
        <WorkspaceSwitcher name="PRVIS Administration" label="Internal administrative workspace" mode="internal-administrative" />
        <nav>
          <a className="plan-admin-home" href="/admin">
            <span>←</span>
            Admin home
          </a>
          <a className="plan-admin-home" href="/admin/site-map">
            <span>⌘</span>
            Site map
          </a>
          <p>DOCUMENT</p>
          {sections.map((section, index) => (
            <a
              key={section}
              href={`#${section.toLowerCase().replaceAll(" ", "-")}`}
            >
              <span>{String(index + 1).padStart(2, "0")}</span>
              {section}
            </a>
          ))}
        </nav>
        <div className="plan-side-note">
          <LockKeyhole size={15} />
          <span>
            Internal planning record
            <br />
            <small>Not visible to customer tenants</small>
          </span>
        </div>
        <AdminAccountFooter />
      </aside>

      <main className="plan-main">
        <header className="plan-topbar">
          <div>
            <a href="/">GRC</a>
            <span>/</span>
            <a href="#">Admin</a>
            <span>/</span>
            <strong>Product plan</strong>
          </div>
          <div className="plan-version">
            <CircleDot size={13} />
            Living tracker · package 58 · 13 Sep 2026
          </div>
        </header>
        <div className="plan-content">
          <header className="plan-heading" id="mission">
            <p>PRVIS GRC · CANONICAL BUILD RECORD</p>
            <h1>Product plan and delivery tracker</h1>
            <span>
              This page records what the product must become, the decisions
              already made, what exists today, what remains, and the order in
              which the work must continue.
            </span>
            <div className="plan-update">
              <strong>Package 58 · design consolidation</strong>
              <p>Keep the v57 polished Programme page as the reference. Add a shared dark/light frame switch, derive visible Programme and library counts from displayed records, and retain useful milestone dependency, in-section team editing and plan-history interactions. The approved routes remain the baseline; the 313–323-route premium variants are comparison material, not an adopted sitemap.</p>
              <p>Prototype boundary: theme preference is device-local, saved milestone history is session-only, and no connector, database, Grants entitlement or server-side approval has been implemented. Before production, verify each other dashboard total against its scoped source records and extend light-mode checks across every functional page. Vendor submissions still require PRVIS-authenticated responders and approvers.</p>
            </div>
          </header>

          <section className="plan-summary">
            <article>
              <small>Reference pages complete</small>
              <strong>{counts.built}</strong>
              <span>Finished quality benchmark</span>
            </article>
            <article>
              <small>Modules in progress</small>
              <strong>{counts.partial}</strong>
              <span>Wireframes or partial flows exist</span>
            </article>
            <article>
              <small>Modules pending</small>
              <strong>{counts.planned}</strong>
              <span>Must follow dependency order</span>
            </article>
            <article>
              <small>Current build position</small>
              <strong>08 / 21</strong>
              <span>Programme reference page</span>
            </article>
          </section>

          <section className="plan-section mission-card">
            <div className="section-number">01</div>
            <div>
              <p>END GOAL</p>
              <h2>
                A simple customer experience backed by a rigorous assurance
                system
              </h2>
              <p>
                PRVIS GRC is a multi-tenant operating platform for implementing,
                running, demonstrating and maintaining governance, risk and
                compliance. It must simplify what a customer needs to do without
                simplifying the governing framework, legal obligation, audit
                evidence or decision trail underneath.
              </p>
              <div className="mission-grid">
                <article>
                  <strong>Customer experience</strong>
                  <span>
                    Understandable work, clear ownership, useful guidance,
                    visible progress and the next meaningful action.
                  </span>
                </article>
                <article>
                  <strong>Assurance engine</strong>
                  <span>
                    Versioned requirements, control mappings, populations,
                    procedures, evidence, approvals, findings and immutable
                    history.
                  </span>
                </article>
                <article>
                  <strong>Professional collaboration</strong>
                  <span>
                    Customer and engineer work with a consultant; the consultant
                    prepares the customer for an independent auditor.
                  </span>
                </article>
              </div>
            </div>
          </section>

          <section className="plan-section" id="rules">
            <div className="section-title">
              <span>02</span>
              <div>
                <p>NON-NEGOTIABLE PRODUCT RULES</p>
                <h2>Decisions that future work must preserve</h2>
              </div>
            </div>
            <div className="rule-grid">
              {[
                "GRC begins after sale and entitlement. Do not put product discovery or sales qualification into onboarding.",
                "The landing question is “What do you want to achieve today?” and it resumes persistent programme state.",
                "Customer, customer administrator, PRVIS Admin, consultant, engineer, auditor and vendor participant are separate roles.",
                "The permanent working layout is compact and modern: navigation on the left, work in the centre and clicked-record context on the right.",
                "The right pane must explain exactly what was clicked, its standard, knowledge area, statement, guidance, available data and missing data.",
                "Controls are outcomes. Requirements explain why; tasks explain work; checks test it; evidence proves it.",
                "Evidence belongs to its task or check. It is not a detached top-level dumping ground.",
                "A customer sees detailed content only for frameworks granted to its tenant. Unpurchased frameworks show aggregate overlap only.",
                "Common controls and unique framework controls are equally important. Mapping breadth does not decide applicability.",
                "Planned and actual/current forecast dates remain visible. Polishing a page must never remove decision-making fields.",
                "Risk setup is occasional; risk identification, assessment, treatment, acceptance, monitoring and review are recurring work.",
                "Third-party risk is handled by the central risk methodology, not a separate invented scoring method.",
                "Auditors work at released audit scope and do not inspect incomplete, irrelevant or private implementation work.",
                "Home and My Work are aggregators. Build or stabilise their source modules before rebuilding them.",
              ].map((rule, i) => (
                <article key={rule}>
                  <span>{String(i + 1).padStart(2, "0")}</span>
                  <p>{rule}</p>
                </article>
              ))}
            </div>
          </section>

          <section className="plan-section" id="sequence">
            <div className="section-title">
              <span>03</span>
              <div>
                <p>MANDATORY DELIVERY SEQUENCE</p>
                <h2>Build from sources of truth outward</h2>
              </div>
            </div>
            <div className="sequence">
              {[
                {
                  n: "01",
                  t: "Foundation",
                  d: "Tenant, entitlement, identity, common controls, registers, connectors and evidence engine.",
                },
                {
                  n: "02",
                  t: "Operational modules",
                  d: "Programme, controls, risk, third parties, policies and deviation workflows.",
                },
                {
                  n: "03",
                  t: "Assurance",
                  d: "Internal audit, management review, consultant readiness, certification audit and Trust Centre.",
                },
                {
                  n: "04",
                  t: "Platform services",
                  d: "Calendar, notifications, reports, exports, packages and administration.",
                },
                {
                  n: "05",
                  t: "Aggregation — last",
                  d: "My Work, GRC Home, executive, consultant and auditor overview pages fed by stable sources.",
                },
              ].map((step, i) => (
                <article key={step.n}>
                  <span>{step.n}</span>
                  <div>
                    <strong>{step.t}</strong>
                    <p>{step.d}</p>
                  </div>
                  {i < 4 && <ArrowRight size={17} />}
                </article>
              ))}
            </div>
          </section>

          <section className="plan-section tracker-section" id="tracker">
            <div className="section-title">
              <span>04</span>
              <div>
                <p>DELIVERY TRACKER</p>
                <h2>
                  Completed, in-progress and pending work in dependency order
                </h2>
              </div>
            </div>
            <div className="tracker-toolbar">
              <label>
                <Search size={15} />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search modules, dependencies or next work"
                />
              </label>
              <div>
                <Filter size={14} />
                {(["all", "built", "partial", "planned"] as const).map(
                  (value) => (
                    <button
                      className={status === value ? "active" : ""}
                      onClick={() => setStatus(value)}
                      key={value}
                    >
                      {value === "all" ? "All" : statusLabel[value]}
                    </button>
                  ),
                )}
              </div>
            </div>
            <div className="tracker-table">
              <div className="tracker-head">
                <span>Order</span>
                <span>Module</span>
                <span>Status</span>
                <span>Production reference</span>
                <span>Wireframes / current coverage</span>
                <span>Next controlled step</span>
              </div>
              {filtered.map((item) => (
                <button
                  className={`tracker-row ${selected.id === item.id ? "selected" : ""}`}
                  key={item.id}
                  onClick={() => setSelectedId(item.id)}
                >
                  <span>
                    <b>{String(item.order).padStart(2, "0")}</b>
                    <small>{item.id}</small>
                  </span>
                  <span>
                    <strong>{item.name}</strong>
                    <small>{item.group}</small>
                  </span>
                  <span>
                    <i className={item.status} />
                    {statusLabel[item.status]}
                  </span>
                  <span>{item.production}</span>
                  <span>{item.wireframes}</span>
                  <span>
                    {item.next}
                    <ArrowRight size={13} />
                  </span>
                </button>
              ))}
            </div>
          </section>

          <section className="plan-section" id="architecture">
            <div className="section-title">
              <span>05</span>
              <div>
                <p>OPERATING AND DATA MODEL</p>
                <h2>How information moves through PRVIS GRC</h2>
              </div>
            </div>
            <div className="architecture-flow">
              {[
                "Grants + identity",
                "Tenant registers",
                "Framework + controls",
                "Tasks + checks",
                "Evidence + decisions",
                "Risk + assurance",
                "Aggregated views",
              ].map((x, i) => (
                <article key={x}>
                  <span>{i + 1}</span>
                  <strong>{x}</strong>
                  {i < 6 && <ArrowRight size={15} />}
                </article>
              ))}
            </div>
            <div className="detail-columns">
              <article>
                <h3>Core hierarchy</h3>
                <p>
                  PRVIS Platform → partner → customer organisation → legal
                  entity → scope → programme/workstream → requirement/control →
                  implementation → task/check → evidence/result/decision. Risks,
                  vendors, policies, incidents, audits and findings link into
                  this hierarchy without losing their own lifecycle.
                </p>
              </article>
              <article>
                <h3>Historical truth</h3>
                <p>
                  Approved versions are not overwritten. Effective dates, scope
                  snapshots, framework releases, populations, implementation
                  versions, evidence versions, test versions, audit-package
                  freezes and amendments let the system answer both “what is
                  true now?” and “what was approved at the time?”
                </p>
              </article>
              <article>
                <h3>Connector rule</h3>
                <p>
                  A connector reports observations. The reconciliation layer
                  determines the expected population. Automated conclusions
                  remain inconclusive when coverage, freshness, scope,
                  permissions or source health is unreliable.
                </p>
              </article>
              <article>
                <h3>Cross-framework progress</h3>
                <p>
                  Customer work binds to stable common-control identities.
                  Completion may contribute to every entitled framework mapping
                  whose scope, implementation and evidence criteria are
                  satisfied. Aggregate overlap for unpurchased frameworks never
                  exposes protected control content.
                </p>
              </article>
            </div>
          </section>

          <section className="plan-section" id="roles">
            <div className="section-title">
              <span>06</span>
              <div>
                <p>ROLE BOUNDARIES</p>
                <h2>Who can see, change, validate and decide</h2>
              </div>
            </div>
            <div className="role-table">
              <div>
                <strong>Role</strong>
                <strong>Primary responsibility</strong>
                <strong>Must not be conflated with</strong>
              </div>
              {[
                [
                  "PRVIS Admin",
                  "Tenant provisioning, framework and feature grants, platform content and global operations",
                  "Customer administrator",
                ],
                [
                  "Customer administrator",
                  "Tenant members, permitted tenant settings and customer-requested assignments",
                  "PRVIS licensing or framework publication",
                ],
                [
                  "Programme owner",
                  "Scope, delivery, owners, milestones and programme decisions",
                  "Control performer or independent auditor",
                ],
                [
                  "Control owner / engineer",
                  "Implementation, recurring tasks, checks, exceptions and evidence",
                  "Framework owner or audit authority",
                ],
                [
                  "PRVIS consultant",
                  "Translation, guidance, validation, readiness and customer-authorised support",
                  "Certification auditor",
                ],
                [
                  "Internal auditor",
                  "Independent internal-audit planning, testing, findings and conclusions",
                  "Control owner",
                ],
                [
                  "Certification auditor",
                  "Restricted independent review of released in-scope evidence",
                  "Customer implementation participant",
                ],
                [
                  "Vendor responder",
                  "Questionnaire responses and evidence",
                  "Vendor approver, unless a justified small-company exception is accepted",
                ],
                [
                  "Vendor approver",
                  "Review and sign-off of the vendor submission",
                  "Customer risk acceptance authority",
                ],
              ].map((row) => (
                <article key={row[0]}>
                  <strong>{row[0]}</strong>
                  <span>{row[1]}</span>
                  <span>{row[2]}</span>
                </article>
              ))}
            </div>
          </section>

          <section className="plan-section" id="packages">
            <div className="section-title">
              <span>07</span>
              <div>
                <p>DELIVERY PACKAGE RULE</p>
                <h2>
                  One finished page establishes quality; connected wireframes
                  preserve breadth
                </h2>
              </div>
            </div>
            <div className="package-rule">
              <article>
                <FileCode2 />
                <div>
                  <strong>1 production reference page</strong>
                  <p>
                    One page per package receives the complete visual,
                    responsive and interaction treatment. It becomes the quality
                    reference for related pages.
                  </p>
                </div>
              </article>
              <article>
                <Layers3 />
                <div>
                  <strong>Connected wireframes</strong>
                  <p>
                    Other pages remain functional wireframes with accurate
                    fields, URLs, navigation, state changes and data
                    relationships. They are not discarded when the reference
                    page is polished.
                  </p>
                </div>
              </article>
              <article>
                <ListChecks />
                <div>
                  <strong>Field-preservation check</strong>
                  <p>
                    Before publication, compare the reference page with the
                    approved wireframe field by field. Styling may compress
                    information; it may not silently remove it.
                  </p>
                </div>
              </article>
            </div>
            <div className="package-table">
              <div>
                <strong>Package</strong>
                <strong>Reference page</strong>
                <strong>Connected wireframes</strong>
                <strong>Exit condition</strong>
              </div>
              {[
                [
                  "Programme management",
                  "/programme",
                  "/programme.html plus programme-linked work",
                  "Reference corrected; backend and calendar connection pending",
                ],
                [
                  "Controls and checks",
                  "To select",
                  "/controls, implementation, task, check, finding",
                  "Select one production page after CCL and task model are stable",
                ],
                [
                  "Risk management",
                  "To select",
                  "Setup, methodology, register, risk, treatment, acceptance, monitoring, review",
                  "Select recurring register page after methodology rules stabilise",
                ],
                [
                  "Third-party assurance",
                  "To select",
                  "Relationship, vendor, assessment, questionnaire, evidence, risk, monitoring, portal",
                  "Select the main Third parties page after risk integration is final",
                ],
                [
                  "GRC Home and My Work",
                  "Build last",
                  "Existing exploratory versions remain references",
                  "Rebuild only when lower-level sources can feed them",
                ],
              ].map((row) => (
                <article key={row[0]}>
                  {row.map((cell) => (
                    <span key={cell}>{cell}</span>
                  ))}
                </article>
              ))}
            </div>
          </section>

          <section className="plan-section" id="routes">
            <div className="section-title">
              <span>08</span>
              <div>
                <p>URL AND NAVIGATION CONTRACT</p>
                <h2>
                  Routes must connect to the same records in both directions
                </h2>
              </div>
            </div>
            <p className="section-copy">
              Hosted routes use <b>grc.prvis.com/&lt;module&gt;</b>. The
              prototype currently uses the Sites host with the same path
              structure. Compatibility <b>.html</b> routes preserve the
              downloadable Windows-folder navigation. A top-level page may
              aggregate data, but its link must open the exact lower-level
              source page; the lower-level page must return to the correct
              originating programme or module.
            </p>
            <div className="route-grid">
              {[
                ["Programme", "/programme", "/programme.html"],
                ["Controls", "/controls", "/controls.html"],
                [
                  "Control library",
                  "/control-library",
                  "/control-library.html",
                ],
                [
                  "Risk management",
                  "/risk-management",
                  "/risk-management.html",
                ],
                [
                  "Risk methodologies",
                  "/risk-methodologies",
                  "/risk-methodologies.html",
                ],
                [
                  "Third parties",
                  "/third-parties",
                  "/third-party-assessments.html",
                ],
                ["My Work", "/my-work", "/my-work.html"],
                [
                  "PRVIS product plan",
                  "/admin/product-plan",
                  "Admin-only hosted route",
                ],
              ].map((row) => (
                <a href={row[1]} key={row[0]}>
                  <strong>{row[0]}</strong>
                  <span>{row[1]}</span>
                  <small>{row[2]}</small>
                  <ArrowRight size={14} />
                </a>
              ))}
            </div>
          </section>

          <section className="plan-section" id="definition-of-done">
            <div className="section-title">
              <span>09</span>
              <div>
                <p>DEFINITION OF DONE</p>
                <h2>A page is not complete because it renders</h2>
              </div>
            </div>
            <div className="done-list">
              {[
                "The page has a named user and a specific decision or job to complete.",
                "Every visible field has a source, owner, edit path, validation rule and downstream consumer.",
                "Every link resolves to the intended route and returns to the correct source context.",
                "Role and tenant permissions are enforced on the server, not merely hidden in the browser.",
                "Loading, empty, missing-data, stale-data, permission-denied and error states are defined.",
                "Terminology is professional, framework-grounded and consistent across pages.",
                "The polished page retains every approved decision-making field from its wireframe.",
                "Responsive layouts preserve controls, scrolling and destructive-action access.",
                "Representative data demonstrates real relationships rather than decorative metrics.",
                "For a production module: persistence, audit history, notifications, uploads and integrations are tested.",
                "One production reference page and the connected wireframes are included in the package.",
                "The tracker, route inventory and continuation notes are updated in the same release.",
              ].map((item) => (
                <article key={item}>
                  <CheckCircle2 size={16} />
                  <span>{item}</span>
                </article>
              ))}
            </div>
          </section>

          <section className="plan-section" id="handover">
            <div className="section-title">
              <span>10</span>
              <div>
                <p>CONTINUATION PROCEDURE</p>
                <h2>
                  How another team continues without disrupting the product
                </h2>
              </div>
            </div>
            <ol className="handover-list">
              <li>
                <strong>Start here.</strong>
                <span>
                  Read the mission, non-negotiable rules and mandatory sequence
                  before opening a page for editing.
                </span>
              </li>
              <li>
                <strong>
                  Choose the first pending item whose dependencies are complete.
                </strong>
                <span>
                  Do not jump to Home, My Work, executive or auditor summaries
                  because they look visible; they depend on lower-level data.
                </span>
              </li>
              <li>
                <strong>Read the existing wireframes and specification.</strong>
                <span>
                  Identify every field, action, state, source record, permission
                  boundary and link before redesigning.
                </span>
              </li>
              <li>
                <strong>
                  Select one production reference page for the package.
                </strong>
                <span>
                  Polish that page fully and keep the remaining connected pages
                  as accurate wireframes.
                </span>
              </li>
              <li>
                <strong>Compare old and new side by side.</strong>
                <span>
                  Record any removed, renamed, combined or relocated field.
                  Restore anything that affects a decision, workflow, audit
                  trail or navigation.
                </span>
              </li>
              <li>
                <strong>Update this tracker with the same change.</strong>
                <span>
                  Change status, reference route, wireframe coverage, next
                  controlled step, dependencies and acceptance criteria.
                </span>
              </li>
              <li>
                <strong>Publish as one cumulative package.</strong>
                <span>
                  Preserve earlier approved routes, link behaviour and
                  historical versions. Never require the user to assemble
                  incremental releases.
                </span>
              </li>
            </ol>
          </section>
        </div>
      </main>

      <aside className="plan-context">
        <header>
          <p>SELECTED TRACKER ITEM</p>
          <span className={`context-status ${selected.status}`}>
            {statusLabel[selected.status]}
          </span>
          <h2>{selected.name}</h2>
          <small>
            {selected.id} · Delivery order {selected.order}
          </small>
        </header>
        <div className="plan-context-scroll">
          <section>
            <label>Why it exists</label>
            <p>{selected.reason}</p>
          </section>
          <section>
            <label>Depends on</label>
            <strong>{selected.dependsOn}</strong>
          </section>
          <section>
            <label>Production reference</label>
            <span>{selected.production}</span>
          </section>
          <section>
            <label>Current wireframes</label>
            <p>{selected.wireframes}</p>
          </section>
          <section>
            <label>Next controlled step</label>
            <p>{selected.next}</p>
          </section>
          <section>
            <label>Acceptance criteria</label>
            <ul>
              {selected.acceptance.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        </div>
        <footer>
          <a
            href={
              selected.production.startsWith("/")
                ? selected.production
                : "#tracker"
            }
          >
            {selected.production.startsWith("/")
              ? "Open reference page"
              : "Return to tracker"}
            <ArrowRight size={14} />
          </a>
        </footer>
      </aside>
    </div>
  );
}
