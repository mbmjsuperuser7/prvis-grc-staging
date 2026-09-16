"use client";

import "./styles.css";
import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Calendar, CheckCircle2, CircleDot, Clock, TriangleAlert, User } from "lucide-react";

type State = "complete" | "active" | "risk" | "planned";

type Milestone = {
  id: string;
  name: string;
  major: boolean;
  state: State;
  planned: string;
  forecast: string;
  owner: string;
  dependency: string;
};

const milestones: Milestone[] = [
  { id: "ISO-01", name: "Programme kickoff", major: true, state: "complete", planned: "2026-01-06", forecast: "2026-01-06", owner: "Maria Chen", dependency: "" },
  { id: "ISO-02", name: "ISMS scope approved", major: true, state: "complete", planned: "2026-01-24", forecast: "2026-02-03", owner: "Maria Chen", dependency: "ISO-01" },
  { id: "ISO-03", name: "Risk assessment approved", major: true, state: "complete", planned: "2026-03-14", forecast: "2026-03-27", owner: "Maria Chen", dependency: "ISO-02" },
  { id: "ISO-04", name: "Policies approved", major: false, state: "complete", planned: "2026-05-15", forecast: "2026-05-20", owner: "Lena Hoffmann", dependency: "CC-GOV-001" },
  { id: "ISO-05", name: "Controls operating", major: true, state: "active", planned: "2026-08-15", forecast: "2026-09-12", owner: "Lena Hoffmann", dependency: "T-208 · CC-AC-002" },
  { id: "ISO-06", name: "Internal audit complete", major: true, state: "risk", planned: "2026-09-15", forecast: "2026-10-02", owner: "Daniel Weber", dependency: "ISO-05" },
  { id: "ISO-07", name: "Stage 1 audit", major: true, state: "planned", planned: "2026-11-03", forecast: "2026-11-17", owner: "Aisha Rao", dependency: "ISO-06" },
  { id: "ISO-08", name: "Certification decision", major: true, state: "planned", planned: "2026-12-08", forecast: "2026-12-18", owner: "Maria Chen", dependency: "ISO-07" },
];

const stateMeta: Record<State, { label: string; icon: any; className: string }> = {
  complete: { label: "Complete", icon: CheckCircle2, className: "pj-state-complete" },
  active: { label: "In progress", icon: CircleDot, className: "pj-state-active" },
  risk: { label: "At risk", icon: TriangleAlert, className: "pj-state-risk" },
  planned: { label: "Planned", icon: Clock, className: "pj-state-planned" },
};

export default function ProjectPage() {
  const [selected, setSelected] = useState<string>("ISO-06");
  const active = milestones.find(m => m.id === selected) ?? milestones[0];
  const completeCount = milestones.filter(m => m.state === "complete").length;
  const pct = Math.round((completeCount / milestones.length) * 100);

  return (
    <div className="pj-shell">
      <header className="pj-header">
        <Link href="/programme" className="pj-back"><ArrowLeft size={16} /> Programmes</Link>
        <div className="pj-header-main">
          <div className="pj-eyebrow">CERTIFICATION PROGRAMME</div>
          <h1>ISO 27001 certification</h1>
          <p className="pj-sub">8 milestones · {completeCount} complete · target decision 8 Dec 2026</p>
        </div>
        <div className="pj-progress-ring" style={{ ["--pct" as any]: pct }}>
          <span>{pct}%</span>
        </div>
      </header>

      <div className="pj-body">
        <div className="pj-timeline">
          {milestones.map((m, i) => {
            const meta = stateMeta[m.state];
            const Icon = meta.icon;
            return (
              <button
                key={m.id}
                className={`pj-milestone ${meta.className} ${m.id === selected ? "pj-selected" : ""}`}
                onClick={() => setSelected(m.id)}
              >
                <div className="pj-milestone-line">
                  <div className="pj-milestone-dot"><Icon size={14} /></div>
                  {i < milestones.length - 1 && <div className="pj-milestone-connector" />}
                </div>
                <div className="pj-milestone-body">
                  <div className="pj-milestone-top">
                    <span className="pj-milestone-id">{m.id}</span>
                    {m.major && <span className="pj-major-badge">Major</span>}
                  </div>
                  <div className="pj-milestone-name">{m.name}</div>
                  <div className="pj-milestone-meta">
                    <span><Calendar size={12} /> {m.forecast}</span>
                    <span><User size={12} /> {m.owner}</span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        <aside className="pj-detail">
          <div className="pj-detail-badge" data-state={active.state}>{stateMeta[active.state].label}</div>
          <h2>{active.name}</h2>
          <div className="pj-detail-id">{active.id}</div>

          <div className="pj-detail-grid">
            <div><label>Planned</label><span>{active.planned}</span></div>
            <div><label>Forecast</label><span>{active.forecast}</span></div>
            <div><label>Owner</label><span>{active.owner}</span></div>
            <div><label>Dependency</label><span>{active.dependency || "None"}</span></div>
          </div>

          {active.state === "risk" && (
            <div className="pj-risk-note">
              <TriangleAlert size={16} />
              <span>Forecast has slipped 17 days past plan. Flag to the lead consultant if this affects the Stage 1 audit date.</span>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
