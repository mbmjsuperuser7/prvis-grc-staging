"use client";

import "../../../check.html/shared.css";
import "../../third-parties.css";
import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  Info,
  Plus,
  ShieldCheck,
  Users,
} from "lucide-react";
import { ThirdPartySidebar } from "@/components/third-party-shell";

export default function NewVendorPage() {
  const [saved, setSaved] = useState(false);
  return (
    <div className="prvis-app tp-app">
      <ThirdPartySidebar />
      <main className="programme-main vendor-form-main">
        <header className="workspace-topbar" />
        <div className="programme-content assessment-detail-content">
          <div className="record-breadcrumb">
            <a href="/third-parties">Third parties</a>
            <span>/</span>
            <strong>Add vendor</strong>
          </div>
          <section className="assessment-heading">
            <div>
              <span>VENDOR PROFILE</span>
              <h1>Add vendor</h1>
              <p>
                Create the relationship record before deciding whether an
                assessment is required.
              </p>
            </div>
          </section>
          <section className="vendor-form-section">
            <header>
              <div>
                <h2>Organisation and service</h2>
                <p>
                  Identify the legal organisation and the service Acme receives.
                </p>
              </div>
            </header>
            <div className="vendor-form-grid">
              <label>
                Legal organisation name
                <input defaultValue="CloudDesk GmbH" />
              </label>
              <label>
                Trading name
                <input defaultValue="CloudDesk" />
              </label>
              <label className="wide">
                Service provided
                <input defaultValue="Customer support platform" />
              </label>
              <label>
                Vendor category
                <select defaultValue="Customer support">
                  <option>Cloud provider</option>
                  <option>Customer support</option>
                  <option>Collaboration</option>
                  <option>Professional services</option>
                  <option>Other</option>
                </select>
              </label>
              <label>
                Vendor status
                <select defaultValue="Procurement">
                  <option>Procurement</option>
                  <option>Active</option>
                  <option>Archived</option>
                </select>
              </label>
              <label>
                Website
                <input defaultValue="https://clouddesk.example" />
              </label>
              <label>
                Country
                <input defaultValue="Germany" />
              </label>
            </div>
          </section>
          <section className="vendor-form-section">
            <header>
              <div>
                <h2>Use and criticality</h2>
                <p>
                  These inputs feed inherent-risk calculation; they are not
                  themselves the final risk rating.
                </p>
              </div>
            </header>
            <div className="vendor-form-grid">
              <label>
                Service criticality
                <select defaultValue="High">
                  <option>Critical</option>
                  <option>High</option>
                  <option>Moderate</option>
                  <option>Low</option>
                </select>
              </label>
              <label>
                Information handled
                <select defaultValue="Customer confidential">
                  <option>Public</option>
                  <option>Internal</option>
                  <option>Customer confidential</option>
                  <option>Restricted</option>
                </select>
              </label>
              <label>
                Integration
                <select defaultValue="SSO and API">
                  <option>No integration</option>
                  <option>SSO</option>
                  <option>API</option>
                  <option>SSO and API</option>
                  <option>Local agent</option>
                </select>
              </label>
              <label>
                Operational dependency
                <select defaultValue="Material">
                  <option>Limited</option>
                  <option>Material</option>
                  <option>Critical</option>
                </select>
              </label>
              <label className="wide">
                Business impact if unavailable
                <textarea defaultValue="Customer support operations would be interrupted; manual intake is available for up to one business day." />
              </label>
            </div>
          </section>
          <section className="vendor-form-section">
            <header>
              <div>
                <h2>Ownership and contacts</h2>
                <p>
                  Customer owners govern the relationship. Vendor contacts are
                  invited only through an assessment.
                </p>
              </div>
            </header>
            <div className="vendor-form-grid">
              <label>
                Security owner
                <input defaultValue="Daniel Weber" />
              </label>
              <label>
                Business owner
                <input defaultValue="Aisha Khan" />
              </label>
              <label>
                Procurement contact
                <input defaultValue="procurement@acme.example" />
              </label>
              <label>
                Contract renewal date
                <input type="date" defaultValue="2027-06-30" />
              </label>
            </div>
            <div className="form-guidance">
              <Info size={13} />
              <span>
                <strong>No assessment has been selected yet.</strong> After
                saving the vendor, PRVIS will show the available assessment
                routes based on service use and criticality.
              </span>
            </div>
          </section>
          <div className="section-actions">
            <a className="dialog-secondary" href="/third-parties">
              <ArrowLeft size={12} />
              Cancel
            </a>
            <button className="dialog-primary" onClick={() => setSaved(true)}>
              {saved ? (
                <>
                  <CheckCircle2 size={12} />
                  Vendor saved
                </>
              ) : (
                <>
                  <Plus size={12} />
                  Save vendor
                </>
              )}
            </button>
            {saved && (
              <a
                className="dialog-primary"
                href="/third-parties/assessments/new"
              >
                Choose assessment route <ArrowRight size={12} />
              </a>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
