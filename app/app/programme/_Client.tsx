"use client";

import "./styles.css";
import { useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  CalendarDays,
  Check,
  ChevronDown,
  CircleHelp,
  GripVertical,
  Link2,
  MoreHorizontal,
  Pencil,
  Plus,
  Save,
  Settings,
  ShieldCheck,
  Trash2,
  TriangleAlert,
  Users,
} from "lucide-react";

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
type Project = {
  name: string;
  short: string;
  milestones: Milestone[];
};
type Member = {
  initials: string;
  name: string;
  role: string;
  party: "Customer" | "PRVIS";
  email: string;
  phone: string;
  slack: string;
  teams: string;
  holidayLabel: string;
  holidays: { start: string; end: string }[];
};
// Distinct accent per project, reusing the palette already defined in styles.css
// (--pr-red/--pr-amber/--pr-mint), previously unused for this -- every card and
// its progress bar rendered in the same cyan regardless of which project it was.
const projectColors: Record<string, string> = {
  iso: "var(--pr-red)",
  gdpr: "var(--pr-amber)",
  soc: "var(--pr-mint)",
};
const projectColorFor = (key: string) => projectColors[key] ?? "var(--pr-cyan)";

const projects: Record<string, Project> = {
  iso: {
    name: "ISO 27001 certification",
    short: "ISO 27001",
    milestones: [
      {
        id: "ISO-01",
        name: "Programme kickoff",
        major: true,
        state: "complete",
        planned: "2026-01-06",
        forecast: "2026-01-06",
        owner: "Maria Chen",
        dependency: "",
      },
      {
        id: "ISO-02",
        name: "ISMS scope approved",
        major: true,
        state: "complete",
        planned: "2026-01-24",
        forecast: "2026-02-03",
        owner: "Maria Chen",
        dependency: "ISO-01",
      },
      {
        id: "ISO-03",
        name: "Risk assessment approved",
        major: true,
        state: "complete",
        planned: "2026-03-14",
        forecast: "2026-03-27",
        owner: "Maria Chen",
        dependency: "ISO-02",
      },
      {
        id: "ISO-04",
        name: "Policies approved",
        major: false,
        state: "complete",
        planned: "2026-05-15",
        forecast: "2026-05-20",
        owner: "Lena Hoffmann",
        dependency: "CC-GOV-001",
      },
      {
        id: "ISO-05",
        name: "Controls operating",
        major: true,
        state: "active",
        planned: "2026-08-15",
        forecast: "2026-09-12",
        owner: "Lena Hoffmann",
        dependency: "T-208 · CC-AC-002",
      },
      {
        id: "ISO-06",
        name: "Internal audit complete",
        major: true,
        state: "risk",
        planned: "2026-09-15",
        forecast: "2026-10-02",
        owner: "Daniel Weber",
        dependency: "ISO-05",
      },
      {
        id: "ISO-07",
        name: "Stage 1 audit",
        major: true,
        state: "planned",
        planned: "2026-11-03",
        forecast: "2026-11-17",
        owner: "Aisha Rao",
        dependency: "ISO-06",
      },
      {
        id: "ISO-08",
        name: "Certification decision",
        major: true,
        state: "planned",
        planned: "2026-12-08",
        forecast: "2026-12-18",
        owner: "Maria Chen",
        dependency: "ISO-07",
      },
    ],
  },
  gdpr: {
    name: "GDPR operationalisation",
    short: "GDPR",
    milestones: [
      {
        id: "GDPR-01",
        name: "Data inventory approved",
        major: true,
        state: "complete",
        planned: "2026-02-10",
        forecast: "2026-02-14",
        owner: "Maria Chen",
        dependency: "",
      },
      {
        id: "GDPR-02",
        name: "ROPA approved",
        major: true,
        state: "complete",
        planned: "2026-04-30",
        forecast: "2026-05-08",
        owner: "Lena Hoffmann",
        dependency: "GDPR-01",
      },
      {
        id: "GDPR-03",
        name: "Privacy notices updated",
        major: false,
        state: "active",
        planned: "2026-07-20",
        forecast: "2026-07-28",
        owner: "Lena Hoffmann",
        dependency: "GDPR-02",
      },
      {
        id: "GDPR-04",
        name: "DPIA backlog cleared",
        major: true,
        state: "risk",
        planned: "2026-08-31",
        forecast: "2026-09-18",
        owner: "Jonas Keller",
        dependency: "T-441",
      },
      {
        id: "GDPR-05",
        name: "Management review",
        major: true,
        state: "planned",
        planned: "2026-11-20",
        forecast: "2026-11-26",
        owner: "Maria Chen",
        dependency: "GDPR-04",
      },
    ],
  },
  soc: {
    name: "SOC 2 Type II readiness",
    short: "SOC 2",
    milestones: [
      {
        id: "SOC-01",
        name: "Scope confirmed",
        major: true,
        state: "complete",
        planned: "2026-02-01",
        forecast: "2026-02-01",
        owner: "Maria Chen",
        dependency: "",
      },
      {
        id: "SOC-02",
        name: "Control mapping complete",
        major: false,
        state: "complete",
        planned: "2026-03-20",
        forecast: "2026-03-24",
        owner: "Jonas Keller",
        dependency: "SOC-01",
      },
      {
        id: "SOC-03",
        name: "Observation period starts",
        major: true,
        state: "complete",
        planned: "2026-04-01",
        forecast: "2026-04-01",
        owner: "Maria Chen",
        dependency: "CC-AC-002",
      },
      {
        id: "SOC-04",
        name: "Evidence checkpoint",
        major: true,
        state: "active",
        planned: "2026-09-30",
        forecast: "2026-09-30",
        owner: "Lena Hoffmann",
        dependency: "T-507",
      },
      {
        id: "SOC-05",
        name: "Readiness review",
        major: true,
        state: "planned",
        planned: "2026-11-30",
        forecast: "2026-11-30",
        owner: "Jonas Keller",
        dependency: "SOC-04",
      },
    ],
  },
};
const members: Member[] = [
  {
    initials: "MC",
    name: "Maria Chen",
    role: "Programme owner",
    party: "Customer",
    email: "maria@acme.example",
    phone: "+49 151 555 0182",
    slack: "@maria.chen",
    teams: "Maria Chen",
    holidayLabel: "21–31 Dec 2026",
    holidays: [{ start: "2026-12-21", end: "2026-12-31" }],
  },
  {
    initials: "LH",
    name: "Lena Hoffmann",
    role: "Control owner",
    party: "Customer",
    email: "lena@acme.example",
    phone: "+49 151 555 0168",
    slack: "@lena.h",
    teams: "Lena Hoffmann",
    holidayLabel: "10–21 Aug 2026",
    holidays: [{ start: "2026-08-10", end: "2026-08-21" }],
  },
  {
    initials: "DW",
    name: "Daniel Weber",
    role: "Internal auditor",
    party: "Customer",
    email: "daniel@acme.example",
    phone: "+49 151 555 0144",
    slack: "@daniel.weber",
    teams: "Daniel Weber",
    holidayLabel: "28 Sep–5 Oct 2026",
    holidays: [{ start: "2026-09-28", end: "2026-10-05" }],
  },
  {
    initials: "AR",
    name: "Aisha Rao",
    role: "Lead consultant",
    party: "PRVIS",
    email: "aisha@prvis.example",
    phone: "+49 151 555 0121",
    slack: "@aisha.rao",
    teams: "Aisha Rao",
    holidayLabel: "14–20 Nov 2026",
    holidays: [{ start: "2026-11-14", end: "2026-11-20" }],
  },
  {
    initials: "JK",
    name: "Jonas Keller",
    role: "GRC analyst",
    party: "PRVIS",
    email: "jonas@prvis.example",
    phone: "+49 151 555 0191",
    slack: "@jonas.keller",
    teams: "Jonas Keller",
    holidayLabel: "12 Oct; 24–28 Dec 2026",
    holidays: [
      { start: "2026-10-12", end: "2026-10-12" },
      { start: "2026-12-24", end: "2026-12-28" },
    ],
  },
];
const stateLabel: Record<State, string> = {
  complete: "Completed",
  active: "In progress",
  risk: "At risk",
  planned: "Planned",
};
const toDay = (v: string) => Date.parse(v + "T00:00:00Z");
const fmt = (v: string) =>
  new Date(v + "T00:00:00Z").toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
const daysBetween = (a: string, b: string) =>
  Math.round((toDay(b) - toDay(a)) / 86400000);
const varianceText = (planned: string, forecast: string) => {
  const days = daysBetween(planned, forecast);
  if (days === 0) return "on plan";
  return `${Math.abs(days)} days ${days > 0 ? "late" : "early"}`;
};

function rangeFor(rows: Milestone[]) {
  const dates = rows.flatMap((r) => [r.planned, r.forecast]).sort();
  const first = new Date(dates[0] + "T00:00:00Z");
  first.setUTCDate(1);
  const last = new Date(dates.at(-1)! + "T00:00:00Z");
  last.setUTCMonth(last.getUTCMonth() + 1, 0);
  if (last.getTime() - first.getTime() < 76 * 86400000)
    last.setUTCMonth(first.getUTCMonth() + 3, 0);
  const months: { date: string; label: string }[] = [];
  for (const d = new Date(first); d <= last; d.setUTCMonth(d.getUTCMonth() + 1))
    months.push({
      date: d.toISOString().slice(0, 10),
      label: d.toLocaleDateString("en-GB", {
        month: "short",
        year: d.getUTCMonth() === 0 ? "numeric" : undefined,
        timeZone: "UTC",
      }),
    });
  return {
    start: first.toISOString().slice(0, 10),
    end: last.toISOString().slice(0, 10),
    months,
  };
}

export default function ProgrammeProductionPage({ lockedProjectKey }: { lockedProjectKey?: string } = {}) {
  const [projectKey, setProjectKey] = useState(lockedProjectKey ?? "iso");
  const [data, setData] = useState(() => structuredClone(projects));
  const [saved, setSaved] = useState(() => structuredClone(projects));
  const [selectedId, setSelectedId] = useState("ISO-06");
  const [editing, setEditing] = useState<string | null>(null);
  const [history, setHistory] = useState<Record<string, { savedAt: string; milestones: Milestone[] }[]>>({});
  const [showHistory, setShowHistory] = useState(false);
  const [notice, setNotice] = useState("");
  const [team, setTeam] = useState(() => structuredClone(members));
  const [savedTeam, setSavedTeam] = useState(() => structuredClone(members));
  const [editingMember, setEditingMember] = useState<number | null>(null);
  const [teamSavedAt, setTeamSavedAt] = useState<string | null>(null);
  const people = team.map((m) => m.name);
  const memberByName = Object.fromEntries(team.map((m) => [m.name, m]));
  const teamDirty = JSON.stringify(team) !== JSON.stringify(savedTeam);
  const changeMember = (index: number, patch: Partial<Member>) => setTeam((previous) => previous.map((member, item) => item === index ? { ...member, ...patch } : member));
  const addMember = () => {
    setTeam((previous) => [...previous, { initials: "NM", name: "", party: "Customer", role: "", email: "", phone: "", slack: "", teams: "", holidayLabel: "", holidays: [] }]);
    setEditingMember(team.length);
  };
  const project = data[projectKey];
  const progressFor = (item: Project) => item.milestones.length ? Math.round(100 * item.milestones.filter((m) => m.state === "complete").length / item.milestones.length) : 0;
  const allMilestones = Object.values(data).flatMap((item) => item.milestones);
  const programmeProgress = allMilestones.length ? Math.round(100 * allMilestones.filter((m) => m.state === "complete").length / allMilestones.length) : 0;
  const atRisk = allMilestones.filter((m) => m.state === "risk").length;
  const holidayConflicts = allMilestones.filter((m) => m.major && memberByName[m.owner]?.holidays.some((holiday) => toDay(m.forecast) >= toDay(holiday.start) && toDay(m.forecast) <= toDay(holiday.end))).length;
  const projectAtRisk = project.milestones.filter((m) => m.state === "risk").length;
  const projectHolidayConflicts = project.milestones.filter((m) => m.major && memberByName[m.owner]?.holidays.some((holiday) => toDay(m.forecast) >= toDay(holiday.start) && toDay(m.forecast) <= toDay(holiday.end))).length;
  const majorCount = project.milestones.filter((m) => m.major).length;
  const blockersFor = (item: Milestone) => item.dependency.split(",").map((id) => id.trim()).filter(Boolean).flatMap((id) => { const linked = project.milestones.find((m) => m.id === id); return linked && linked.state !== "complete" ? [linked] : []; });
  const wouldCycle = (itemId: string, dependencyId: string) => {
    const seen = new Set<string>();
    const visit = (id: string): boolean => {
      if (id === itemId) return true;
      if (seen.has(id)) return false;
      seen.add(id);
      const linked = project.milestones.find((m) => m.id === id);
      return Boolean(linked?.dependency.split(",").map((value) => value.trim()).some((next) => project.milestones.some((m) => m.id === next) && visit(next)));
    };
    return visit(dependencyId);
  };
  const selected =
    project.milestones.find((m) => m.id === selectedId) ??
    project.milestones[0];
  const timeline = useMemo(() => rangeFor(project.milestones), [project]);
  const pct = (date: string) =>
    Math.max(
      1.5,
      Math.min(
        98.5,
        ((toDay(date) - toDay(timeline.start)) /
          (toDay(timeline.end) - toDay(timeline.start))) *
          100,
      ),
    );
  const projectFacts = Object.fromEntries(
    Object.entries(data).map(([key, item]) => {
      const last = [...item.milestones].sort(
        (a, b) => toDay(b.forecast) - toDay(a.forecast),
      )[0];
      return [
        key,
        {
          forecast: last.forecast,
          variance: varianceText(last.planned, last.forecast),
        },
      ];
    }),
  );
  const selectedMember = memberByName[selected.owner];
  const visibleHolidays = team
    .filter((member) => project.milestones.some((m) => m.owner === member.name))
    .flatMap((member) =>
      member.holidays.map((holiday) => ({ ...holiday, member })),
    )
    .filter(
      (holiday) =>
        toDay(holiday.end) >= toDay(timeline.start) &&
        toDay(holiday.start) <= toDay(timeline.end),
    );
  const selectedHoliday = selectedMember?.holidays.find(
    (holiday) =>
      toDay(selected.forecast) >= toDay(holiday.start) &&
      toDay(selected.forecast) <= toDay(holiday.end),
  );
  const durationMonths = Math.max(
    3,
    Math.round((toDay(timeline.end) - toDay(timeline.start)) / 2629800000),
  );
  const dirty = JSON.stringify(project) !== JSON.stringify(saved[projectKey]);
  const change = (id: string, patch: Partial<Milestone>) => {
    const current = project.milestones.find((m) => m.id === id);
    if (current && patch.dependency !== undefined) {
      const invalid = patch.dependency.split(",").map((value) => value.trim()).filter((value) => project.milestones.some((m) => m.id === value)).find((value) => wouldCycle(id, value));
      if (invalid) { setNotice(`Cannot link ${current.name} to ${invalid}: that would create a dependency cycle.`); return; }
    }
    if (current && (patch.state === "complete" || patch.state === "active") && blockersFor(current).length) {
      setNotice(`${current.name} is blocked by ${blockersFor(current).map((m) => m.name).join(", ")}. Complete the dependency first.`);
      return;
    }
    setNotice("");
    setData((old) => ({
      ...old,
      [projectKey]: {
        ...old[projectKey],
        milestones: old[projectKey].milestones.map((m) =>
          m.id === id ? { ...m, ...patch } : m,
        ),
      },
    }));
  };
  const move = (index: number, by: number) => {
    const target = index + by;
    if (target < 0 || target >= project.milestones.length) return;
    const rows = [...project.milestones];
    [rows[index], rows[target]] = [rows[target], rows[index]];
    setData((old) => ({
      ...old,
      [projectKey]: { ...project, milestones: rows },
    }));
  };
  const insert = (index: number) => {
    const row: Milestone = {
      id: `${project.short.replaceAll(" ", "").toUpperCase()}-${Date.now().toString().slice(-3)}`,
      name: "New milestone",
      major: false,
      state: "planned",
      planned: "2026-09-15",
      forecast: "2026-09-15",
      owner: "Maria Chen",
      dependency: "",
    };
    const rows = [...project.milestones];
    rows.splice(index, 0, row);
    setData((old) => ({
      ...old,
      [projectKey]: { ...project, milestones: rows },
    }));
    setSelectedId(row.id);
    setEditing(row.id);
  };
  const remove = (index: number) => {
    if (project.milestones.length <= 1) { setNotice("Keep at least one milestone in each project."); return; }
    const affected = project.milestones.filter((item) => item.dependency.split(",").map((id) => id.trim()).includes(project.milestones[index].id));
    if (affected.length) { setNotice(`Remove the dependency from ${affected.map((item) => item.name).join(", ")} before deleting this milestone.`); return; }
    const rows = [...project.milestones];
    rows.splice(index, 1);
    setData((old) => ({
      ...old,
      [projectKey]: { ...project, milestones: rows },
    }));
    setSelectedId(rows[0]?.id || "");
  };
  const choose = (key: string) => {
    setProjectKey(key);
    setSelectedId(data[key].milestones[0].id);
    setEditing(null);
  };
  return (
    <div className="production-app">
      <aside className="production-sidebar">
        <a className="production-brand" href="/">
          <span>
            <ShieldCheck size={20} />
          </span>
          <strong>PRVIS</strong>
        </a>
        <button className="tenant-switch">
          <span>AC</span>
          <div>
            <strong>Acme Cloud</strong>
            <small>Customer workspace</small>
          </div>
          <ChevronDown size={16} />
        </button>
        <nav>
          <p>Workspace</p>
          {[
            ["Home", "/"],
            ["My work", "/my-work"],
            ["Programmes", "/programme"],
            ["Standards", "/control-library"],
            ["Controls & checks", "/controls"],
            ["Risk management", "/risk-management"],
            ["Third parties", "/third-parties"],
          ].map(([label, href]) => (
            <a
              className={label === "Programmes" ? "active" : ""}
              href={href}
              key={label}
            >
              {label}
            </a>
          ))}
        </nav>
        <div className="production-side-bottom">
          <a href="#">
            <CircleHelp size={17} />
            Help
          </a>
          <a href="#">
            <Settings size={17} />
            Settings
          </a>
          <button>
            <span>MC</span>
            <div>
              <strong>Maria Chen</strong>
              <small>Programme owner</small>
            </div>
            <ChevronDown size={15} />
          </button>
        </div>
      </aside>
      <main className="production-main">
        <header className="production-topbar">
          <div>
            <a href="/">GRC</a>
            <span>/</span>
            {lockedProjectKey ? (
              <>
                <a href="/programme">Programmes</a>
                <span>/</span>
                <strong>{project.name}</strong>
              </>
            ) : (
              <strong>Programmes</strong>
            )}
          </div>
          <div>
            <button aria-label="More programme actions">
              <MoreHorizontal size={18} />
            </button>
            <button className="primary-button">
              <Plus size={16} />
              New project
            </button>
          </div>
        </header>
        <div className="production-content">
          <header className="production-heading">
            <div>
              <p>{lockedProjectKey ? project.short.toUpperCase() + " PROJECT" : "COMPLIANCE PROGRAMME"}</p>
              <h1>{lockedProjectKey ? project.name : "2026 delivery plan"}</h1>
              <span>
                {lockedProjectKey
                  ? `${project.milestones.length} milestones on this project's own timeline.`
                  : `${Object.keys(data).length} projects managed separately, with one consolidated programme view.`}
              </span>
            </div>
            <div className="programme-health">
              <span className="health-dot" />
              <div>
                <small>Programme status</small>
                <strong>{atRisk || holidayConflicts ? "Needs attention" : "On track"}</strong>
              </div>
            </div>
          </header>
          <section className="programme-summary">
            {lockedProjectKey ? (
              <>
                <article>
                  <small>Milestones</small>
                  <strong>{project.milestones.length}</strong>
                  <span>{majorCount} major · {project.milestones.length - majorCount} minor</span>
                </article>
                <article>
                  <small>Completed</small>
                  <strong>{progressFor(project)}%</strong>
                  <span>{project.milestones.filter((m) => m.state === "complete").length} of {project.milestones.length}</span>
                </article>
                <article className="warning">
                  <small>At-risk milestones</small>
                  <strong>{projectAtRisk}</strong>
                  <span>Need delivery action</span>
                </article>
                <article className="warning">
                  <small>Holiday conflicts</small>
                  <strong>{projectHolidayConflicts}</strong>
                  <span>Major milestones affected</span>
                </article>
              </>
            ) : (
              <>
                <article>
                  <small>Active projects</small>
                  <strong>{Object.keys(data).length}</strong>
                  <span>{Object.values(data).map((item) => item.short).join(", ")}</span>
                </article>
                <article>
                  <small>Milestones completed</small>
                  <strong>{programmeProgress}%</strong>
                  <span>{allMilestones.filter((m) => m.state === "complete").length} of {allMilestones.length} across projects</span>
                </article>
                <article className="warning">
                  <small>At-risk milestones</small>
                  <strong>{atRisk}</strong>
                  <span>Need delivery action</span>
                </article>
                <article className="warning">
                  <small>Holiday conflicts</small>
                  <strong>{holidayConflicts}</strong>
                  <span>Major milestones affected</span>
                </article>
              </>
            )}
          </section>
          <section className="project-switcher" aria-label="Projects" style={lockedProjectKey ? { display: "none" } : undefined}>
            {Object.entries(data).map(([key, p]) => (
              <button
                className={projectKey === key ? "selected" : ""}
                onClick={() => choose(key)}
                style={{ ["--proj-color" as any]: projectColorFor(key) }}
                key={key}
              >
                <span><i className="project-dot" />{p.short}</span>
                <strong>{p.name}</strong>
                <div>
                  <i style={{ width: `${progressFor(p)}%` }} />
                  <em>{progressFor(p)}%</em>
                </div>
                <footer>
                  <small>
                    {fmt(projectFacts[key].forecast)} ·{" "}
                    {projectFacts[key].variance}
                  </small>
                  <ArrowRight size={14} />
                </footer>
              </button>
            ))}
          </section>
          <section className="programme-rollup" style={lockedProjectKey ? { display: "none" } : undefined}>
            <header>
              <div>
                <h2>Combined programme delivery</h2>
                <p>Each project remains independently managed.</p>
              </div>
              <span>Feeds GRC home</span>
            </header>
            <div className="rollup-rows">
              {Object.entries(data).map(([key, item]) => (
                <button key={key} onClick={() => choose(key)} style={{ ["--proj-color" as any]: projectColorFor(key) }}>
                  <strong>{item.short}</strong>
                  <div>
                    <i style={{ width: `${progressFor(item)}%` }} />
                  </div>
                  <b>{progressFor(item)}%</b>
                  <small>
                    {fmt(projectFacts[key].forecast)} ·{" "}
                    {projectFacts[key].variance}
                  </small>
                </button>
              ))}
            </div>
          </section>
          <section className="timeline-card">
            <header>
              <div>
                <p>PROJECT TIMELINE</p>
                <h2>{project.name}</h2>
                <span className="timeline-meta">
                  {progressFor(project)}% milestones completed ·{" "}
                  {fmt(projectFacts[projectKey].forecast)} ·{" "}
                  {projectFacts[projectKey].variance} · {durationMonths}-month
                  view
                </span>
              </div>
              <div className="timeline-key">
                <span>
                  <i className="planned" />
                  Plan
                </span>
                <span>
                  <i className="forecast" />
                  Current forecast
                </span>
                <span>
                  <i className="holiday" />
                  Holiday
                </span>
                <span>
                  <i className="major-key" />
                  Major
                </span>
                <span>
                  <i className="minor-key" />
                  Minor
                </span>
              </div>
            </header>
            <div className="production-timeline">
              <div className="timeline-track">
                <div className="plan-line" />
                <div className="forecast-line" />
              </div>
              {visibleHolidays.map((holiday, index) => (
                <div
                  className="holiday-window"
                  key={`${holiday.member.name}-${holiday.start}`}
                  style={{
                    left: `${pct(holiday.start)}%`,
                    width: `${Math.max(0.8, pct(holiday.end) - pct(holiday.start))}%`,
                    top: `${68 + (index % 2) * 8}px`,
                  }}
                >
                  <span>{holiday.member.name.split(" ")[0]} · away</span>
                </div>
              ))}
              {project.milestones.map((m, i) => {
                const planned = pct(m.planned);
                const forecast = pct(m.forecast);
                return (
                  <div className="marker-pair" key={m.id}>
                    {planned !== forecast && (
                      <i
                        className="variance-link"
                        style={{
                          left: `${Math.min(planned, forecast)}%`,
                          width: `${Math.abs(forecast - planned)}%`,
                        }}
                      />
                    )}
                    <span
                      className={`plan-marker ${m.major ? "major" : "minor"}`}
                      style={{ left: `${planned}%` }}
                    />
                    <button
                      className={`production-marker ${m.state} ${m.major ? "major" : "minor"} ${selected.id === m.id ? "selected" : ""}`}
                      style={{ left: `${forecast}%` }}
                      onClick={() => setSelectedId(m.id)}
                    >
                      <i />
                      {m.major && (
                        <span className={i % 2 ? "below" : "above"}>
                          <strong>{m.name}</strong>
                          <small>{fmt(m.forecast).replace(" 2026", "")}</small>
                        </span>
                      )}
                    </button>
                  </div>
                );
              })}
              <div className="timeline-months">
                {timeline.months.map((m, i) => (
                  <span style={{ left: `${pct(m.date)}%` }} key={m.date}>
                    {i === 0 ||
                    i === timeline.months.length - 1 ||
                    timeline.months.length < 14 ||
                    i % 2 === 0
                      ? m.label
                      : ""}
                  </span>
                ))}
              </div>
            </div>
            <footer>
              <span>
                <CalendarDays size={15} />
                Range adjusts automatically from 3 to 40 months as dates change.
              </span>
              <button>
                Open full timeline <ArrowRight size={14} />
              </button>
            </footer>
          </section>
          <section className="production-section milestone-card">
            <header>
              <div>
                <h2>Milestones</h2>
                <p>
                  Edit in place, reorder, or insert a milestone between two
                  existing rows.
                </p>
              </div>
              <button type="button" onClick={() => setShowHistory((value) => !value)}><CalendarDays size={15} /> History ({history[projectKey]?.length ?? 0})</button>
              <button onClick={() => insert(project.milestones.length)}>
                <Plus size={15} />
                Add milestone
              </button>
            </header>
            {notice && <p className="milestone-notice" role="alert">{notice}</p>}
            {showHistory && <div className="milestone-history" aria-label="Saved milestone versions">{(history[projectKey] ?? []).length ? history[projectKey].map((version, index) => <div key={`${version.savedAt}-${index}`}><span>{new Date(version.savedAt).toLocaleString("en-GB")} · {version.milestones.length} milestones</span><button type="button" onClick={() => { setData((old) => ({ ...old, [projectKey]: { ...old[projectKey], milestones: structuredClone(version.milestones) } })); setShowHistory(false); setNotice("Prior version loaded as a draft. Save milestones to make it current."); }}>Load as draft</button></div>) : <p>No saved changes yet.</p>}</div>}
            <div className="milestone-grid heading">
              <span></span>
              <span>Milestone</span>
              <span>Type</span>
              <span>Status</span>
              <span>Planned</span>
              <span>Current forecast</span>
              <span>Owner</span>
              <span>Dependency</span>
              <span></span>
            </div>
            <div className="milestone-scroll">
              {project.milestones.map((m, index) => (
                <div className="milestone-wrap" key={m.id}>
                  {index > 0 && (
                    <button
                      className="insert-row"
                      onClick={() => insert(index)}
                    >
                      <Plus size={13} />
                      <span>Insert milestone</span>
                    </button>
                  )}
                  <div
                    className={`milestone-grid row ${selected.id === m.id ? "selected" : ""}`}
                    onClick={() => setSelectedId(m.id)}
                  >
                    <GripVertical size={16} />
                    {editing === m.id ? (
                      <input
                        value={m.name}
                        onChange={(e) => change(m.id, { name: e.target.value })}
                      />
                    ) : (
                      <span className="milestone-name">
                        <i className={m.major ? "major" : "minor"} />
                        <span>
                          <strong>{m.name}</strong>
                          <small>{m.id}</small>
                        </span>
                      </span>
                    )}
                    <select
                      value={m.major ? "Major" : "Minor"}
                      onChange={(e) =>
                        change(m.id, { major: e.target.value === "Major" })
                      }
                    >
                      <option>Major</option>
                      <option>Minor</option>
                    </select>
                    <select
                      value={m.state}
                      onChange={(e) =>
                        change(m.id, { state: e.target.value as State })
                      }
                    >
                      <option value="complete">Completed</option>
                      <option value="active">In progress</option>
                      <option value="risk">At risk</option>
                      <option value="planned">Planned</option>
                    </select>
                    <input
                      type="date"
                      value={m.planned}
                      onChange={(e) =>
                        change(m.id, { planned: e.target.value })
                      }
                    />
                    <input
                      type="date"
                      value={m.forecast}
                      onChange={(e) =>
                        change(m.id, { forecast: e.target.value })
                      }
                    />
                    <select
                      value={m.owner}
                      onChange={(e) => change(m.id, { owner: e.target.value })}
                    >
                      {people.map((p) => (
                        <option key={p}>{p}</option>
                      ))}
                    </select>
                    <input
                      value={m.dependency}
                      placeholder="None"
                      onChange={(e) =>
                        change(m.id, { dependency: e.target.value })
                      }
                    />
                    <div className="row-controls">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditing(editing === m.id ? null : m.id);
                        }}
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          move(index, -1);
                        }}
                      >
                        <ArrowUp size={14} />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          move(index, 1);
                        }}
                      >
                        <ArrowDown size={14} />
                      </button>
                      <button
                        className="delete"
                        onClick={(e) => {
                          e.stopPropagation();
                          remove(index);
                        }}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <footer className="section-save">
              <span>
                {dirty
                  ? "Unsaved milestone changes"
                  : "All milestone changes saved"}
              </span>
              <div>
                <button
                  disabled={!dirty}
                  onClick={() =>
                    setData((old) => ({
                      ...old,
                      [projectKey]: structuredClone(saved[projectKey]),
                    }))
                  }
                >
                  Cancel
                </button>
                <button
                  className="primary-button"
                  disabled={!dirty}
                  onClick={() => {
                    setHistory((old) => ({ ...old, [projectKey]: [{ savedAt: new Date().toISOString(), milestones: structuredClone(saved[projectKey].milestones) }, ...(old[projectKey] ?? [])] }));
                    setSaved((old) => ({ ...old, [projectKey]: structuredClone(project) }));
                    setNotice("Milestones saved. Previous version available in history.");
                  }}
                >
                  <Save size={15} />
                  Save milestones
                </button>
              </div>
            </footer>
          </section>
          <section className="production-section team-card">
            <header>
              <div>
                <h2>Programme team</h2>
                <p>
                  Customer and PRVIS delivery contacts. Recorded holidays are
                  reflected in the timeline.
                </p>
              </div>
              <button type="button" onClick={addMember}>
                <Users size={15} />
                Add member
              </button>
            </header>
            {editingMember !== null && team[editingMember] && <div className="team-inline-editor" aria-label="Edit team member">
              <header><strong>{team[editingMember].name || "New team member"}</strong><button type="button" onClick={() => setEditingMember(null)}>Close editor</button></header>
              <div className="team-editor-fields">
                {(["name", "role", "email", "phone", "slack", "teams"] as const).map((field) => <label key={field}><span>{field === "name" ? "Name" : field === "role" ? "Role" : field === "email" ? "Corporate email" : field === "phone" ? "Phone" : field === "slack" ? "Slack" : "Teams"}</span><input type={field === "email" ? "email" : "text"} value={team[editingMember][field]} onChange={(e) => changeMember(editingMember, { [field]: e.target.value })} /></label>)}
                <label><span>Party</span><select value={team[editingMember].party} onChange={(e) => changeMember(editingMember, { party: e.target.value as Member["party"] })}><option>Customer</option><option>PRVIS</option></select></label>
              </div>
              <strong>Upcoming holidays</strong>
              {team[editingMember].holidays.map((holiday, holidayIndex) => <div className="team-holiday-edit" key={holidayIndex}><label>From <input type="date" value={holiday.start} onChange={(e) => changeMember(editingMember, { holidays: team[editingMember].holidays.map((item, i) => i === holidayIndex ? { ...item, start: e.target.value } : item) })}/></label><label>To <input type="date" value={holiday.end} onChange={(e) => changeMember(editingMember, { holidays: team[editingMember].holidays.map((item, i) => i === holidayIndex ? { ...item, end: e.target.value } : item) })}/></label><button type="button" onClick={() => changeMember(editingMember, { holidays: team[editingMember].holidays.filter((_, i) => i !== holidayIndex) })}>Remove</button></div>)}
              <button type="button" onClick={() => changeMember(editingMember, { holidays: [...team[editingMember].holidays, { start: "", end: "" }] })}>+ Add holiday or date range</button>
            </div>}
            <div className="team-columns">
              <div>
                <h3>Customer</h3>
                {team
                  .filter((m) => m.party === "Customer")
                  .map((m) => (
                    <article key={m.name}>
                      <span className="avatar">{m.initials}</span>
                      <div className="member-identity">
                        <strong>{m.name}</strong>
                        <small>{m.role}</small>
                      </div>
                      <div className="member-contact">
                        <span>{m.email}</span>
                        <small>{m.phone}</small>
                      </div>
                      <div className="member-channels">
                        <span>Slack {m.slack}</span>
                        <small>Teams {m.teams}</small>
                      </div>
                      <span className="holiday">
                        <CalendarDays size={13} />
                        {m.holidays.length ? m.holidays.map((holiday) => holiday.start === holiday.end ? holiday.start : `${holiday.start}–${holiday.end}`).join("; ") : "No holidays"}
                      </span>
                      <button type="button" aria-label={`Edit ${m.name}`} onClick={() => setEditingMember(team.indexOf(m))}>
                        <Pencil size={14} />
                      </button>
                    </article>
                  ))}
              </div>
              <div>
                <h3>PRVIS</h3>
                {team
                  .filter((m) => m.party === "PRVIS")
                  .map((m) => (
                    <article key={m.name}>
                      <span className="avatar">{m.initials}</span>
                      <div className="member-identity">
                        <strong>{m.name}</strong>
                        <small>{m.role}</small>
                      </div>
                      <div className="member-contact">
                        <span>{m.email}</span>
                        <small>{m.phone}</small>
                      </div>
                      <div className="member-channels">
                        <span>Slack {m.slack}</span>
                        <small>Teams {m.teams}</small>
                      </div>
                      <span className="holiday">
                        <CalendarDays size={13} />
                        {m.holidays.length ? m.holidays.map((holiday) => holiday.start === holiday.end ? holiday.start : `${holiday.start}–${holiday.end}`).join("; ") : "No holidays"}
                      </span>
                      <button type="button" aria-label={`Edit ${m.name}`} onClick={() => setEditingMember(team.indexOf(m))}>
                        <Pencil size={14} />
                      </button>
                    </article>
                  ))}
              </div>
            </div>
            <footer className="section-save">
              <span>{teamDirty ? "Unsaved team changes" : teamSavedAt ? `Team saved ${new Date(teamSavedAt).toLocaleString("en-GB")}` : "No team changes"}</span>
              <div>
                <button type="button" disabled={!teamDirty} onClick={() => { setTeam(structuredClone(savedTeam)); setEditingMember(null); }}>Cancel</button>
                <button type="button" className="primary-button" disabled={!teamDirty || team.some((member) => !member.name.trim() || !member.email.includes("@") || member.holidays.some((holiday) => !holiday.start || !holiday.end || holiday.end < holiday.start))} onClick={() => { setSavedTeam(structuredClone(team)); setEditingMember(null); setTeamSavedAt(new Date().toISOString()); }}>
                  <Save size={15} />
                  Save team
                </button>
              </div>
            </footer>
          </section>
        </div>
      </main>
      <aside className="production-context">
        <header>
          <p>MILESTONE</p>
          <span className={`status ${selected.state}`}>
            {stateLabel[selected.state]}
          </span>
          <h2>{selected.name}</h2>
          <small>
            {selected.id} · {project.short}
          </small>
        </header>
        <div className="context-scroll">
          <section>
            <label>Current forecast</label>
            <strong>{fmt(selected.forecast)}</strong>
            <span>
              {Math.max(
                0,
                Math.round(
                  (toDay(selected.forecast) - toDay(selected.planned)) /
                    86400000,
                ),
              )}{" "}
              days after plan
            </span>
          </section>
          {selectedHoliday && (
            <div className="attention-note">
              <TriangleAlert size={16} />
              <span>
                <strong>Holiday conflict</strong>
                <small>
                  {selected.owner.split(" ")[0]} is away{" "}
                  {selectedHoliday.start === selectedHoliday.end ? fmt(selectedHoliday.start) : `${fmt(selectedHoliday.start)}–${fmt(selectedHoliday.end)}`}. This milestone is forecast for{" "}
                  {fmt(selected.forecast)}.
                </small>
              </span>
            </div>
          )}
          <section>
            <label>Delivery</label>
            <dl>
              <div>
                <dt>Owner</dt>
                <dd>{selected.owner}</dd>
              </div>
              <div>
                <dt>Planned</dt>
                <dd>{fmt(selected.planned)}</dd>
              </div>
              <div>
                <dt>Type</dt>
                <dd>{selected.major ? "Major" : "Minor"}</dd>
              </div>
              <div>
                <dt>Party</dt>
                <dd>{selectedMember?.party ?? "Not assigned"}</dd>
              </div>
              <div>
                <dt>Role</dt>
                <dd>{selectedMember?.role ?? "Not assigned"}</dd>
              </div>
            </dl>
          </section>
          <section>
            <label>Dependency</label>
            {selected.dependency ? (
              <a href="#">
                <Link2 size={14} />
                {selected.dependency}
              </a>
            ) : (
              <span>No dependency recorded</span>
            )}
          </section>
          <section>
            <label>Meaning of completion</label>
            <p>
              {selected.name === "Internal audit complete"
                ? "The approved internal-audit report is issued, findings are recorded, and required corrective actions have owners and dates."
                : "The milestone owner confirms the agreed outcome and attaches the supporting record."}
            </p>
          </section>
          <section>
            <label>Linked work</label>
            <a href="/my-work">
              <Check size={14} />3 assigned tasks
            </a>
            <a href="/risk-management">
              <ShieldCheck size={14} />1 related risk
            </a>
          </section>
          <section>
            <label>Programme effect</label>
            <p>
              A date change can move the {project.short} forecast and the
              combined programme completion date.
            </p>
          </section>
        </div>
        <footer>
          <button>Ask PRVIS</button>
          <button
            className="primary-button"
            onClick={() => setEditing(selected.id)}
          >
            Edit milestone
          </button>
        </footer>
      </aside>
    </div>
  );
}
