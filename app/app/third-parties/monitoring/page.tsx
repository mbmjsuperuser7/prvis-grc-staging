"use client";

import "../../check.html/shared.css";
import "../third-parties.css";
import { useState } from "react";
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  Clock3,
  FileWarning,
  Link2,
  MessageSquare,
  ShieldAlert,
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

type Signal = {
  id: string;
  vendor: string;
  signal: string;
  source: string;
  severity: "High" | "Moderate" | "Low";
  status: "Action required" | "Reviewing" | "Monitoring" | "Closed";
  owner: string;
  observed: string;
  next: string;
  risk: string;
  detail: string;
  available: string[];
  missing: string[];
};
const signals: Signal[] = [
  {
    id: "TPM-041",
    vendor: "CloudDesk",
    signal: "SOC 2 report has expired",
    source: "Assurance expiry",
    severity: "High",
    status: "Action required",
    owner: "Daniel Weber",
    observed: "5 Sep 2026",
    next: "Request current report · 12 Sep",
    risk: "TPR-031",
    detail:
      "The assurance report used in the latest assessment is outside its approved validity period. The risk rating is not changed automatically; the risk owner must review the impact.",
    available: [
      "Previous report and scope",
      "Linked assessment TPA-026",
      "Named risk owner",
    ],
    missing: ["Current assurance report", "Owner impact review"],
  },
  {
    id: "TPM-038",
    vendor: "Amazon Web Services",
    signal: "Customer recovery test is due",
    source: "Scheduled control",
    severity: "Moderate",
    status: "Monitoring",
    owner: "Lena Hoffmann",
    observed: "1 Sep 2026",
    next: "Run recovery test · 15 Dec",
    risk: "TPR-018",
    detail:
      "Provider assurance remains current. Acme must demonstrate its own recovery responsibilities for the hosted workload.",
    available: ["AWS assurance package", "Shared-responsibility map"],
    missing: ["2026 customer recovery-test result"],
  },
  {
    id: "TPM-035",
    vendor: "Vercel",
    signal: "Subprocessor list changed",
    source: "Vendor notice",
    severity: "Moderate",
    status: "Reviewing",
    owner: "Aisha Khan",
    observed: "28 Aug 2026",
    next: "Complete impact review · 20 Sep",
    risk: "TPR-019",
    detail:
      "A vendor notice identified a change to the service subprocessor list. Applicability and data-location impact are under review.",
    available: ["Change notice", "Current data flow"],
    missing: ["Privacy-owner conclusion"],
  },
  {
    id: "TPM-029",
    vendor: "Microsoft Azure",
    signal: "Certificate scope verified",
    source: "Assurance monitoring",
    severity: "Low",
    status: "Closed",
    owner: "Jonas Keller",
    observed: "4 Aug 2026",
    next: "Annual review · 4 Feb 2027",
    risk: "No new risk",
    detail:
      "The renewed certificate was verified against the services and locations used by Acme.",
    available: ["Certificate", "Scope verification"],
    missing: [],
  },
];
const segments: ListSegment<Signal>[] = [
  { key: "open", label: "Open", match: (s) => s.status !== "Closed" },
  {
    key: "action",
    label: "Action required",
    match: (s) => s.status === "Action required",
  },
  { key: "all", label: "All", match: () => true },
];
const facets: ListFacet<Signal>[] = [
  { key: "status", label: "Status", pinned: true, values: (s) => [s.status] },
  {
    key: "severity",
    label: "Priority",
    pinned: true,
    values: (s) => [s.severity],
  },
  { key: "vendor", label: "Vendor", pinned: true, values: (s) => [s.vendor] },
  { key: "source", label: "Source", values: (s) => [s.source] },
  { key: "owner", label: "Owner", values: (s) => [s.owner] },
];
const columns: ListColumn<Signal>[] = [
  {
    key: "signal",
    label: "Monitoring item",
    preset: "compact",
    className: "minmax(220px,1.6fr)",
    sortValue: (s) => s.signal,
    render: (s) => (
      <span className="tp-name">
        <strong>{s.signal}</strong>
        <small>
          {s.id} · observed {s.observed}
        </small>
      </span>
    ),
  },
  {
    key: "vendor",
    label: "Vendor",
    preset: "compact",
    className: "120px",
    sortValue: (s) => s.vendor,
    render: (s) => <span className="tp-owner">{s.vendor}</span>,
  },
  {
    key: "source",
    label: "Source",
    preset: "comfortable",
    className: "115px",
    render: (s) => <span className="tp-owner">{s.source}</span>,
  },
  {
    key: "severity",
    label: "Priority",
    preset: "compact",
    className: "78px",
    render: (s) => (
      <span className={`tp-tier ${s.severity.toLowerCase()}`}>
        <i />
        {s.severity}
      </span>
    ),
  },
  {
    key: "status",
    label: "Status",
    preset: "compact",
    className: "112px",
    render: (s) => (
      <span
        className={`tp-status ${s.status.toLowerCase().replaceAll(" ", "-")}`}
      >
        <i />
        {s.status}
      </span>
    ),
  },
  {
    key: "owner",
    label: "Owner",
    preset: "detailed",
    className: "105px",
    render: (s) => <span className="tp-owner">{s.owner}</span>,
  },
  {
    key: "next",
    label: "Next action",
    preset: "comfortable",
    className: "145px",
    render: (s) => (
      <span className="tp-progress">
        <strong>{s.next.split(" · ")[0]}</strong>
        <small>{s.next.split(" · ")[1]}</small>
      </span>
    ),
  },
];

export default function MonitoringPage() {
  const [selectedId, setSelectedId] = useState("TPM-041");
  const selected = signals.find((s) => s.id === selectedId) ?? signals[0];
  return (
    <div className="prvis-app tp-app">
      <ThirdPartySidebar />
      <main className="programme-main">
        <header className="workspace-topbar" />
        <div className="programme-content tp-content">
          <section className="tp-title">
            <div>
              <h1>Third-party monitoring</h1>
              <p>
                Changes that may affect an assessment, control or risk decision.
              </p>
            </div>
          </section>
          <ThirdPartyNav active="monitoring" />
          <section className="tp-summary">
            <div>
              <Activity size={14} />
              <span>
                <small>Open monitoring items</small>
                <strong>3</strong>
              </span>
            </div>
            <div>
              <ShieldAlert size={14} />
              <span>
                <small>Action required</small>
                <strong>1</strong>
              </span>
            </div>
            <div>
              <Clock3 size={14} />
              <span>
                <small>Reviews due in 30 days</small>
                <strong>2</strong>
              </span>
            </div>
            <div>
              <FileWarning size={14} />
              <span>
                <small>Assurance expiring</small>
                <strong>1</strong>
              </span>
            </div>
          </section>
          <section className="tp-register">
            <header>
              <div>
                <h2>Monitoring register</h2>
                <p>
                  Connector, vendor-notice and scheduled-review signals. A
                  signal creates work; it does not silently change a risk
                  decision.
                </p>
              </div>
            </header>
            <EntityListView
              rows={signals}
              segments={segments}
              facets={facets}
              columns={columns}
              selectedId={selected.id}
              onSelect={(s) => setSelectedId(s.id)}
              searchText={(s) =>
                [s.id, s.vendor, s.signal, s.source, s.status, s.owner].join(
                  " ",
                )
              }
              defaultSegment="open"
              noun="monitoring items"
              searchPlaceholder="Search monitoring items"
            />
          </section>
        </div>
      </main>
      <aside className="context-pane tp-context">
        <div className="context-utility-bar" />
        <div className="context-top">
          <p>MONITORING ITEM</p>
          <span
            className={`status-pill ${selected.status.toLowerCase().replaceAll(" ", "-")}`}
          >
            {selected.status}
          </span>
          <h2>{selected.signal}</h2>
          <span>
            {selected.id} · {selected.vendor}
          </span>
        </div>
        <div className="context-body">
          <section>
            <small>What changed</small>
            <p>{selected.detail}</p>
          </section>
          <section>
            <small>Routing</small>
            <dl>
              <div>
                <dt>Source</dt>
                <dd>{selected.source}</dd>
              </div>
              <div>
                <dt>Owner</dt>
                <dd>{selected.owner}</dd>
              </div>
              <div>
                <dt>Priority</dt>
                <dd>{selected.severity}</dd>
              </div>
              <div>
                <dt>Next action</dt>
                <dd>{selected.next}</dd>
              </div>
            </dl>
          </section>
          <section>
            <small>Risk connection</small>
            <div className="tp-enterprise-link">
              <Link2 size={12} />
              <div>
                <strong>{selected.risk}</strong>
                <span>
                  The organisation&apos;s approved risk methodology governs any
                  reassessment.
                </span>
              </div>
              <a href="/third-parties/risks">Open</a>
            </div>
          </section>
          <section>
            <small>Record completeness</small>
            <div className="required-fields">
              {selected.available.map((item) => (
                <div key={item}>
                  <span className="available">
                    <CheckCircle2 size={12} />
                  </span>
                  <p>
                    <strong>{item}</strong>
                    <small>Available</small>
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
                    <small>Required</small>
                  </p>
                </div>
              ))}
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
            href={
              selected.risk.startsWith("TPR")
                ? "/third-parties/risks"
                : "/third-parties/assessments"
            }
          >
            Open related record <ArrowRight size={11} />
          </a>
        </div>
      </aside>
    </div>
  );
}
