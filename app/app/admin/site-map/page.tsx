"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ExternalLink, Map, Search, ShieldCheck } from "lucide-react";
import WorkspaceSwitcher from "@/components/workspace-switcher";
import AdminAccountFooter from "@/components/admin-account-footer";
import "./styles.css";

type Coverage = "Primary admin menu" | "Primary workspace menu" | "Contextual link" | "Restricted/context only" | "Sitemap only";
type Kind = "Page" | "Record page" | "Alias" | "Redirect" | "Restricted" | "Proxy";
type Entry = { title: string; pattern: string; href: string; family: string; style: keyof typeof STYLE; coverage: Coverage; kind: Kind };

const STYLE = {
  "admin-shell": { label: "Admin shell", source: "app/lib/admin/shell.cjs", note: "Shared administration header, menu and SOC 2 reference language." },
  "ccl-reference": { label: "CCL reference", source: "app/components/ccl-shared.css", note: "Framework implementation workspaces. SOC 2 remains the protected reference." },
  "ccf-catalogue": { label: "CCF catalogue", source: "app/app/admin/ccf/catalog/styles.css", note: "Source catalogue-specific three-column layout." },
  "product-plan": { label: "Product plan", source: "app/app/admin/product-plan/styles.css", note: "Internal planning document and delivery tracker." },
  "site-map": { label: "Sitemap audit", source: "app/app/admin/site-map/styles.css", note: "Compact route and design-governance register based on the admin reference language." },
  "core-app": { label: "Core application", source: "app/app/globals.css + app/components/Nav.tsx", note: "Original application shell and customer navigation." },
  dashboard: { label: "Dashboard alignment", source: "app/app/dashboard/dashboard-standard.css", note: "Core shell with scoped SOC 2-aligned content styling." },
  programme: { label: "Programme", source: "app/app/programme/styles.css", note: "Programme, projects and My Work production wireframe family." },
  risk: { label: "Risk management", source: "app/app/risk-management/styles.css + foundation.css", note: "Risk portfolio, setup, methodology, record and decision family." },
  "third-party": { label: "Third parties", source: "app/app/third-parties/third-parties.css", note: "Vendor, customer, assessment and questionnaire family." },
  prototype: { label: "Legacy prototype", source: "Route-local CSS", note: "Earlier .html-compatible production prototype or alias." },
  "control-library": { label: "Control library", source: "app/app/control-library.html/page.tsx", note: "Self-contained CCL catalogue and framework inventory." },
  "design-document": { label: "Design document", source: "app/app/global-admin/design-standard/route.ts", note: "Restricted, server-rendered design reference." },
  proxy: { label: "Proxied application", source: "app/lib/connector-broker", note: "Connector portal supplied through the GRC route." },
} as const;

const previouslyUnlinked = new Set([
  "/admin/connector-library", "/check.html", "/compliance/ropa", "/compliance/soa", "/compliance/tabletop",
  "/control-library.html", "/control-library", "/controls.html", "/controls", "/documents/:id", "/documents/new", "/finding.html",
  "/frameworks/cis-controls", "/frameworks/eu-cra", "/frameworks/gdpr", "/frameworks/hipaa", "/frameworks/hitrust",
  "/frameworks/iec-62443", "/frameworks/iso-27001", "/frameworks/iso-27019", "/frameworks/it-grundschutz",
  "/frameworks/nis2", "/frameworks/nist-csf", "/frameworks/soc-2", "/frameworks/vda-isa", "/my-work.html", "/onboarding",
  "/programme.html", "/programme/project", "/questionnaire/:id", "/risk-decision.html", "/risk-decision", "/risk-management.html",
  "/risk-management/authorities", "/risk-management/categories", "/risk-management/criteria", "/risk-management/methodologies",
  "/risk-management/review-rules", "/risk-management/risks/r-031/history", "/risk-management/risks/r-031/monitoring",
  "/risk-methodologies.html", "/risk.html", "/task.html", "/templates/:slug", "/third-parties/vendors/cloud-desk/onboarding",
  "/third-parties/vendors/new", "/third-party-assessments.html", "/third-party-risks.html", "/vendor/:token", "/vendor/register", "/vendors",
]);

const primaryAdmin = new Set(["/admin", "/admin/site-map", "/admin/ccf/catalog", "/admin/ccl/common", "/admin/ccl/gdpr", "/admin/ccl/iso-27001", "/admin/ccl/soc2", "/admin/engagement-templates", "/admin/product-plan", "/admin/risk-management/*"]);
const primaryWorkspace = new Set(["/dashboard", "/questionnaire", "/templates", "/documents", "/risk-workspace/*", "/settings/team", "/compliance", "/compliance/connectors", "/compliance/personnel"]);

const route = (title: string, pattern: string, href = pattern, kind: Kind = pattern.includes(":") || pattern.includes("*") ? "Record page" : "Page") => ({ title, pattern, href, kind });
const group = (family: string, style: keyof typeof STYLE, rows: ReturnType<typeof route>[], defaultCoverage: Coverage = "Contextual link"): Entry[] => rows.map(item => ({
  ...item, family, style,
  coverage: primaryAdmin.has(item.pattern) ? "Primary admin menu" : primaryWorkspace.has(item.pattern) ? "Primary workspace menu" : previouslyUnlinked.has(item.pattern) ? "Sitemap only" : defaultCoverage,
}));

const ENTRIES: Entry[] = [
  ...group("Administration", "admin-shell", [
    route("Admin home", "/admin"), route("Site map", "/admin/site-map"), route("Common tasks and controls", "/admin/ccl/common"),
    route("ISO 27001 CCL", "/admin/ccl/iso-27001"), route("SOC 2 CCL", "/admin/ccl/soc2"), route("GDPR CCL", "/admin/ccl/gdpr"),
    route("Connector library redirect", "/admin/connector-library", "/admin/connector-library", "Redirect"), route("Engagement templates", "/admin/engagement-templates"),
    route("Admin risk management", "/admin/risk-management/*", "/admin/risk-management"),
  ]),
  ...group("Administration", "ccf-catalogue", [route("CCF source catalogue", "/admin/ccf/catalog")]),
  ...group("Administration", "product-plan", [route("Product plan", "/admin/product-plan")]),
  ...group("Administration", "design-document", [route("Global design standard", "/global-admin/design-standard", "/global-admin/design-standard", "Restricted")], "Restricted/context only"),
  ...group("Core workspace", "core-app", [
    route("Application entry", "/"), route("Onboarding", "/onboarding"), route("Assessments", "/questionnaire"),
    route("Assessment record", "/questionnaire/:id", "/questionnaire/Q-026"), route("Templates", "/templates"),
    route("Template record", "/templates/:slug", "/templates/iso-27001"), route("Documents", "/documents"),
    route("Document record", "/documents/:id", "/documents/DOC-001"), route("New document", "/documents/new"), route("Team settings", "/settings/team"),
  ]),
  ...group("Core workspace", "dashboard", [route("Dashboard", "/dashboard")]),
  ...group("Compliance", "core-app", [
    route("Compliance standards", "/compliance"), route("Framework workspace", "/compliance/:frameworkId", "/compliance/iso-27001"),
    route("Generate framework work", "/compliance/:frameworkId/generate", "/compliance/iso-27001/generate"), route("Connectors", "/compliance/connectors"),
    route("Personnel", "/compliance/personnel"), route("Records of processing", "/compliance/ropa"), route("Statement of Applicability", "/compliance/soa"),
    route("Tabletop exercise", "/compliance/tabletop"),
  ]),
  ...group("Programme", "programme", [
    route("My Work", "/my-work"), route("My Work legacy alias", "/my-work.html", "/my-work.html", "Alias"), route("Programme", "/programme"),
    route("Programme legacy alias", "/programme.html", "/programme.html", "Alias"), route("Project workspace", "/programme/project"),
  ]),
  ...group("Risk management", "risk", [
    route("Risk management", "/risk-management"), route("Risk setup", "/risk-management/setup"), route("Risk authorities", "/risk-management/authorities"),
    route("Risk categories", "/risk-management/categories"), route("Risk criteria", "/risk-management/criteria"), route("Risk import", "/risk-management/import"),
    route("Risk library", "/risk-management/library"), route("Methodologies", "/risk-management/methodologies"), route("New methodology", "/risk-management/methodologies/new"),
    route("Methodology RM-001", "/risk-management/methodologies/rm-001"), route("Methodology history", "/risk-management/methodologies/rm-001/history"),
    route("Risk registers", "/risk-management/registers"), route("Risk reports", "/risk-management/reports"), route("Review rules", "/risk-management/review-rules"),
    route("Risk reviews", "/risk-management/reviews"), route("New risk", "/risk-management/risks/new"), route("Risk R-031", "/risk-management/risks/r-031"),
    route("Risk acceptance", "/risk-management/risks/r-031/acceptance"), route("Risk assessment", "/risk-management/risks/r-031/assessment"),
    route("Risk history", "/risk-management/risks/r-031/history"), route("Risk monitoring", "/risk-management/risks/r-031/monitoring"),
    route("Risk treatment", "/risk-management/risks/r-031/treatment"), route("Risk snapshots", "/risk-management/snapshots"),
    route("Risk methodology setting", "/settings/risk-methodology"),
  ]),
  ...group("Risk management", "prototype", [
    route("Risk portfolio legacy page", "/risk-management.html", "/risk-management.html", "Alias"), route("Risk workspace legacy page", "/risk.html", "/risk.html", "Alias"),
    route("Risk decision", "/risk-decision"), route("Risk decision legacy alias", "/risk-decision.html", "/risk-decision.html", "Alias"),
    route("Risk methodologies", "/risk-methodologies"), route("Risk methodologies legacy alias", "/risk-methodologies.html", "/risk-methodologies.html", "Alias"),
  ]),
  ...group("Risk management", "admin-shell", [route("Tenant risk service", "/risk-workspace/*", "/risk-workspace")]),
  ...group("Third parties", "third-party", [
    route("Third parties", "/third-parties"), route("Third-party setup", "/third-parties/setup"), route("Agreements", "/third-parties/agreements"),
    route("Assessments", "/third-parties/assessments"), route("New assessment profile", "/third-parties/assessments/new"),
    route("New assessment roles", "/third-parties/assessments/new/roles"), route("New assessment review", "/third-parties/assessments/new/review"),
    route("Assessment TPA-026", "/third-parties/assessments/tpa-026"), route("Assessment decision", "/third-parties/assessments/tpa-026/decision"),
    route("Evidence EV-104", "/third-parties/evidence/ev-104"), route("Monitoring", "/third-parties/monitoring"), route("Reassessments", "/third-parties/reassessments"),
    route("Third-party risks", "/third-parties/risks"), route("Questionnaire Q-026", "/third-parties/questionnaires/q-026"),
    route("Questionnaire templates", "/third-parties/questionnaires/templates"), route("Vendor portal", "/third-parties/portal"),
    route("Vendor portal evidence", "/third-parties/portal/evidence"), route("Vendor portal members", "/third-parties/portal/members"),
    route("Vendor portal profile", "/third-parties/portal/profile"), route("New vendor", "/third-parties/vendors/new"),
    route("CloudDesk onboarding", "/third-parties/vendors/cloud-desk/onboarding"),
  ]),
  ...group("Third parties", "prototype", [
    route("TPA legacy page", "/third-party-assessments.html", "/third-party-assessments.html", "Alias"),
    route("Third-party risk legacy page", "/third-party-risks.html", "/third-party-risks.html", "Alias"), route("Legacy vendors", "/vendors"),
    route("Vendor registration", "/vendor/register"), route("Vendor invitation", "/vendor/:token", "/vendor/example-token", "Restricted"),
  ]),
  ...group("Controls and checks", "prototype", [
    route("Controls", "/controls"), route("Controls legacy alias", "/controls.html", "/controls.html", "Alias"), route("Control implementation", "/control-implementation.html"),
    route("Automated check", "/check.html"), route("Finding", "/finding.html"), route("Task", "/task.html"),
  ]),
  ...group("Control library", "control-library", [
    route("Control library", "/control-library.html"), route("Retired control-library route", "/control-library", "/admin/ccl/common", "Redirect"),
    route("CIS Controls", "/frameworks/cis-controls"), route("EU CRA", "/frameworks/eu-cra"), route("GDPR", "/frameworks/gdpr"),
    route("HIPAA", "/frameworks/hipaa"), route("HITRUST", "/frameworks/hitrust"), route("IEC 62443", "/frameworks/iec-62443"),
    route("ISO 27001", "/frameworks/iso-27001"), route("ISO 27019", "/frameworks/iso-27019"), route("IT-Grundschutz", "/frameworks/it-grundschutz"),
    route("NIS2", "/frameworks/nis2"), route("NIST CSF", "/frameworks/nist-csf"), route("SOC 2", "/frameworks/soc-2"), route("VDA ISA", "/frameworks/vda-isa"),
  ]),
  ...group("Connectors", "proxy", [route("Connector portal", "/connectors/*", "/connectors", "Proxy")]),
];

export default function SiteMapPage() {
  const [query, setQuery] = useState("");
  const [style, setStyle] = useState("all");
  const [coverage, setCoverage] = useState("all");
  const visible = useMemo(() => ENTRIES.filter(item => {
    const q = query.trim().toLowerCase();
    return (!q || `${item.title} ${item.pattern} ${item.family} ${STYLE[item.style].label}`.toLowerCase().includes(q))
      && (style === "all" || item.style === style)
      && (coverage === "all" || (coverage === "sitemap" ? item.coverage === "Sitemap only" : item.coverage === coverage));
  }), [query, style, coverage]);
  const styleCounts = useMemo(() => Object.keys(STYLE).map(key => ({ key, count: ENTRIES.filter(item => item.style === key).length })), []);

  return <div className="map-app">
    <aside className="map-sidebar">
      <Link className="map-brand" href="/admin"><span><ShieldCheck size={19}/></span><strong>PRVIS</strong></Link>
      <WorkspaceSwitcher name="PRVIS Administration" label="Internal administrative workspace" mode="internal-administrative" />
      <nav aria-label="Administration">
        <p>Administration</p><a href="/admin">Admin home</a>
        <details open><summary>CCL</summary><a href="/admin/ccl/common">Common tasks and controls</a><a href="/admin/ccl/iso-27001">ISO 27001</a><a href="/admin/ccl/soc2">SOC 2</a><a href="/admin/ccl/gdpr">GDPR</a><a href="/admin/ccf/catalog">Source catalogue</a></details>
        <a href="/admin/risk-management">Risk Management</a><p>Administration tools</p><a href="/admin/engagement-templates">Engagement templates</a><a className="active" href="/admin/site-map">Site map</a><a href="/admin/product-plan">Product plan</a>
      </nav><AdminAccountFooter />
    </aside>
    <main className="map-main">
      <header className="map-topbar"><span>GRC / Admin / <strong>Site map</strong></span><em>Route audit · 27 Sep 2026</em></header>
      <div className="map-content">
        <header className="map-heading"><p>ADMINISTRATION · ROUTE GOVERNANCE</p><h1>GRC site map</h1><span>Every user-interface route, its design family and its verified navigation coverage.</span></header>
        <section className="map-summary"><article><strong>{ENTRIES.length}</strong><span>UI routes catalogued</span></article><article><strong>{ENTRIES.length}</strong><span>Linked from this sitemap</span></article><article className="warning"><strong>{previouslyUnlinked.size}</strong><span>Previously without verified inbound link</span></article><article><strong>{Object.keys(STYLE).length}</strong><span>Style families in use</span></article></section>
        <div className="map-note"><strong>How to read this:</strong> “Sitemap only” means the audit found no verified absolute inbound link before this page. Record, invitation and proxy routes should remain contextual; they do not belong in the primary menu.</div>
        <section className="map-register">
          <header><div><h2>Page register</h2><p>{visible.length} of {ENTRIES.length} routes</p></div></header>
          <div className="map-filters"><label><Search size={14}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search page, route or style"/></label><select value={style} onChange={e=>setStyle(e.target.value)}><option value="all">All styles</option>{Object.entries(STYLE).map(([key,value])=><option key={key} value={key}>{value.label}</option>)}</select><select value={coverage} onChange={e=>setCoverage(e.target.value)}><option value="all">All navigation coverage</option><option value="Primary admin menu">Primary admin menu</option><option value="Primary workspace menu">Primary workspace menu</option><option value="Contextual link">Contextual link</option><option value="Restricted/context only">Restricted/context only</option><option value="sitemap">Sitemap only</option></select></div>
          <div className="map-table"><div className="map-row map-head"><span>Page</span><span>Route</span><span>Module</span><span>Style</span><span>Entry coverage</span><span></span></div>{visible.map(item=><div className="map-row" key={`${item.pattern}-${item.title}`}><span><strong>{item.title}</strong><small>{item.kind}</small></span><code>{item.pattern}</code><span>{item.family}</span><span><i className={`style-dot style-${item.style}`}/>{STYLE[item.style].label}</span><span><em className={item.coverage === "Sitemap only" ? "coverage missing" : "coverage"}>{item.coverage}</em></span><a href={item.href} target="_blank" rel="noreferrer" aria-label={`Open ${item.title}`}><ExternalLink size={13}/></a></div>)}</div>
        </section>
      </div>
    </main>
    <aside className="map-context"><header><Map size={15}/><div><span>STYLE REGISTER</span><strong>Design families</strong></div></header><div className="map-context-body">{styleCounts.filter(item=>item.count).map(({key,count})=>{const item=STYLE[key as keyof typeof STYLE];return <section key={key}><div><i className={`style-dot style-${key}`}/><strong>{item.label}</strong><em>{count}</em></div><code>{item.source}</code><p>{item.note}</p></section>})}</div></aside>
  </div>;
}
