"use client";

import "../../../check.html/shared.css";
import "../../third-parties.css";
import { FileCheck2, Search, ShieldCheck } from "lucide-react";
import { ThirdPartySidebar } from "@/components/third-party-shell";

const evidence = [
  [
    "CloudDesk-SOC2-Type-II-2026.pdf",
    "v1 · valid to 30 Jun 2027",
    "Approved for 2 requests",
  ],
  [
    "CloudDesk-ISO27001-Certificate.pdf",
    "v2 · valid to 18 Apr 2027",
    "Approved for 3 requests",
  ],
  [
    "Recovery-Test-Summary-2026.pdf",
    "v1 · reviewed 14 Aug 2026",
    "Restricted · approval required",
  ],
];

export default function VendorEvidencePage() {
  return (
    <div className="prvis-app tp-app">
      <ThirdPartySidebar portal portalActive="evidence" />
      <main className="programme-main">
        <header className="workspace-topbar" />
        <div className="programme-content tp-content portal-library">
          <section className="tp-title">
            <div>
              <h1>Approved evidence</h1>
              <p>
                Evidence CloudDesk may reuse across authorised customer
                requests.
              </p>
            </div>
          </section>
          <section className="tp-register">
            <header>
              <div>
                <h2>Evidence library</h2>
                <p>
                  Validity, version and sharing restrictions remain visible
                  before reuse.
                </p>
              </div>
              <label className="portal-search">
                <Search size={13} />
                <input placeholder="Search evidence" />
              </label>
            </header>
            <div className="portal-evidence-list">
              {evidence.map(([name, meta, use]) => (
                <button key={name}>
                  <FileCheck2 size={15} />
                  <span>
                    <strong>{name}</strong>
                    <small>{meta}</small>
                  </span>
                  <em>{use}</em>
                </button>
              ))}
            </div>
          </section>
        </div>
      </main>
      <aside className="context-pane tp-context">
        <div className="context-utility-bar" />
        <div className="context-top">
          <p>EVIDENCE GOVERNANCE</p>
          <h2>Controlled reuse</h2>
          <span>CloudDesk organisation workspace</span>
        </div>
        <div className="context-body">
          <section>
            <small>Rule</small>
            <p>
              Evidence is shared only when CloudDesk approves the customer,
              purpose and validity period.
            </p>
          </section>
          <section>
            <small>Current assurance</small>
            <div className="required-fields">
              <div>
                <span className="available">
                  <ShieldCheck size={12} />
                </span>
                <p>
                  <strong>2 assurance documents</strong>
                  <small>Current and reusable</small>
                </p>
              </div>
            </div>
          </section>
        </div>
      </aside>
    </div>
  );
}
