"use client";

import "../../check.html/shared.css";
import "../third-parties.css";
import { useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  FileCheck2,
  LockKeyhole,
  MessageSquare,
  Pencil,
  Scale,
  ShieldCheck,
  Users,
} from "lucide-react";
import {
  ThirdPartyNav,
  ThirdPartySidebar,
} from "@/components/third-party-shell";

type SetupItem = {
  id: string;
  title: string;
  description: string;
  status: "Complete" | "Review due";
  owner: string;
  review: string;
  href: string;
  icon: React.ReactNode;
  fields: { label: string; value: string }[];
};
const items: SetupItem[] = [
  {
    id: "TPS-01",
    title: "Vendor classification",
    description:
      "Categories, service criticality and information-handling criteria.",
    status: "Complete",
    owner: "Maria Chen",
    review: "1 Jul 2027",
    href: "/third-parties",
    icon: <Scale size={15} />,
    fields: [
      { label: "Criticality scale", value: "Critical · High · Moderate" },
      {
        label: "Mandatory factors",
        value: "Service dependency · information · integration · recovery",
      },
    ],
  },
  {
    id: "TPS-02",
    title: "Risk methodology connection",
    description:
      "The approved organisational method used for every third-party risk.",
    status: "Complete",
    owner: "Maria Chen",
    review: "1 Jul 2027",
    href: "/risk-methodologies",
    icon: <ShieldCheck size={15} />,
    fields: [
      { label: "Active methodology", value: "RM-001 v3 · 5 × 5" },
      { label: "Third-party method", value: "No separate method" },
    ],
  },
  {
    id: "TPS-03",
    title: "Assessment routes",
    description:
      "When to use assurance review, questionnaire, technical review or a combination.",
    status: "Complete",
    owner: "Daniel Weber",
    review: "15 Jan 2027",
    href: "/third-parties/assessments",
    icon: <ClipboardList size={15} />,
    fields: [
      { label: "Critical vendors", value: "Combined assessment" },
      {
        label: "Established providers",
        value: "Assurance + customer responsibility review",
      },
    ],
  },
  {
    id: "TPS-07",
    title: "Questionnaire templates",
    description:
      "Reusable question sets, conditions, evidence asks and framework references.",
    status: "Complete",
    owner: "Daniel Weber",
    review: "15 Jan 2027",
    href: "/third-parties/questionnaires/templates",
    icon: <ClipboardList size={15} />,
    fields: [
      {
        label: "Selection basis",
        value: "Vendor · service · data · authentication · integration",
      },
      { label: "Published templates", value: "2 released · 1 draft" },
    ],
  },
  {
    id: "TPS-08",
    title: "Agreements and responsibilities",
    description:
      "Contract, DPA, security schedule and shared-responsibility records.",
    status: "Review due",
    owner: "Aisha Khan",
    review: "30 Sep 2026",
    href: "/third-parties/agreements",
    icon: <FileCheck2 size={15} />,
    fields: [
      {
        label: "Required records",
        value: "Agreement · DPA · security schedule",
      },
      {
        label: "Shared controls",
        value: "Provider and customer responsibilities separated",
      },
    ],
  },
  {
    id: "TPS-09",
    title: "Reassessment schedules",
    description:
      "Risk-based cadence, evidence expiry and change-triggered reassessment.",
    status: "Complete",
    owner: "Lena Hoffmann",
    review: "1 Jul 2027",
    href: "/third-parties/reassessments",
    icon: <LockKeyhole size={15} />,
    fields: [
      {
        label: "Critical vendors",
        value: "At least annually and after material change",
      },
      { label: "Extensions", value: "Customer-approved deadline with reason" },
    ],
  },
  {
    id: "TPS-04",
    title: "Evidence requirements",
    description:
      "Required documents, validity, scope matching and renewal rules.",
    status: "Review due",
    owner: "Lena Hoffmann",
    review: "30 Sep 2026",
    href: "/third-parties/assessments",
    icon: <FileCheck2 size={15} />,
    fields: [
      {
        label: "Assurance validity",
        value: "12 months unless source specifies otherwise",
      },
      {
        label: "Missing evidence",
        value: "Create follow-up; do not mark complete",
      },
    ],
  },
  {
    id: "TPS-05",
    title: "Assignment and access",
    description:
      "Who may add members, assign vendor responders and approve submissions.",
    status: "Complete",
    owner: "Maria Chen",
    review: "1 Jul 2027",
    href: "/third-parties/assessments/new/roles",
    icon: <Users size={15} />,
    fields: [
      {
        label: "Customer assignment",
        value: "Customer admin · PRVIS consultant · PRVIS global admin",
      },
      {
        label: "Vendor access",
        value: "Corporate account required; customer sharing defaults to off",
      },
    ],
  },
  {
    id: "TPS-06",
    title: "Review and monitoring cadence",
    description:
      "Scheduled reassessment, expiry monitoring and escalation timing.",
    status: "Complete",
    owner: "Jonas Keller",
    review: "1 Jul 2027",
    href: "/third-parties/monitoring",
    icon: <LockKeyhole size={15} />,
    fields: [
      { label: "Critical vendor review", value: "At least annually" },
      {
        label: "Escalation",
        value: "Owner and security team before the due date",
      },
    ],
  },
];

export default function ThirdPartySetup() {
  const [selectedId, setSelectedId] = useState("TPS-02");
  const selected = items.find((i) => i.id === selectedId) ?? items[0];
  return (
    <div className="prvis-app tp-app">
      <ThirdPartySidebar />
      <main className="programme-main">
        <header className="workspace-topbar" />
        <div className="programme-content tp-content">
          <section className="tp-title">
            <div>
              <h1>Third-party setup</h1>
              <p>
                Configuration reviewed periodically; operational vendor work is
                managed elsewhere.
              </p>
            </div>
          </section>
          <ThirdPartyNav active="setup" />
          <section className="setup-register">
            <header>
              <div>
                <h2>Required setup</h2>
                <p>
                  These decisions apply across vendor onboarding, assessments,
                  monitoring and risk management.
                </p>
              </div>
            </header>
            {items.map((item) => (
              <button
                className={selected.id === item.id ? "selected" : ""}
                onClick={() => setSelectedId(item.id)}
                key={item.id}
              >
                <span className="setup-icon">{item.icon}</span>
                <span>
                  <strong>{item.title}</strong>
                  <small>{item.description}</small>
                </span>
                <span
                  className={`setup-state ${item.status.toLowerCase().replaceAll(" ", "-")}`}
                >
                  {item.status}
                </span>
                <span className="setup-meta">
                  <small>Owner</small>
                  {item.owner}
                </span>
                <span className="setup-meta">
                  <small>Next review</small>
                  {item.review}
                </span>
                <ChevronRight size={14} />
              </button>
            ))}
          </section>
        </div>
      </main>
      <aside className="context-pane tp-context">
        <div className="context-utility-bar" />
        <div className="context-top">
          <p>SETUP RECORD</p>
          <span
            className={`status-pill ${selected.status.toLowerCase().replaceAll(" ", "-")}`}
          >
            {selected.status}
          </span>
          <h2>{selected.title}</h2>
          <span>
            {selected.id} · owner {selected.owner}
          </span>
        </div>
        <div className="context-body">
          <section>
            <small>Purpose</small>
            <p>{selected.description}</p>
          </section>
          <section>
            <small>Current configuration</small>
            <div className="setup-fields">
              {selected.fields.map((field) => (
                <div key={field.label}>
                  <span>
                    <small>{field.label}</small>
                    <strong>{field.value}</strong>
                  </span>
                  <button
                    title={`Edit ${field.label}`}
                    aria-label={`Edit ${field.label}`}
                  >
                    <Pencil size={11} />
                  </button>
                </div>
              ))}
            </div>
          </section>
          <section>
            <small>Governance</small>
            <dl>
              <div>
                <dt>Owner</dt>
                <dd>{selected.owner}</dd>
              </div>
              <div>
                <dt>Next review</dt>
                <dd>{selected.review}</dd>
              </div>
              <div>
                <dt>Change control</dt>
                <dd>Justification and approval required</dd>
              </div>
            </dl>
          </section>
          <section>
            <small>Readiness</small>
            <div className="required-fields">
              <div>
                <span className="available">
                  <CheckCircle2 size={12} />
                </span>
                <p>
                  <strong>Approved configuration</strong>
                  <small>Versioned and available to workflows</small>
                </p>
              </div>
            </div>
          </section>
        </div>
        <div className="context-footer">
          <button className="secondary-action">
            <MessageSquare size={12} />
            Ask PRVIS
          </button>
          <a className="primary-action" href={selected.href}>
            Open configuration <ArrowRight size={11} />
          </a>
        </div>
      </aside>
    </div>
  );
}
