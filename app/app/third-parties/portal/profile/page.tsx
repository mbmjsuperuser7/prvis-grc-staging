"use client";

import "../../../check.html/shared.css";
import "../../third-parties.css";
import { CheckCircle2 } from "lucide-react";
import { ThirdPartySidebar } from "@/components/third-party-shell";
import { InlineEditField } from "@/components/inline-edit-field";

const fields = [
  ["Legal name", "CloudDesk GmbH"],
  ["Primary service", "Customer support platform"],
  ["Headquarters", "Berlin, Germany"],
  ["Security contact", "security@clouddesk.com"],
  ["Privacy contact", "privacy@clouddesk.com"],
  ["Service regions", "European Union · United States"],
];

export default function VendorProfilePage() {
  return (
    <div className="prvis-app tp-app">
      <ThirdPartySidebar portal portalActive="profile" />
      <main className="programme-main">
        <header className="workspace-topbar" />
        <div className="programme-content tp-content portal-library">
          <section className="tp-title">
            <div>
              <h1>Organisation profile</h1>
              <p>
                Reusable organisation and service information supplied to
                customer assessments.
              </p>
            </div>
          </section>
          <section className="vendor-form-section">
            <header>
              <div>
                <h2>CloudDesk</h2>
                <p>
                  Hover over a field to edit it. Changes require saving before
                  they are used in a questionnaire.
                </p>
              </div>
            </header>
            <div className="setup-fields portal-profile-fields">
              {fields.map(([label, value]) => (
                <div key={label}>
                  <span>
                    <small>{label}</small>
                    <InlineEditField value={value} />
                  </span>
                </div>
              ))}
            </div>
            <footer className="section-actions">
              <button>Cancel</button>
              <button className="save-section">Save profile</button>
            </footer>
          </section>
        </div>
      </main>
      <aside className="context-pane tp-context">
        <div className="context-utility-bar" />
        <div className="context-top">
          <p>PROFILE COMPLETENESS</p>
          <h2>Ready to reuse</h2>
          <span>Reviewed 2 September 2026</span>
        </div>
        <div className="context-body">
          <section>
            <small>Required information</small>
            <div className="required-fields">
              <div>
                <span className="available">
                  <CheckCircle2 size={12} />
                </span>
                <p>
                  <strong>Organisation identity</strong>
                  <small>Available</small>
                </p>
              </div>
              <div>
                <span className="available">
                  <CheckCircle2 size={12} />
                </span>
                <p>
                  <strong>Security and privacy contacts</strong>
                  <small>Available</small>
                </p>
              </div>
            </div>
          </section>
        </div>
      </aside>
    </div>
  );
}
