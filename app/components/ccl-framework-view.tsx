"use client";

import "../app/programme/styles.css";
import "./ccl-shared.css";
import { useMemo, useState } from "react";
import {
  ChevronDown, ChevronRight, ClipboardList, Layers3,
  ListChecks, ShieldCheck, ShieldQuestion, ArrowRight, TriangleAlert,
} from "lucide-react";
import { controlsNeedingSplit } from "@/lib/ccl/tasks";
import AdminAccountFooter from "@/components/admin-account-footer";
import WorkspaceSwitcher from "@/components/workspace-switcher";

export type Nature = "Administrative" | "Technical" | "Hybrid";
export type ControlMeta = { name: string; area: string; nature: Nature };
export type Requirement = { id: string; theme: string; title: string; controlIds: string[] };
export type FrameworkNav = { id: string; label: string; live: boolean };

export type Task = { id: string; name: string; type: string };

// A real, individually-authored task -- one per requirement entry (or a few
// for a requirement that bundled independent actions and was split). This
// is the preferred way to supply tasks: pass a real, reviewed list via
// `tasks`, not a mechanical per-control generator via `tasksFor`.
export type CclTask = {
  id: string;
  statement: string;
  type: string;
  automation: string;
  annexId: string;
  controlIds: string[];
};

export type CclFrameworkViewProps = {
  frameworkKey: string;
  frameworkTitle: string;
  frameworkFullName: string;
  frameworkDescription: string;
  requirementLabel: string;      // e.g. "Annex A", "Articles"
  requirementUnit: string;       // e.g. "clause", "article"
  requirements: Requirement[];
  controlMeta: Record<string, ControlMeta>;
  totalControlsInLibrary: number;
  frameworkList: FrameworkNav[];
  themeSummary?: string;         // e.g. "4 (Organizational, People, Physical, Technological)"
  gapNote?: string;
  // Preferred: a real, reviewed task list (one row each, already authored).
  tasks?: CclTask[];
  // Legacy fallback: mechanically generate tasks per control. Only used if
  // `tasks` isn't supplied -- kept for frameworks not yet given real,
  // individually-authored tasks (see CCL_GOALS_VIKAS.md).
  tasksFor?: (controlId: string, controlName: string) => Task[];
};

type Tab = "tasks" | "controls" | "annex" | "framework";

export default function CclFrameworkView(props: CclFrameworkViewProps) {
  const {
    frameworkKey, frameworkTitle, frameworkFullName, frameworkDescription,
    requirementLabel, requirementUnit, requirements, controlMeta,
    totalControlsInLibrary, frameworkList, themeSummary, gapNote, tasksFor,
    tasks: explicitTasks,
  } = props;

  const [tab, setTab] = useState<Tab>("tasks");
  const [frameworksOpen, setFrameworksOpen] = useState(true);

  const usedControlIds = useMemo(
    () => Array.from(new Set(requirements.flatMap((a) => a.controlIds))).sort(),
    [requirements]
  );

  // Two supported models:
  // (a) `tasks` supplied -- a real, individually-authored task per
  //     requirement entry (the preferred model; see CclTask above). Rendered
  //     directly, one row each, no generation logic.
  // (b) `tasksFor` supplied instead -- mechanically generates N tasks per
  //     control, then attaches every requirement that control satisfies as
  //     a "satisfies" list on each generated row. Legacy fallback for
  //     frameworks not yet given real per-requirement tasks.
  type TaskRow = { taskId: string; taskName: string; taskType: string; taskAutomation?: string; controlName: string; satisfies: string[] };

  const allTasks = useMemo<TaskRow[]>(() => {
    if (explicitTasks) {
      return explicitTasks.map((t) => ({
        taskId: t.id,
        taskName: t.statement,
        taskType: t.type,
        taskAutomation: t.automation,
        controlName: t.controlIds.map((cid) => controlMeta[cid]?.name ?? cid).join(", ") || "Unmapped",
        satisfies: [t.annexId],
      }));
    }
    const rows: TaskRow[] = [];
    if (!tasksFor) return rows;
    for (const cid of usedControlIds) {
      const meta = controlMeta[cid];
      if (!meta) continue;
      const satisfies = requirements.filter((r) => r.controlIds.includes(cid)).map((r) => r.id);
      for (const t of tasksFor(cid, meta.name)) {
        rows.push({ taskId: `${cid}-${t.id}`, taskName: t.name, taskType: t.type, controlName: meta.name, satisfies });
      }
    }
    return rows;
  }, [explicitTasks, usedControlIds, requirements, controlMeta, tasksFor]);

  const unmappedCount = requirements.filter((r) => r.controlIds.length === 0).length;

  return (
    <div className="production-app">
      <aside className="production-sidebar">
        <a className="production-brand" href="/admin/ccf/catalog">
          <span><ShieldCheck size={20} /></span>
          <strong>PRVIS</strong>
        </a>
        <WorkspaceSwitcher name="PRVIS Administration" label="Internal administrative workspace" mode="internal-administrative" />
        <nav>
          <p>Administration</p>
          <a href="/admin">Admin home</a>
          <a href="/admin/ccf/catalog">Source catalogue</a>
          <a href="/admin/ccl/common">Common tasks and controls</a>
          <a href="/admin/risk-management">Risk Management</a>
          <a href="/admin/site-map">Site map</a>
          <a href="/admin/product-plan">Product plan</a>
          <p>
            <button type="button" className="ccl-fw-toggle" onClick={() => setFrameworksOpen((v) => !v)}>
              {frameworksOpen ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
              Frameworks
            </button>
          </p>
          {frameworksOpen && frameworkList.map((fw) => (
            <a
              key={fw.id}
              className={fw.id === frameworkKey ? "active" : "ccl-fw-disabled"}
              href={fw.id === frameworkKey ? "#" : (fw.live ? `/admin/ccl/${fw.id}` : undefined)}
              aria-disabled={!fw.live}
            >
              {fw.label}
              {!fw.live && <small className="ccl-soon">Not built yet</small>}
            </a>
          ))}
        </nav>
        <AdminAccountFooter />
      </aside>

      <main className="production-main">
        <header className="production-topbar">
          <div>
            <a href="/admin/ccf/catalog">CCL</a>
            <span>/</span>
            <strong>{frameworkTitle}</strong>
          </div>
        </header>

        <div className="production-content">
          <header className="production-heading">
            <div>
              <p>COMMON CONTROL LIBRARY</p>
              <h1>{frameworkTitle}</h1>
              <span>
                {allTasks.length} tasks across {usedControlIds.length} common controls,
                rolling up to {requirements.length} {requirementLabel} {requirementLabel.toLowerCase().includes("annex") ? "clauses" : "entries"}.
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
              <Layers3 size={14} /> {requirementLabel} <em>{requirements.length}</em>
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
                  <p>Every task currently derived from {frameworkTitle}&apos;s mapped common controls. Admin-authored -- not customer editable.</p>
                </div>
              </header>
              <div className="ccl-grid ccl-grid-tasks heading">
                <span>Task</span>
                <span>Type</span>
                <span>Automation</span>
                <span>Control</span>
                <span>Satisfies</span>
              </div>
              <div className="ccl-scroll">
                {allTasks.map((row) => (
                  <div className="ccl-grid ccl-grid-tasks row" key={row.taskId}>
                    <span><span className="ccl-task-id">{row.taskId}</span> {row.taskName}</span>
                    <span><em className="ccl-type-pill">{row.taskType}</em></span>
                    <span>{row.taskAutomation && <em className={`ccl-auto-pill ${row.taskAutomation === "Automated" ? "auto" : "manual"}`}>{row.taskAutomation}</em>}</span>
                    <span>{row.controlName}</span>
                    <span className="ccl-clause-list">{row.satisfies.join(", ")}</span>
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
                  <p>The {usedControlIds.length} common controls {frameworkTitle} currently relies on, out of {totalControlsInLibrary} in the library.</p>
                </div>
              </header>
              <div className="ccl-grid ccl-grid-controls heading">
                <span>ID</span>
                <span>Control</span>
                <span>Area</span>
                <span>Nature</span>
                <span>{requirementLabel} entries satisfied</span>
              </div>
              <div className="ccl-scroll">
                {usedControlIds.map((cid) => {
                  const meta = controlMeta[cid];
                  const clauses = requirements.filter((a) => a.controlIds.includes(cid)).map((a) => a.id);
                  const needsSplit = controlsNeedingSplit.has(cid);
                  return (
                    <div className="ccl-grid ccl-grid-controls row" key={cid}>
                      <span className="ccl-mono">{cid}</span>
                      <span>
                        {meta?.name ?? cid}
                        {needsSplit && (
                          <span className="ccl-split-flag" title="Scope too broad -- pending split into narrower controls">
                            <TriangleAlert size={11} /> needs split
                          </span>
                        )}
                      </span>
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
                  <h2>{requirementLabel}</h2>
                  <p>All {requirements.length} entries{themeSummary ? ` across ${themeSummary}` : ""}.
                  {unmappedCount > 0 ? ` ${unmappedCount} not yet mapped to a common control.` : ""}</p>
                </div>
              </header>
              <div className="ccl-grid ccl-grid-annex heading">
                <span>Ref</span>
                <span>Theme</span>
                <span>Title</span>
                <span>Mapped controls</span>
              </div>
              <div className="ccl-scroll">
                {requirements.map((item) => (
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
                  <h2>{frameworkFullName}</h2>
                  <p>{frameworkDescription}</p>
                </div>
              </header>
              <div className="ccl-framework-grid">
                {themeSummary && <div><label>{requirementLabel} themes</label><span>{themeSummary}</span></div>}
                <div><label>{requirementLabel} entries</label><span>{requirements.length}</span></div>
                <div><label>Common controls mapped</label><span>{usedControlIds.length} of {totalControlsInLibrary}</span></div>
                <div><label>Tasks derived</label><span>{allTasks.length}</span></div>
              </div>
              {gapNote && (
                <div className="ccl-gap-note">
                  <strong>Known gap:</strong> {gapNote}
                </div>
              )}
            </section>
          )}
        </div>
      </main>
    </div>
  );
}
