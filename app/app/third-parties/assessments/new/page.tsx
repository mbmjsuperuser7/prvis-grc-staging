"use client";

import "../../../check.html/shared.css";
import "../../third-parties.css";
import "./styles.css";
import "./profile.css";
import { useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  CircleHelp,
  Info,
  Link2,
  Save,
  Settings,
  ShieldCheck,
  TriangleAlert,
} from "lucide-react";

const nav = [
  "Home",
  "My work",
  "Programmes",
  "Standards",
  "Controls & checks",
  "Risk management",
  "Third parties",
  "Audits",
  "Trust Centre",
];

export default function NewAssessmentProfilePage() {
  const [dirty, setDirty] = useState(false);
  const [saved, setSaved] = useState(false);
  const change = () => {
    setDirty(true);
    setSaved(false);
  };
  return (
    <div className="prvis-app tp-app">
      <aside className="prvis-sidebar">
        <div className="prvis-brand">
          <span className="prvis-mark">
            <ShieldCheck size={18} />
          </span>
          <strong>PRVIS</strong>
        </div>
        <button className="org-switch">
          <span>AC</span>
          <div>
            <strong>Acme Cloud</strong>
            <small>Customer workspace</small>
          </div>
          <ChevronDown size={15} />
        </button>
        <nav>
          <p>Workspace</p>
          {nav.map((label) => (
            <a
              href={
                label === "My work"
                  ? "/my-work.html"
                  : label === "Programmes"
                    ? "/programme.html"
                    : label === "Controls & checks"
                      ? "/controls.html"
                      : label === "Risk management"
                        ? "/risk-management"
                        : label === "Third parties"
                          ? "/third-parties"
                          : "#"
              }
              className={label === "Third parties" ? "active" : ""}
              key={label}
            >
              <span>{label}</span>
            </a>
          ))}
        </nav>
        <div className="side-bottom">
          <a href="#">
            <CircleHelp size={16} />
            Help & guidance
          </a>
          <a href="#">
            <Settings size={16} />
            Settings
          </a>
          <div className="signed-user">
            <span>MC</span>
            <div>
              <strong>Maria Chen</strong>
              <small>Programme owner</small>
            </div>
            <ChevronDown size={14} />
          </div>
        </div>
      </aside>
      <main className="programme-main">
        <header className="workspace-topbar" />
        <div className="programme-content assignment-content">
          <section className="assignment-heading">
            <div>
              <p>THIRD-PARTY ASSESSMENT · DRAFT</p>
              <h1>Vendor profile and service scope</h1>
              <span>
                This information determines the assessment depth, questionnaire
                and initial risk guidance.
              </span>
            </div>
            <a href="/third-parties/assessments">Save and exit</a>
          </section>
          <ol className="assignment-steps">
            <li className="active">
              <i>1</i>
              <span>Vendor and service</span>
            </li>
            <li>
              <i>2</i>
              <span>Contacts and roles</span>
            </li>
            <li>
              <i>3</i>
              <span>Questionnaire</span>
            </li>
            <li>
              <i>4</i>
              <span>Review and send</span>
            </li>
          </ol>
          <section className="assignment-section profile-section">
            <header>
              <div>
                <h2>Vendor organisation</h2>
                <p>
                  Identify the legal organisation that is responsible for
                  providing the service.
                </p>
              </div>
            </header>
            <div className="profile-grid">
              <label>
                <span>Legal organisation name</span>
                <input defaultValue="CloudDesk GmbH" onChange={change} />
                <small>
                  Use the contracting entity, not only the product name.
                </small>
              </label>
              <label>
                <span>Trading or product name</span>
                <input defaultValue="CloudDesk" onChange={change} />
                <small>
                  Name used internally and in the relationship register.
                </small>
              </label>
              <label>
                <span>Corporate domain</span>
                <input defaultValue="clouddesk.com" onChange={change} />
                <small>
                  Used to validate vendor-member work email addresses.
                </small>
              </label>
              <label>
                <span>Headquarters country</span>
                <select defaultValue="Germany" onChange={change}>
                  <option>Germany</option>
                  <option>Netherlands</option>
                  <option>United States</option>
                  <option>United Kingdom</option>
                </select>
                <small>
                  Supports jurisdiction and data-transfer questions.
                </small>
              </label>
              <label>
                <span>Vendor type</span>
                <select defaultValue="SaaS provider" onChange={change}>
                  <option>Cloud infrastructure provider</option>
                  <option>SaaS provider</option>
                  <option>Professional services</option>
                  <option>Data processor</option>
                  <option>Hardware or OT supplier</option>
                  <option>Other</option>
                </select>
                <small>Select the closest operating relationship.</small>
              </label>
              <label>
                <span>Industry</span>
                <select
                  defaultValue="Software and cloud services"
                  onChange={change}
                >
                  <option>Software and cloud services</option>
                  <option>Financial services</option>
                  <option>Healthcare</option>
                  <option>Manufacturing</option>
                  <option>Telecommunications</option>
                  <option>Other</option>
                </select>
                <small>
                  Used only where sector-specific questions are relevant.
                </small>
              </label>
            </div>
          </section>
          <section className="assignment-section profile-section">
            <header>
              <div>
                <h2>Service used by Acme Cloud</h2>
                <p>
                  Describe the actual use case. Vendor reputation does not
                  replace this assessment.
                </p>
              </div>
            </header>
            <div className="profile-grid">
              <label className="wide">
                <span>Service or product being used</span>
                <input
                  defaultValue="Customer support platform"
                  onChange={change}
                />
                <small>
                  State the specific service included in this assessment.
                </small>
              </label>
              <label>
                <span>Customer service owner</span>
                <input defaultValue="Aisha Khan" onChange={change} />
                <small>Person accountable for operating the service.</small>
              </label>
              <label>
                <span>Customer business owner</span>
                <input defaultValue="Daniel Weber" onChange={change} />
                <small>Person accountable for the business dependency.</small>
              </label>
              <label>
                <span>Service model</span>
                <select defaultValue="Vendor-hosted SaaS" onChange={change}>
                  <option>Vendor-hosted SaaS</option>
                  <option>Customer cloud subscription</option>
                  <option>Managed service</option>
                  <option>On-premises product</option>
                  <option>Hybrid service</option>
                </select>
                <small>Determines which party operates each safeguard.</small>
              </label>
              <label>
                <span>Known hosting providers</span>
                <input defaultValue="AWS and Vercel" onChange={change} />
                <small>Include material fourth parties where known.</small>
              </label>
              <label>
                <span>Information handled</span>
                <select
                  defaultValue="Customer contact and support records"
                  onChange={change}
                >
                  <option>Customer contact and support records</option>
                  <option>Employee information</option>
                  <option>Payment information</option>
                  <option>Operational telemetry</option>
                  <option>No sensitive information</option>
                </select>
                <small>Select the highest relevant information category.</small>
              </label>
              <label>
                <span>Geographic processing</span>
                <input defaultValue="European Union" onChange={change} />
                <small>
                  Where information is stored, processed or supported.
                </small>
              </label>
            </div>
          </section>
          <section className="assignment-section profile-section">
            <header>
              <div>
                <h2>Connectivity and dependency</h2>
                <p>
                  Select how the service connects to Acme and what would happen
                  if it failed.
                </p>
              </div>
            </header>
            <div className="profile-grid">
              <label>
                <span>Application access</span>
                <select defaultValue="Web application" onChange={change}>
                  <option>Web application</option>
                  <option>Desktop application</option>
                  <option>Local agent</option>
                  <option>Network appliance</option>
                  <option>OT integration</option>
                </select>
                <small>
                  Primary method employees or systems use to access it.
                </small>
              </label>
              <label>
                <span>Authentication</span>
                <select
                  defaultValue="SSO with local emergency accounts"
                  onChange={change}
                >
                  <option>SSO only</option>
                  <option>SSO with local emergency accounts</option>
                  <option>Vendor-managed accounts</option>
                  <option>API credentials only</option>
                  <option>No authentication</option>
                </select>
                <small>Controls identity and access questions.</small>
              </label>
              <label>
                <span>System integration</span>
                <select
                  defaultValue="API and support mailbox"
                  onChange={change}
                >
                  <option>API and support mailbox</option>
                  <option>API only</option>
                  <option>File transfer</option>
                  <option>Local network integration</option>
                  <option>No system integration</option>
                </select>
                <small>
                  Include every path that exchanges data or commands.
                </small>
              </label>
              <label>
                <span>Operational dependency</span>
                <select defaultValue="High" onChange={change}>
                  <option>Critical</option>
                  <option>High</option>
                  <option>Moderate</option>
                  <option>Low</option>
                </select>
                <small>
                  How strongly business operations depend on availability.
                </small>
              </label>
              <label>
                <span>Business impact if unavailable</span>
                <select defaultValue="High" onChange={change}>
                  <option>Severe</option>
                  <option>High</option>
                  <option>Moderate</option>
                  <option>Low</option>
                </select>
                <small>Use the approved impact definitions in RM-001 v3.</small>
              </label>
              <label>
                <span>Maximum tolerated outage</span>
                <input defaultValue="8 hours" onChange={change} />
                <small>
                  Longest acceptable interruption before material impact.
                </small>
              </label>
            </div>
            <div className="risk-guidance">
              <Info size={14} />
              <div>
                <strong>Initial inherent-risk guidance: 15 / 25 · High</strong>
                <span>
                  Derived from the information handled, connectivity,
                  operational dependency and stated business impact. An assessor
                  may override it with a recorded reason.
                </span>
              </div>
            </div>
          </section>
          <footer className="assignment-actions">
            <span className={saved ? "saved" : dirty ? "dirty" : ""}>
              {saved
                ? "Vendor and service profile saved"
                : dirty
                  ? "Unsaved profile changes"
                  : "Required fields are complete"}
            </span>
            <div>
              <a href="/third-parties/assessments">Cancel</a>
              <button
                disabled={!dirty}
                onClick={() => {
                  setDirty(false);
                  setSaved(true);
                }}
              >
                <Save size={12} />
                Save profile
              </button>
              <a
                className="next-button"
                href="/third-parties/assessments/new/roles"
              >
                Continue to contacts and roles <ArrowRight size={12} />
              </a>
            </div>
          </footer>
        </div>
      </main>
      <aside className="context-pane assignment-context">
        <div className="context-utility-bar" />
        <div className="context-top">
          <p>ASSESSMENT INPUTS</p>
          <h2>What PRVIS uses</h2>
          <span>Step 1 of 4</span>
        </div>
        <div className="context-body">
          <section>
            <small>Questionnaire selection</small>
            <p>
              Vendor type, service model, information, authentication and
              integrations determine the applicable question set.
            </p>
          </section>
          <section>
            <small>Inherent-risk guidance</small>
            <p>
              Risk guidance is based on Acme’s actual use of the service—not the
              vendor’s brand or market position.
            </p>
          </section>
          <section>
            <small>Provider context</small>
            <p>
              Reputation and operating history can influence assessment depth
              and confidence. Only relevant evidence and working safeguards
              reduce residual risk.
            </p>
          </section>
          <section>
            <small>Required information</small>
            <div className="required-fields">
              <div>
                <span className="available">
                  <CheckCircle2 size={12} />
                </span>
                <p>
                  <strong>Legal vendor identity</strong>
                  <small>Available</small>
                </p>
              </div>
              <div>
                <span className="available">
                  <CheckCircle2 size={12} />
                </span>
                <p>
                  <strong>Service and owners</strong>
                  <small>Available</small>
                </p>
              </div>
              <div>
                <span className="available">
                  <CheckCircle2 size={12} />
                </span>
                <p>
                  <strong>Data and integration</strong>
                  <small>Available</small>
                </p>
              </div>
              <div>
                <span className="available">
                  <CheckCircle2 size={12} />
                </span>
                <p>
                  <strong>Dependency and impact</strong>
                  <small>Available</small>
                </p>
              </div>
            </div>
          </section>
          <section>
            <small>Methodology</small>
            <p>
              RM-001 v3 · 5 × 5<br />
              Acme&apos;s approved organisational risk methodology
            </p>
            <a className="method-link" href="/risk-methodologies">
              <Link2 size={11} />
              Open assigned risk methodology
            </a>
          </section>
        </div>
      </aside>
    </div>
  );
}
