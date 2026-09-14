"use client";

import "../../check.html/shared.css";
import "../third-parties.css";
import { useState } from "react";
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Clock3,
  ExternalLink,
  LockKeyhole,
  MessageSquare,
  ShieldCheck,
  TriangleAlert,
  Users,
} from "lucide-react";
import {
  EntityListView,
  ListColumn,
  ListFacet,
  ListSegment,
} from "@/components/entity-list-view";
import { ThirdPartySidebar } from "@/components/third-party-shell";

type RequestRow = {
  id: string;
  customer: string;
  assessment: string;
  service: string;
  role: string;
  progress: string;
  status: "In progress" | "Awaiting approval" | "Not started";
  due: string;
  access: string;
  responders: string;
  approver: string;
  remaining: string[];
};
const requests: RequestRow[] = [
  {
    id: "Q-026",
    customer: "Acme Cloud",
    assessment: "Security assessment",
    service: "Customer support platform",
    role: "Responder",
    progress: "31 / 42",
    status: "In progress",
    due: "12 Sep 2026",
    access: "Closes at deadline · no read-only access",
    responders: "Nora Ellis, Owen Price",
    approver: "Rita Gomez",
    remaining: [
      "11 questionnaire answers",
      "3 evidence items",
      "Vendor approval",
    ],
  },
  {
    id: "Q-118",
    customer: "Northstar Bio",
    assessment: "Supplier security questionnaire",
    service: "CloudDesk support service",
    role: "Responder",
    progress: "68 / 74",
    status: "In progress",
    due: "18 Sep 2026",
    access: "Read-only after deadline allowed",
    responders: "Nora Ellis",
    approver: "Owen Price",
    remaining: ["6 questionnaire answers", "2 evidence items"],
  },
  {
    id: "Q-104",
    customer: "Luma Retail",
    assessment: "Annual supplier review",
    service: "CloudDesk enterprise plan",
    role: "Approver",
    progress: "51 / 51",
    status: "Awaiting approval",
    due: "10 Sep 2026",
    access: "Closes at deadline · no read-only access",
    responders: "Owen Price",
    approver: "Nora Ellis",
    remaining: ["Approver sign-off"],
  },
  {
    id: "Q-129",
    customer: "Mercury Finance",
    assessment: "Financial-services due diligence",
    service: "CloudDesk API",
    role: "Unassigned",
    progress: "0 / 86",
    status: "Not started",
    due: "30 Sep 2026",
    access: "Role assignment required before access",
    responders: "Not assigned",
    approver: "Not assigned",
    remaining: ["Assign responder", "Assign approver", "Start questionnaire"],
  },
];
const segments: ListSegment<RequestRow>[] = [
  { key: "active", label: "Active", match: () => true },
  {
    key: "mine",
    label: "Assigned to me",
    match: (r) => r.role !== "Unassigned",
  },
  {
    key: "approval",
    label: "Awaiting approval",
    match: (r) => r.status === "Awaiting approval",
  },
  {
    key: "new",
    label: "Role assignment",
    match: (r) => r.role === "Unassigned",
  },
];
const facets: ListFacet<RequestRow>[] = [
  { key: "status", label: "Status", pinned: true, values: (r) => [r.status] },
  {
    key: "customer",
    label: "Customer",
    pinned: true,
    values: (r) => [r.customer],
  },
  { key: "role", label: "My role", pinned: true, values: (r) => [r.role] },
  {
    key: "access",
    label: "Deadline access",
    values: (r) => [
      r.access.includes("read-only")
        ? "Read-only allowed"
        : "Closes at deadline",
    ],
  },
];
const columns: ListColumn<RequestRow>[] = [
  {
    key: "customer",
    label: "Customer",
    preset: "compact",
    className: "150px",
    render: (r) => (
      <span className="tp-name">
        <strong>{r.customer}</strong>
        <small>{r.service}</small>
      </span>
    ),
  },
  {
    key: "assessment",
    label: "Request",
    preset: "compact",
    className: "minmax(190px,1.25fr)",
    render: (r) => (
      <span className="tp-name">
        <strong>{r.assessment}</strong>
        <small>{r.id}</small>
      </span>
    ),
  },
  {
    key: "progress",
    label: "Progress",
    preset: "compact",
    className: "84px",
    render: (r) => (
      <span className="tp-progress">
        <strong>{r.progress}</strong>
        <small>answered</small>
      </span>
    ),
  },
  {
    key: "role",
    label: "My role",
    preset: "comfortable",
    className: "80px",
    render: (r) => <span className="tp-owner">{r.role}</span>,
  },
  {
    key: "due",
    label: "Deadline",
    preset: "compact",
    className: "94px",
    render: (r) => <span className="tp-owner">{r.due}</span>,
  },
  {
    key: "status",
    label: "Status",
    preset: "compact",
    className: "116px",
    render: (r) => (
      <span
        className={`tp-status ${r.status.toLowerCase().replaceAll(" ", "-")}`}
      >
        <i />
        {r.status}
      </span>
    ),
  },
];

export default function VendorPortal() {
  const [selectedId, setSelectedId] = useState("Q-026");
  const selected =
    requests.find((item) => item.id === selectedId) ?? requests[0];
  return (
    <div className="prvis-app tp-app vendor-portal">
      <ThirdPartySidebar portal />
      <main className="programme-main">
        <header className="workspace-topbar" />
        <div className="programme-content tp-content">
          <section className="tp-title">
            <div>
              <h1>Customer assessment requests</h1>
              <p>
                Questionnaires received by CloudDesk from organisations using
                PRVIS.
              </p>
            </div>
          </section>
          <div className="portal-direction">
            <a className="active" href="/third-parties/portal">
              Customer requests <span>4</span>
            </a>
            <a href="/third-parties">
              Our vendor assessments <span>2</span>
            </a>
          </div>
          <section className="customer-exchange-summary">
            <div>
              <small>Active requests</small>
              <strong>4</strong>
            </div>
            <div>
              <small>Assigned to me</small>
              <strong>3</strong>
            </div>
            <div>
              <small>Awaiting approval</small>
              <strong>1</strong>
            </div>
            <div>
              <small>Next deadline</small>
              <strong>10 Sep</strong>
            </div>
          </section>
          <section className="tp-register portal-register">
            <header>
              <div>
                <h2>Requests</h2>
                <p>
                  Each customer request and its evidence remains isolated from
                  every other customer.
                </p>
              </div>
            </header>
            <EntityListView
              rows={requests}
              segments={segments}
              facets={facets}
              columns={columns}
              selectedId={selected.id}
              onSelect={(r) => setSelectedId(r.id)}
              searchText={(r) =>
                [r.id, r.customer, r.assessment, r.service, r.status].join(" ")
              }
              defaultSegment="active"
              noun="requests"
              searchPlaceholder="Search customer requests"
            />
          </section>
        </div>
      </main>
      <aside className="context-pane tp-context">
        <div className="context-utility-bar" />
        <div className="context-top">
          <p>CUSTOMER REQUEST</p>
          <span
            className={`status-pill ${selected.status.toLowerCase().replaceAll(" ", "-")}`}
          >
            {selected.status}
          </span>
          <h2>{selected.customer}</h2>
          <span>
            {selected.id} · {selected.assessment}
          </span>
        </div>
        <div className="context-body">
          <section>
            <small>My access</small>
            <div className="tp-auth">
              <LockKeyhole size={12} />
              <p>
                {selected.role}
                <small>Signed in as nora.ellis@clouddesk.com</small>
              </p>
            </div>
          </section>
          <section>
            <small>Assignment</small>
            <dl>
              <div>
                <dt>Responders</dt>
                <dd>{selected.responders}</dd>
              </div>
              <div>
                <dt>Approver</dt>
                <dd>{selected.approver}</dd>
              </div>
            </dl>
            {selected.role === "Unassigned" && (
              <p>
                The questionnaire will not open until at least one responder and
                one approver are assigned.
              </p>
            )}
          </section>
          <section>
            <small>Deadline</small>
            <div className="deadline-pane">
              <CalendarClock size={13} />
              <div>
                <strong>{selected.due}</strong>
                <span>{selected.access}</span>
              </div>
            </div>
            <button className="tp-inline-action">
              <Clock3 size={11} />
              Request extension
            </button>
          </section>
          <section>
            <small>Required next</small>
            <div className="required-fields">
              {selected.remaining.map((item, index) => (
                <div key={item}>
                  <span className="missing">
                    <TriangleAlert size={12} />
                  </span>
                  <p>
                    <strong>{item}</strong>
                    <small>
                      {index === 0 ? "Required before submission" : "Pending"}
                    </small>
                  </p>
                </div>
              ))}
            </div>
          </section>
          <section>
            <small>Privacy boundary</small>
            <p>
              {selected.customer} can see only answers and evidence approved for
              this request. It cannot see requests from other customers.
            </p>
          </section>
        </div>
        <div className="context-footer">
          <button className="secondary-action">
            <MessageSquare size={12} />
            Ask PRVIS
          </button>
          {selected.role === "Unassigned" ? (
            <a className="primary-action" href="/third-parties/assessments/new">
              Assign roles <ArrowRight size={11} />
            </a>
          ) : (
            <a
              className="primary-action"
              href="/third-parties/questionnaires/q-026"
            >
              Open request <ArrowRight size={11} />
            </a>
          )}
        </div>
      </aside>
    </div>
  );
}
