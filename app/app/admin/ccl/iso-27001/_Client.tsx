"use client";

import "../../../programme/styles.css";
import "./ccl.css";
import { useMemo, useState } from "react";
import {
  ArrowRight, ChevronDown, ChevronRight, ClipboardList, Layers3,
  ListChecks, ShieldCheck, ShieldQuestion,
} from "lucide-react";

type Nature = "Administrative" | "Technical" | "Hybrid";
type ControlMeta = { name: string; area: string; nature: Nature };
type AnnexItem = { id: string; theme: string; title: string; controlIds: string[] };

// Real data -- same source as app/lib/control-library/iso-annex-a.ts
// (93 Annex A entries, unchanged). Control metadata matches the 24 PRVIS
// common controls that currently map to them (from control-library's own
// seed data). Nothing here is fabricated for display purposes.
const annexItems: AnnexItem[] = [
  { id: "A.5.1", theme: "Organizational", title: "Policies for information security", controlIds: ["CC-GOV-001", "CC-GOV-002"] },
  { id: "A.5.2", theme: "Organizational", title: "Information security roles and responsibilities", controlIds: ["CC-GOV-001", "CC-GOV-002"] },
  { id: "A.5.3", theme: "Organizational", title: "Segregation of duties", controlIds: ["CC-GOV-001"] },
  { id: "A.5.4", theme: "Organizational", title: "Management responsibilities", controlIds: ["CC-GOV-001", "CC-GOV-002"] },
  { id: "A.5.5", theme: "Organizational", title: "Contact with authorities", controlIds: ["CC-GOV-001"] },
  { id: "A.5.6", theme: "Organizational", title: "Contact with special interest groups", controlIds: ["CC-GOV-001"] },
  { id: "A.5.7", theme: "Organizational", title: "Threat intelligence", controlIds: ["CC-RSK-001"] },
  { id: "A.5.8", theme: "Organizational", title: "Information security in project management", controlIds: ["CC-GOV-001"] },
  { id: "A.5.9", theme: "Organizational", title: "Inventory of information", controlIds: ["CC-GOV-001"] },
  { id: "A.5.10", theme: "Organizational", title: "Acceptable use of information and other associated assets", controlIds: ["CC-ASM-001"] },
  { id: "A.5.11", theme: "Organizational", title: "Return of assets", controlIds: ["CC-ASM-001"] },
  { id: "A.5.12", theme: "Organizational", title: "Classification of information", controlIds: ["CC-GOV-001"] },
  { id: "A.5.13", theme: "Organizational", title: "Labelling of information", controlIds: ["CC-GOV-001"] },
  { id: "A.5.14", theme: "Organizational", title: "Information transfer", controlIds: ["CC-GOV-001"] },
  { id: "A.5.15", theme: "Organizational", title: "Access control", controlIds: ["CC-IAM-003"] },
  { id: "A.5.16", theme: "Organizational", title: "Identity management", controlIds: ["CC-IAM-003"] },
  { id: "A.5.17", theme: "Organizational", title: "Authentication information", controlIds: ["CC-IAM-003"] },
  { id: "A.5.18", theme: "Organizational", title: "Access rights", controlIds: ["CC-IAM-003"] },
  { id: "A.5.19", theme: "Organizational", title: "Information security in supplier relationships", controlIds: ["CC-TPR-001", "CC-TPR-002"] },
  { id: "A.5.20", theme: "Organizational", title: "Addressing information security within supplier agreements", controlIds: ["CC-TPR-001", "CC-TPR-002"] },
  { id: "A.5.21", theme: "Organizational", title: "Managing information security in the ICT supply chain", controlIds: ["CC-GOV-001"] },
  { id: "A.5.22", theme: "Organizational", title: "Monitoring, review and change management of supplier service", controlIds: ["CC-TPR-001", "CC-TPR-002"] },
  { id: "A.5.23", theme: "Organizational", title: "Information security for use of cloud services", controlIds: ["CC-TPR-001", "CC-TPR-002"] },
  { id: "A.5.24", theme: "Organizational", title: "Information security incident management planning and preparation", controlIds: ["CC-INC-001", "CC-INC-003"] },
  { id: "A.5.25", theme: "Organizational", title: "Assessment and decision on information security events", controlIds: ["CC-GOV-001"] },
  { id: "A.5.26", theme: "Organizational", title: "Response to information security incidents", controlIds: ["CC-INC-001", "CC-INC-003"] },
  { id: "A.5.27", theme: "Organizational", title: "Learning from information security incidents", controlIds: ["CC-INC-001", "CC-INC-003"] },
  { id: "A.5.28", theme: "Organizational", title: "Collection of evidence", controlIds: ["CC-GOV-001"] },
  { id: "A.5.29", theme: "Organizational", title: "Information security during disruption", controlIds: ["CC-GOV-001"] },
  { id: "A.5.30", theme: "Organizational", title: "ICT readiness for business continuity", controlIds: ["CC-BCM-001", "CC-OPS-005"] },
  { id: "A.5.31", theme: "Organizational", title: "Legal, statutory, regulatory and contractual requirements", controlIds: ["CC-GOV-001"] },
  { id: "A.5.32", theme: "Organizational", title: "Intellectual property rights", controlIds: ["CC-GOV-001"] },
  { id: "A.5.33", theme: "Organizational", title: "Protection of records", controlIds: ["CC-GOV-001"] },
  { id: "A.5.34", theme: "Organizational", title: "Privacy and protection of PII", controlIds: ["CC-PRI-006"] },
  { id: "A.5.35", theme: "Organizational", title: "Independent review of information security", controlIds: ["CC-AUD-001"] },
  { id: "A.5.36", theme: "Organizational", title: "Compliance with policies, rules and standards for information security", controlIds: ["CC-GOV-001", "CC-GOV-002"] },
  { id: "A.5.37", theme: "Organizational", title: "Documented operating procedures", controlIds: ["CC-GOV-001"] },
  { id: "A.6.1", theme: "People", title: "Screening", controlIds: ["CC-HRS-001", "CC-HRS-002"] },
  { id: "A.6.2", theme: "People", title: "Terms and conditions of employment", controlIds: ["CC-HRS-001", "CC-HRS-002"] },
  { id: "A.6.3", theme: "People", title: "Information security awareness, education and training", controlIds: ["CC-HRS-001", "CC-HRS-002"] },
  { id: "A.6.4", theme: "People", title: "Disciplinary process", controlIds: ["CC-GOV-001"] },
  { id: "A.6.5", theme: "People", title: "Responsibilities after termination or change of employment", controlIds: ["CC-SDL-002", "CC-OPS-001"] },
  { id: "A.6.6", theme: "People", title: "Confidentiality or non-disclosure agreements", controlIds: ["CC-GOV-001"] },
  { id: "A.6.7", theme: "People", title: "Remote working", controlIds: ["CC-HRS-001", "CC-HRS-002"] },
  { id: "A.6.8", theme: "People", title: "Information security event reporting", controlIds: ["CC-INC-001", "CC-INC-003"] },
  { id: "A.7.1", theme: "Physical", title: "Physical security perimeters", controlIds: ["CC-GOV-001"] },
  { id: "A.7.2", theme: "Physical", title: "Physical entry", controlIds: ["CC-GOV-001"] },
  { id: "A.7.3", theme: "Physical", title: "Securing offices, rooms and facilities", controlIds: ["CC-GOV-001"] },
  { id: "A.7.4", theme: "Physical", title: "Physical security monitoring", controlIds: ["CC-OPS-004"] },
  { id: "A.7.5", theme: "Physical", title: "Protecting against physical and environmental threats", controlIds: ["CC-GOV-001"] },
  { id: "A.7.6", theme: "Physical", title: "Working in secure areas", controlIds: ["CC-GOV-001"] },
  { id: "A.7.7", theme: "Physical", title: "Clear desk and clear screen", controlIds: ["CC-GOV-001"] },
  { id: "A.7.8", theme: "Physical", title: "Equipment siting and protection", controlIds: ["CC-ASM-001"] },
  { id: "A.7.9", theme: "Physical", title: "Security of assets off-premises", controlIds: ["CC-ASM-001"] },
  { id: "A.7.10", theme: "Physical", title: "Storage media", controlIds: ["CC-ASM-001"] },
  { id: "A.7.11", theme: "Physical", title: "Supporting utilities", controlIds: ["CC-GOV-001"] },
  { id: "A.7.12", theme: "Physical", title: "Cabling security", controlIds: ["CC-GOV-001"] },
  { id: "A.7.13", theme: "Physical", title: "Equipment maintenance", controlIds: ["CC-ASM-001"] },
  { id: "A.7.14", theme: "Physical", title: "Secure disposal or re-use of equipment", controlIds: ["CC-ASM-001"] },
  { id: "A.8.1", theme: "Technological", title: "User endpoint devices", controlIds: ["CC-GOV-001"] },
  { id: "A.8.2", theme: "Technological", title: "Privileged access rights", controlIds: ["CC-IAM-003"] },
  { id: "A.8.3", theme: "Technological", title: "Information access restriction", controlIds: ["CC-IAM-003"] },
  { id: "A.8.4", theme: "Technological", title: "Access to source code", controlIds: ["CC-IAM-003"] },
  { id: "A.8.5", theme: "Technological", title: "Secure authentication", controlIds: ["CC-IAM-003"] },
  { id: "A.8.6", theme: "Technological", title: "Capacity management", controlIds: ["CC-GOV-001"] },
  { id: "A.8.7", theme: "Technological", title: "Protection against malware", controlIds: ["CC-GOV-001"] },
  { id: "A.8.8", theme: "Technological", title: "Management of technical vulnerabilities", controlIds: ["CC-OPS-002"] },
  { id: "A.8.9", theme: "Technological", title: "Configuration management", controlIds: ["CC-SDL-002", "CC-OPS-001"] },
  { id: "A.8.10", theme: "Technological", title: "Information deletion", controlIds: ["CC-GOV-001"] },
  { id: "A.8.11", theme: "Technological", title: "Data masking", controlIds: ["CC-CRY-001", "CC-DAT-001"] },
  { id: "A.8.12", theme: "Technological", title: "Data leakage prevention", controlIds: ["CC-CRY-001", "CC-DAT-001"] },
  { id: "A.8.13", theme: "Technological", title: "Information backup", controlIds: ["CC-BCM-001", "CC-OPS-005"] },
  { id: "A.8.14", theme: "Technological", title: "Redundancy of information processing facilities", controlIds: ["CC-BCM-001", "CC-OPS-005"] },
  { id: "A.8.15", theme: "Technological", title: "Logging", controlIds: ["CC-OPS-004"] },
  { id: "A.8.16", theme: "Technological", title: "Monitoring activities", controlIds: ["CC-OPS-004"] },
  { id: "A.8.17", theme: "Technological", title: "Clock synchronization", controlIds: ["CC-GOV-001"] },
  { id: "A.8.18", theme: "Technological", title: "Use of privileged utility programs", controlIds: ["CC-IAM-003"] },
  { id: "A.8.19", theme: "Technological", title: "Installation of software on operational systems", controlIds: ["CC-GOV-001"] },
  { id: "A.8.20", theme: "Technological", title: "Networks security", controlIds: ["CC-NET-001"] },
  { id: "A.8.21", theme: "Technological", title: "Security of network services", controlIds: ["CC-NET-001"] },
  { id: "A.8.22", theme: "Technological", title: "Segregation of networks", controlIds: ["CC-NET-001"] },
  { id: "A.8.23", theme: "Technological", title: "Web filtering", controlIds: ["CC-NET-001"] },
  { id: "A.8.24", theme: "Technological", title: "Use of cryptography", controlIds: ["CC-CRY-001", "CC-DAT-001"] },
  { id: "A.8.25", theme: "Technological", title: "Secure development life cycle", controlIds: ["CC-SDL-001", "CC-SDL-003"] },
  { id: "A.8.26", theme: "Technological", title: "Application security requirements", controlIds: ["CC-GOV-001"] },
  { id: "A.8.27", theme: "Technological", title: "Secure system architecture and engineering principles", controlIds: ["CC-GOV-001"] },
  { id: "A.8.28", theme: "Technological", title: "Secure coding", controlIds: ["CC-SDL-001", "CC-SDL-003"] },
  { id: "A.8.29", theme: "Technological", title: "Security testing in development and acceptance", controlIds: ["CC-SDL-001", "CC-SDL-003"] },
  { id: "A.8.30", theme: "Technological", title: "Outsourced development", controlIds: ["CC-SDL-001", "CC-SDL-003"] },
  { id: "A.8.31", theme: "Technological", title: "Separation of development, test and production environments", controlIds: ["CC-SDL-001", "CC-SDL-003"] },
  { id: "A.8.32", theme: "Technological", title: "Change management", controlIds: ["CC-SDL-002", "CC-OPS-001"] },
  { id: "A.8.33", theme: "Technological", title: "Test information", controlIds: ["CC-GOV-001"] },
  { id: "A.8.34", theme: "Technological", title: "Protection of information systems during audit testing", controlIds: ["CC-SDL-001", "CC-SDL-003"] }
];

const controlMeta: Record<string, ControlMeta> = {
  "CC-ASM-001": { name: "Asset inventory", area: "Asset management", nature: "Administrative" },
  "CC-AUD-001": { name: "Internal audit", area: "Assurance", nature: "Administrative" },
  "CC-BCM-001": { name: "Continuity planning", area: "Resilience", nature: "Administrative" },
  "CC-CRY-001": { name: "Encryption and key management", area: "Cryptography", nature: "Technical" },
  "CC-DAT-001": { name: "Data retention and disposal", area: "Data protection", nature: "Hybrid" },
  "CC-GOV-001": { name: "Security governance", area: "Governance", nature: "Administrative" },
  "CC-GOV-002": { name: "Roles and accountability", area: "Governance", nature: "Administrative" },
  "CC-HRS-001": { name: "Personnel screening", area: "People security", nature: "Administrative" },
  "CC-HRS-002": { name: "Security awareness and training", area: "People security", nature: "Administrative" },
  "CC-IAM-003": { name: "Access approval and least privilege", area: "Identity and access", nature: "Hybrid" },
  "CC-INC-001": { name: "Incident response process", area: "Incident management", nature: "Administrative" },
  "CC-INC-003": { name: "Incident reporting and lessons", area: "Incident management", nature: "Administrative" },
  "CC-NET-001": { name: "Network security", area: "Network security", nature: "Technical" },
  "CC-OPS-001": { name: "Secure configuration", area: "Security operations", nature: "Technical" },
  "CC-OPS-002": { name: "Vulnerability and patch management", area: "Security operations", nature: "Technical" },
  "CC-OPS-004": { name: "Logging and monitoring", area: "Security operations", nature: "Technical" },
  "CC-OPS-005": { name: "Backup and restoration", area: "Resilience", nature: "Technical" },
  "CC-PRI-006": { name: "Data protection by design and default", area: "Privacy engineering", nature: "Hybrid" },
  "CC-RSK-001": { name: "Risk methodology", area: "Risk management", nature: "Administrative" },
  "CC-SDL-001": { name: "Secure development lifecycle", area: "Secure development", nature: "Hybrid" },
  "CC-SDL-002": { name: "Change and release control", area: "Secure development", nature: "Hybrid" },
  "CC-SDL-003": { name: "Code review and testing", area: "Secure development", nature: "Technical" },
  "CC-TPR-001": { name: "Supplier due diligence", area: "Third-party risk", nature: "Administrative" },
  "CC-TPR-002": { name: "Supplier contracting requirements", area: "Third-party risk", nature: "Administrative" }
};

// Tasks are generated 1:1 per control today (a fixed count) -- CCL_GOALS_VIKAS.md
// point 2-4 is explicit that this is wrong and task count should follow the
// control's actual complexity (SOA-line-item model, 1 to many). The UI below
// deliberately renders however many tasks exist per control rather than
// assuming a fixed number, so it doesn't need to change again once that
// content work happens -- only this generator does.
function tasksFor(controlId: string, name: string) {
  return [
    { id: `${controlId}-T1`, name: `Confirm scope and accountable owner for ${name.toLowerCase()}`, type: "Setup" },
    { id: `${controlId}-T2`, name: `Implement ${name.toLowerCase()}`, type: "Implementation" },
    { id: `${controlId}-T3`, name: "Verify operation and retain evidence", type: "Verification" },
  ];
}

const frameworks = [
  { id: "iso-27001", label: "ISO 27001", live: true },
  { id: "gdpr", label: "GDPR", live: false },
  { id: "nis2", label: "NIS2", live: false },
  { id: "nist-csf", label: "NIST CSF", live: false },
  { id: "soc2", label: "SOC 2", live: false },
  { id: "hipaa", label: "HIPAA", live: false },
  { id: "cis-controls", label: "CIS Controls", live: false },
  { id: "hitrust", label: "HITRUST", live: false },
  { id: "iec-62443", label: "IEC 62443", live: false },
  { id: "eu-cra", label: "EU CRA", live: false },
  { id: "vda-isa", label: "VDA ISA", live: false },
  { id: "it-grundschutz", label: "IT-Grundschutz", live: false },
  { id: "iso-27019", label: "ISO 27019", live: false },
];

type Tab = "tasks" | "controls" | "annex" | "framework";

export default function IsoCclClient() {
  const [tab, setTab] = useState<Tab>("tasks");
  const [frameworksOpen, setFrameworksOpen] = useState(true);

  const usedControlIds = useMemo(
    () => Array.from(new Set(annexItems.flatMap((a) => a.controlIds))).sort(),
    []
  );

  const allTasks = useMemo(() => {
    const rows: { annexId: string; controlId: string; controlName: string; taskId: string; taskName: string; taskType: string }[] = [];
    for (const item of annexItems) {
      for (const cid of item.controlIds) {
        const meta = controlMeta[cid];
        if (!meta) continue;
        for (const t of tasksFor(cid, meta.name)) {
          rows.push({ annexId: item.id, controlId: cid, controlName: meta.name, taskId: t.id, taskName: t.name, taskType: t.type });
        }
      }
    }
    return rows;
  }, []);

  return (
    <div className="production-app">
      <aside className="production-sidebar">
        <a className="production-brand" href="/admin/ccf/catalog">
          <span><ShieldCheck size={20} /></span>
          <strong>PRVIS</strong>
        </a>
        <button className="tenant-switch">
          <span>CCL</span>
          <div>
            <strong>Common Control Library</strong>
            <small>Prvis admin -- staff only</small>
          </div>
        </button>
        <nav>
          <p>Admin</p>
          <a href="/admin/ccf/catalog">Source catalogue</a>
          <a href="/control-library">Control library</a>
          <a href="/admin/product-plan">Product plan</a>
          <p>
            <button type="button" className="ccl-fw-toggle" onClick={() => setFrameworksOpen((v) => !v)}>
              {frameworksOpen ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
              Frameworks
            </button>
          </p>
          {frameworksOpen && frameworks.map((fw) => (
            <a
              key={fw.id}
              className={fw.id === "iso-27001" ? "active" : "ccl-fw-disabled"}
              href={fw.id === "iso-27001" ? "#" : undefined}
              aria-disabled={!fw.live}
            >
              {fw.label}
              {!fw.live && <small className="ccl-soon">Not built yet</small>}
            </a>
          ))}
        </nav>
      </aside>

      <main className="production-main">
        <header className="production-topbar">
          <div>
            <a href="/admin/ccf/catalog">CCL</a>
            <span>/</span>
            <strong>ISO 27001</strong>
          </div>
        </header>

        <div className="production-content">
          <header className="production-heading">
            <div>
              <p>COMMON CONTROL LIBRARY</p>
              <h1>ISO 27001</h1>
              <span>
                {allTasks.length} tasks across {usedControlIds.length} common controls,
                rolling up to {annexItems.length} Annex A clauses.
              </span>
            </div>
          </header>

          <div className="ccl-tabs" role="tablist">
            <button role="tab" aria-selected={tab === "tasks"} className={tab === "tasks" ? "active" : ""} onClick={() => setTab("tasks")}>
              <ListChecks size={14} /> Tasks <em>{allTasks.length}</em>
            </button>
            <ArrowRight size={14} className="ccl-tab-arrow" />
            <button role="tab" aria-selected={tab === "controls"} className={tab === "controls" ? "active" : ""} onClick={() => setTab("controls")}>
              <ClipboardList size={14} /> Controls <em>{usedControlIds.length}</em>
            </button>
            <ArrowRight size={14} className="ccl-tab-arrow" />
            <button role="tab" aria-selected={tab === "annex"} className={tab === "annex" ? "active" : ""} onClick={() => setTab("annex")}>
              <Layers3 size={14} /> Annex A <em>{annexItems.length}</em>
            </button>
            <ArrowRight size={14} className="ccl-tab-arrow" />
            <button role="tab" aria-selected={tab === "framework"} className={tab === "framework" ? "active" : ""} onClick={() => setTab("framework")}>
              <ShieldQuestion size={14} /> Framework
            </button>
          </div>

          {tab === "tasks" && (
            <section className="production-section ccl-table-card">
              <header>
                <div>
                  <h2>Tasks</h2>
                  <p>Every task currently derived from ISO 27001's mapped common controls. Admin-authored -- not customer editable.</p>
                </div>
              </header>
              <div className="ccl-grid ccl-grid-tasks heading">
                <span>Annex ref</span>
                <span>Control</span>
                <span>Task</span>
                <span>Type</span>
              </div>
              <div className="ccl-scroll">
                {allTasks.map((row) => (
                  <div className="ccl-grid ccl-grid-tasks row" key={row.taskId}>
                    <span className="ccl-mono">{row.annexId}</span>
                    <span>{row.controlName}</span>
                    <span>{row.taskName}</span>
                    <span><em className="ccl-type-pill">{row.taskType}</em></span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {tab === "controls" && (
            <section className="production-section ccl-table-card">
              <header>
                <div>
                  <h2>Controls</h2>
                  <p>The {usedControlIds.length} common controls ISO 27001 currently relies on, out of 73 in the library.</p>
                </div>
              </header>
              <div className="ccl-grid ccl-grid-controls heading">
                <span>ID</span>
                <span>Control</span>
                <span>Area</span>
                <span>Nature</span>
                <span>Annex clauses satisfied</span>
              </div>
              <div className="ccl-scroll">
                {usedControlIds.map((cid) => {
                  const meta = controlMeta[cid];
                  const clauses = annexItems.filter((a) => a.controlIds.includes(cid)).map((a) => a.id);
                  return (
                    <div className="ccl-grid ccl-grid-controls row" key={cid}>
                      <span className="ccl-mono">{cid}</span>
                      <span>{meta?.name ?? cid}</span>
                      <span>{meta?.area}</span>
                      <span><em className="ccl-type-pill">{meta?.nature}</em></span>
                      <span className="ccl-clause-list">{clauses.join(", ")}</span>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {tab === "annex" && (
            <section className="production-section ccl-table-card">
              <header>
                <div>
                  <h2>Annex A</h2>
                  <p>All 93 controls across the four ISO 27001:2022 themes.</p>
                </div>
              </header>
              <div className="ccl-grid ccl-grid-annex heading">
                <span>Clause</span>
                <span>Theme</span>
                <span>Title</span>
                <span>Mapped controls</span>
              </div>
              <div className="ccl-scroll">
                {annexItems.map((item) => (
                  <div className="ccl-grid ccl-grid-annex row" key={item.id}>
                    <span className="ccl-mono">{item.id}</span>
                    <span><em className="ccl-type-pill">{item.theme}</em></span>
                    <span>{item.title}</span>
                    <span className="ccl-clause-list">
                      {item.controlIds.length ? item.controlIds.join(", ") : <span className="ccl-unmapped">Unmapped</span>}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {tab === "framework" && (
            <section className="production-section ccl-framework-card">
              <header>
                <div>
                  <h2>ISO/IEC 27001:2022</h2>
                  <p>Information security, cybersecurity and privacy protection -- Information security management systems -- Requirements.</p>
                </div>
              </header>
              <div className="ccl-framework-grid">
                <div><label>Annex A themes</label><span>4 (Organizational, People, Physical, Technological)</span></div>
                <div><label>Annex A controls</label><span>93</span></div>
                <div><label>Common controls mapped</label><span>{usedControlIds.length} of 73</span></div>
                <div><label>Tasks derived</label><span>{allTasks.length}</span></div>
              </div>
              <div className="ccl-gap-note">
                <strong>Known gap:</strong> Clauses 4-10 (the management-system
                requirements -- context, leadership, planning, support,
                operation, performance evaluation, improvement) are not yet
                authored anywhere in the library. Only Annex A exists today.
                This page will not claim clause coverage it doesn't have.
              </div>
            </section>
          )}
        </div>
      </main>
    </div>
  );
}
