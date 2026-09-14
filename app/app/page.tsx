"use client";

import { useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowLeft,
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
  Settings,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

type Status = "completed" | "in-progress" | "at-risk" | "overdue" | "planned";
type Milestone = {
  id: string;
  type: "major" | "minor";
  name: string;
  status: Status;
  plan: string;
  current: string;
  owner: string;
  dep: string;
};
type Project = {
  name: string;
  short: string;
  progress: number;
  forecast: string;
  state: "good" | "attention" | "risk";
  milestones: Milestone[];
};
type Person = {
  id: string;
  party: "customer" | "prvis";
  name: string;
  role: string;
  email: string;
  phone: string;
  slack: string;
  teams: string;
  holidays: string;
  editing?: boolean;
};

const initialProjects: Record<string, Project> = {
  iso: {
    name: "ISO 27001 Certification",
    short: "ISO",
    progress: 61,
    forecast: "18 Dec · 14 days late",
    state: "risk",
    milestones: [
      {
        id: "I1",
        type: "major",
        name: "Programme kickoff",
        status: "completed",
        plan: "2026-01-06",
        current: "2026-01-06",
        owner: "Maria Chen",
        dep: "",
      },
      {
        id: "I2",
        type: "major",
        name: "Scope approved",
        status: "completed",
        plan: "2026-01-24",
        current: "2026-02-03",
        owner: "Maria Chen",
        dep: "I1",
      },
      {
        id: "I3",
        type: "major",
        name: "Risk assessment",
        status: "completed",
        plan: "2026-03-14",
        current: "2026-03-27",
        owner: "Maria Chen",
        dep: "I2",
      },
      {
        id: "I4",
        type: "minor",
        name: "Policy approvals",
        status: "completed",
        plan: "2026-05-15",
        current: "2026-05-20",
        owner: "Lena Hoffmann",
        dep: "CC-GOV-001",
      },
      {
        id: "I5",
        type: "major",
        name: "Controls operating",
        status: "in-progress",
        plan: "2026-08-15",
        current: "2026-09-12",
        owner: "Lena Hoffmann",
        dep: "T-208; CC-AC-002",
      },
      {
        id: "I6",
        type: "major",
        name: "Internal audit",
        status: "at-risk",
        plan: "2026-09-15",
        current: "2026-10-02",
        owner: "Daniel Weber",
        dep: "I5",
      },
      {
        id: "I7",
        type: "major",
        name: "Stage 1 audit",
        status: "planned",
        plan: "2026-11-03",
        current: "2026-11-17",
        owner: "Aisha Rao",
        dep: "I6",
      },
      {
        id: "I8",
        type: "major",
        name: "Certification decision",
        status: "planned",
        plan: "2026-12-08",
        current: "2026-12-18",
        owner: "Maria Chen",
        dep: "I7",
      },
    ],
  },
  gdpr: {
    name: "GDPR Operationalisation",
    short: "GDPR",
    progress: 54,
    forecast: "26 Nov · 6 days late",
    state: "attention",
    milestones: [
      {
        id: "G1",
        type: "major",
        name: "Data inventory",
        status: "completed",
        plan: "2026-02-10",
        current: "2026-02-14",
        owner: "Maria Chen",
        dep: "",
      },
      {
        id: "G2",
        type: "major",
        name: "ROPA approved",
        status: "completed",
        plan: "2026-04-30",
        current: "2026-05-08",
        owner: "Maria Chen",
        dep: "G1",
      },
      {
        id: "G3",
        type: "minor",
        name: "Notice updates",
        status: "in-progress",
        plan: "2026-07-20",
        current: "2026-07-28",
        owner: "Lena Hoffmann",
        dep: "G2",
      },
      {
        id: "G4",
        type: "major",
        name: "DPIA backlog cleared",
        status: "at-risk",
        plan: "2026-08-31",
        current: "2026-09-18",
        owner: "Jonas Keller",
        dep: "T-441",
      },
      {
        id: "G5",
        type: "major",
        name: "Management review",
        status: "planned",
        plan: "2026-11-20",
        current: "2026-11-26",
        owner: "Maria Chen",
        dep: "G4",
      },
    ],
  },
  soc: {
    name: "SOC 2 Type II Readiness",
    short: "SOC 2",
    progress: 48,
    forecast: "30 Nov · on track",
    state: "good",
    milestones: [
      {
        id: "S1",
        type: "major",
        name: "Scope confirmed",
        status: "completed",
        plan: "2026-02-01",
        current: "2026-02-01",
        owner: "Maria Chen",
        dep: "",
      },
      {
        id: "S2",
        type: "minor",
        name: "Control mapping",
        status: "completed",
        plan: "2026-03-20",
        current: "2026-03-24",
        owner: "Jonas Keller",
        dep: "S1",
      },
      {
        id: "S3",
        type: "major",
        name: "Observation period starts",
        status: "completed",
        plan: "2026-04-01",
        current: "2026-04-01",
        owner: "Maria Chen",
        dep: "CC-AC-002",
      },
      {
        id: "S4",
        type: "major",
        name: "Evidence checkpoint",
        status: "in-progress",
        plan: "2026-09-30",
        current: "2026-09-30",
        owner: "Lena Hoffmann",
        dep: "T-507",
      },
      {
        id: "S5",
        type: "major",
        name: "Readiness review",
        status: "planned",
        plan: "2026-11-30",
        current: "2026-11-30",
        owner: "Jonas Keller",
        dep: "S4",
      },
    ],
  },
};

const initialPeople: Person[] = [
  {
    id: "C1",
    party: "customer",
    name: "Maria Chen",
    role: "Programme owner",
    email: "maria@acme.example",
    phone: "+49 151 555 0182",
    slack: "@maria.chen",
    teams: "Maria Chen",
    holidays: "21–31 Dec 2026",
  },
  {
    id: "C2",
    party: "customer",
    name: "Daniel Weber",
    role: "Internal auditor",
    email: "daniel@acme.example",
    phone: "+49 151 555 0144",
    slack: "@daniel.weber",
    teams: "Daniel Weber",
    holidays: "28 Sep–5 Oct 2026",
  },
  {
    id: "C3",
    party: "customer",
    name: "Lena Hoffmann",
    role: "Control owner",
    email: "lena@acme.example",
    phone: "+49 151 555 0168",
    slack: "@lena.h",
    teams: "Lena Hoffmann",
    holidays: "10–21 Aug 2026",
  },
  {
    id: "P1",
    party: "prvis",
    name: "Aisha Rao",
    role: "Lead consultant",
    email: "aisha@prvis.example",
    phone: "+49 151 555 0121",
    slack: "@aisha.rao",
    teams: "Aisha Rao",
    holidays: "14–20 Nov 2026",
  },
  {
    id: "P2",
    party: "prvis",
    name: "Jonas Keller",
    role: "GRC analyst",
    email: "jonas@prvis.example",
    phone: "+49 151 555 0191",
    slack: "@jonas.keller",
    teams: "Jonas Keller",
    holidays: "12 Oct; 24–28 Dec 2026",
  },
];

const holidayMap: Record<
  string,
  { start: string; end: string; label: string }[]
> = {
  "Maria Chen": [
    { start: "2026-12-21", end: "2026-12-31", label: "21–31 Dec" },
  ],
  "Daniel Weber": [
    { start: "2026-09-28", end: "2026-10-05", label: "28 Sep–5 Oct" },
  ],
  "Lena Hoffmann": [
    { start: "2026-08-10", end: "2026-08-21", label: "10–21 Aug" },
  ],
  "Aisha Rao": [{ start: "2026-11-14", end: "2026-11-20", label: "14–20 Nov" }],
  "Jonas Keller": [
    { start: "2026-10-12", end: "2026-10-12", label: "12 Oct" },
    { start: "2026-12-24", end: "2026-12-28", label: "24–28 Dec" },
  ],
};

const statusLabel: Record<Status, string> = {
  completed: "Completed",
  "in-progress": "In progress",
  "at-risk": "At risk",
  overdue: "Overdue",
  planned: "Planned",
};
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
const day = (value: string) => Date.parse(value + "T00:00:00Z");
const isoDate = (value: Date) => value.toISOString().slice(0, 10);
const monthStart = (value: Date) =>
  new Date(Date.UTC(value.getUTCFullYear(), value.getUTCMonth(), 1));
const monthEnd = (value: Date) =>
  new Date(Date.UTC(value.getUTCFullYear(), value.getUTCMonth() + 1, 0));
const addMonths = (value: Date, count: number) =>
  new Date(Date.UTC(value.getUTCFullYear(), value.getUTCMonth() + count, 1));
const shortDate = (value: string) =>
  new Date(value + "T00:00:00Z").toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
const fullDate = (value: string) =>
  new Date(value + "T00:00:00Z").toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
const compactDate = (value: string) =>
  new Date(value + "T00:00:00Z").toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "2-digit",
    timeZone: "UTC",
  });
const clone = <T,>(value: T): T => structuredClone(value);
const withoutEditing = (list: Person[]): Person[] =>
  list.map((person) => ({
    id: person.id,
    party: person.party,
    name: person.name,
    role: person.role,
    email: person.email,
    phone: person.phone,
    slack: person.slack,
    teams: person.teams,
    holidays: person.holidays,
  }));

function timelineFor(project: Project) {
  const values = project.milestones
    .flatMap((m) => [m.plan, m.current])
    .filter(Boolean)
    .sort();
  const first = monthStart(
    new Date((values[0] || isoDate(new Date())) + "T00:00:00Z"),
  );
  const naturalEnd = monthEnd(
    new Date(
      (values.at(-1) || values[0] || isoDate(new Date())) + "T00:00:00Z",
    ),
  );
  const minimumEnd = monthEnd(addMonths(first, 2));
  const end = naturalEnd < minimumEnd ? minimumEnd : naturalEnd;
  const months: { key: string; label: string; year: number; show: boolean }[] =
    [];
  for (let cursor = first; cursor <= end; cursor = addMonths(cursor, 1))
    months.push({
      key: isoDate(cursor),
      label: cursor.toLocaleDateString("en-GB", {
        month: "short",
        timeZone: "UTC",
      }),
      year: cursor.getUTCFullYear(),
      show: false,
    });
  const step =
    months.length <= 12
      ? 1
      : months.length <= 24
        ? 2
        : months.length <= 40
          ? 3
          : 6;
  months.forEach((month, index) => {
    month.show =
      index % step === 0 ||
      month.label === "Jan" ||
      index === months.length - 1;
  });
  return { start: isoDate(first), end: isoDate(end), months };
}

function forecastFor(project: Project) {
  const planned =
    project.milestones
      .map((m) => m.plan)
      .sort()
      .at(-1) || "";
  const current =
    project.milestones
      .map((m) => m.current)
      .sort()
      .at(-1) || planned;
  const variance = Math.round((day(current) - day(planned)) / 86400000);
  const timing =
    variance > 0
      ? `${variance} days late`
      : variance < 0
        ? `${Math.abs(variance)} days early`
        : "on track";
  return `${fullDate(current)} · ${timing}`;
}

export default function ProgrammePage() {
  const [projects, setProjects] = useState<Record<string, Project>>(() =>
    clone(initialProjects),
  );
  const [savedProjects, setSavedProjects] = useState<Record<string, Project>>(
    () => clone(initialProjects),
  );
  const [current, setCurrent] = useState("iso");
  const [selectedId, setSelectedId] = useState("I7");
  const [people, setPeople] = useState<Person[]>(() => clone(initialPeople));
  const [savedPeople, setSavedPeople] = useState<Person[]>(() =>
    clone(initialPeople),
  );
  const [dragged, setDragged] = useState<string | null>(null);
  const [editingMilestoneId, setEditingMilestoneId] = useState<string | null>(
    null,
  );
  const project = projects[current];
  const selected =
    project.milestones.find((m) => m.id === selectedId) ||
    project.milestones[0];
  const selectedPerson = people.find((p) => p.name === selected?.owner);
  const conflictFor = (m: Milestone) =>
    m.type === "major" &&
    (holidayMap[m.owner] || []).find(
      (h) => m.current >= h.start && m.current <= h.end,
    );
  const selectedConflict = selected ? conflictFor(selected) : undefined;
  const overall = Math.round(
    Object.values(projects).reduce((sum, p) => sum + p.progress, 0) /
      Object.keys(projects).length,
  );
  const riskCount = Object.values(projects)
    .flatMap((p) => p.milestones)
    .filter((m) => m.status === "at-risk" || m.status === "overdue").length;
  const holidayConflicts = Object.values(projects)
    .flatMap((p) => p.milestones)
    .filter(conflictFor).length;
  const ownerNames = useMemo(
    () => people.filter((p) => p.name).map((p) => p.name),
    [people],
  );
  const timeline = useMemo(() => timelineFor(project), [project]);
  const timelinePct = (value: string) =>
    Math.max(
      2,
      Math.min(
        98,
        ((day(value) - day(timeline.start)) /
          (day(timeline.end) - day(timeline.start))) *
          100,
      ),
    );
  const milestonesDirty =
    JSON.stringify(project.milestones) !==
    JSON.stringify(savedProjects[current].milestones);
  const cleanPeople = withoutEditing(people);
  const cleanSavedPeople = withoutEditing(savedPeople);
  const teamsDirty =
    JSON.stringify(cleanPeople) !== JSON.stringify(cleanSavedPeople);

  function updateMilestone(id: string, patch: Partial<Milestone>) {
    setProjects((prev) => ({
      ...prev,
      [current]: {
        ...prev[current],
        milestones: prev[current].milestones.map((m) =>
          m.id === id ? { ...m, ...patch } : m,
        ),
      },
    }));
  }
  function moveMilestone(index: number, delta: number) {
    const next = index + delta;
    if (next < 0 || next >= project.milestones.length) return;
    const rows = [...project.milestones];
    [rows[index], rows[next]] = [rows[next], rows[index]];
    setProjects((prev) => ({
      ...prev,
      [current]: { ...prev[current], milestones: rows },
    }));
  }
  function insertMilestone(index: number) {
    const id = `${project.short.charAt(0)}${Date.now().toString().slice(-4)}`;
    const item: Milestone = {
      id,
      type: "minor",
      name: "New milestone",
      status: "planned",
      plan: "2026-09-01",
      current: "2026-09-01",
      owner: ownerNames[0] || "",
      dep: "",
    };
    const rows = [...project.milestones];
    rows.splice(index, 0, item);
    setProjects((prev) => ({
      ...prev,
      [current]: { ...prev[current], milestones: rows },
    }));
    setSelectedId(id);
    setEditingMilestoneId(id);
  }
  function removeMilestone(index: number) {
    const rows = [...project.milestones];
    rows.splice(index, 1);
    setProjects((prev) => ({
      ...prev,
      [current]: { ...prev[current], milestones: rows },
    }));
    setSelectedId(rows[0]?.id || "");
    setEditingMilestoneId(null);
  }
  function dropOn(target: string) {
    if (!dragged || dragged === target) return;
    const rows = [...project.milestones],
      from = rows.findIndex((m) => m.id === dragged),
      to = rows.findIndex((m) => m.id === target);
    const [item] = rows.splice(from, 1);
    rows.splice(to, 0, item);
    setProjects((prev) => ({
      ...prev,
      [current]: { ...prev[current], milestones: rows },
    }));
    setDragged(null);
  }
  function updatePerson(id: string, patch: Partial<Person>) {
    setPeople((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    );
  }
  function addPerson(party: "customer" | "prvis") {
    const person: Person = {
      id: `${party}-${people.length + 1}`,
      party,
      name: "New team member",
      role: "Role",
      email: "",
      phone: "",
      slack: "",
      teams: "",
      holidays: "",
      editing: true,
    };
    setPeople((prev) => [...prev, person]);
  }
  function saveMilestones() {
    setSavedProjects((prev) => ({ ...prev, [current]: clone(project) }));
    setEditingMilestoneId(null);
  }
  function cancelMilestones() {
    const restored = clone(savedProjects[current]);
    setProjects((prev) => ({ ...prev, [current]: restored }));
    setSelectedId(restored.milestones[0]?.id || "");
    setDragged(null);
    setEditingMilestoneId(null);
  }
  function saveTeams() {
    const saved = clone(cleanPeople);
    setPeople(saved);
    setSavedPeople(saved);
  }
  function cancelTeams() {
    setPeople(clone(savedPeople));
  }

  const timelineOwners = [...new Set(project.milestones.map((m) => m.owner))];
  const visibleHolidays = timelineOwners.flatMap((owner) =>
    (holidayMap[owner] || [])
      .filter((h) => h.end >= timeline.start && h.start <= timeline.end)
      .map((h) => ({ owner, ...h })),
  );
  return (
    <div className="prvis-app">
      <aside className="prvis-sidebar">
        <div className="prvis-brand">
          <span className="prvis-mark">
            <ShieldCheck size={18} />
          </span>
          <strong>PRVIS</strong>
        </div>
        <button className="org-switch" type="button">
          <span>AC</span>
          <div>
            <strong>Acme Cloud</strong>
            <small>Customer workspace</small>
          </div>
          <ChevronDown size={15} />
        </button>
        <nav aria-label="Main navigation">
          <p>Workspace</p>
          {nav.map((label) => {
            const href =
              label === "Home"
                ? "/"
                : label === "My work"
                  ? "/my-work.html"
                  : label === "Programmes"
                    ? "/programme.html"
                    : label === "Standards"
                      ? "/control-library"
                      : label === "Controls & checks"
                        ? "/controls.html"
                        : label === "Risk management"
                          ? "/risk-management"
                          : label === "Third parties"
                            ? "/third-parties"
                            : null;
            return href ? (
              <a
                href={href}
                className={label === "Programmes" ? "active" : ""}
                key={label}
              >
                <span>{label}</span>
                {label === "Standards" && <em>3</em>}
              </a>
            ) : (
              <span
                className="nav-unavailable"
                aria-disabled="true"
                title="Page not yet built"
                key={label}
              >
                <span>{label}</span>
              </span>
            );
          })}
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
        <header
          className="workspace-topbar"
          aria-label="Reserved page navigation"
        />
        <div className="programme-content">
          <section className="programme-title">
            <div>
              <h1>Compliance Programme</h1>
              <span>
                Three independently managed projects, one consolidated delivery
                view.
              </span>
            </div>
          </section>
          <section className="metric-row">
            <div>
              <small>Active projects</small>
              <strong>3</strong>
              <span>ISO, GDPR and SOC 2</span>
            </div>
            <div>
              <small>Overall delivery</small>
              <strong>{overall}%</strong>
              <span>Across active projects</span>
            </div>
            <div>
              <small>At-risk milestones</small>
              <strong>{riskCount}</strong>
              <span>Need delivery action</span>
            </div>
            <div className={holidayConflicts ? "metric-warning" : ""}>
              <small>Holiday conflicts</small>
              <strong>{holidayConflicts}</strong>
              <span>Major milestone affected</span>
            </div>
          </section>
          <section className="content-section">
            <div className="section-heading">
              <div>
                <h2>Projects in this programme</h2>
                <p>Choose a project to manage its timeline and milestones.</p>
              </div>
              <button className="secondary-action">Programme settings</button>
            </div>
            <div className="project-grid">
              {Object.entries(projects).map(([key, p]) => (
                <button
                  key={key}
                  className={`project-card ${current === key ? "selected" : ""}`}
                  onClick={() => {
                    setCurrent(key);
                    setSelectedId(p.milestones[0]?.id || "");
                    setEditingMilestoneId(null);
                  }}
                  aria-pressed={current === key}
                >
                  <div className="project-card-top">
                    <span>{p.short}</span>
                    <i className={p.state} />
                  </div>
                  <strong>{p.name}</strong>
                  <small>{p.progress}% delivered</small>
                  <div className="progress-track">
                    <i style={{ width: `${p.progress}%` }} />
                  </div>
                  <footer>
                    <span>{forecastFor(p)}</span>
                    <ArrowRight size={14} />
                  </footer>
                </button>
              ))}
            </div>
          </section>
          <section className="content-section combined-section">
            <div className="section-heading">
              <div>
                <h2>Combined programme delivery</h2>
                <p>
                  Summarised here; each project retains its own milestone
                  register.
                </p>
              </div>
              <span className="home-sync">Feeds GRC Home</span>
            </div>
            <div className="combined-bars">
              {Object.values(projects).map((p) => (
                <div key={p.name}>
                  <strong>{p.short}</strong>
                  <div>
                    <i
                      className={p.state}
                      style={{ width: `${p.progress}%` }}
                    />
                  </div>
                  <span>{p.progress}%</span>
                  <small>{forecastFor(p)}</small>
                </div>
              ))}
            </div>
          </section>
          <section className="content-section timeline-section">
            <div className="section-heading">
              <div>
                <p className="section-kicker">SELECTED PROJECT</p>
                <h2>{project.name}</h2>
                <span>
                  {project.progress}% delivered · {forecastFor(project)} ·{" "}
                  {timeline.months.length}-month view
                </span>
              </div>
              <div className="timeline-legend">
                <span>
                  <i className="major-symbol" />
                  Major
                </span>
                <span>
                  <i className="minor-symbol" />
                  Minor
                </span>
                <span>
                  <i className="holiday-symbol" />
                  Holiday
                </span>
              </div>
            </div>
            <div className="timeline-canvas">
              <div className="timeline-axis" />
              {visibleHolidays.map((h, index) => {
                const start =
                  h.start < timeline.start ? timeline.start : h.start;
                const end = h.end > timeline.end ? timeline.end : h.end;
                return (
                  <div key={`${h.owner}-${index}`}>
                    <span
                      className="holiday-band"
                      style={{
                        left: `${timelinePct(start)}%`,
                        width: `${Math.max(1, timelinePct(end) - timelinePct(start))}%`,
                      }}
                    />
                    <small
                      className="holiday-name"
                      style={{
                        left: `${(timelinePct(start) + timelinePct(end)) / 2}%`,
                      }}
                    >
                      {h.owner.split(" ")[0]} away
                    </small>
                  </div>
                );
              })}
              {project.milestones.map((m, index) => {
                const conflict = conflictFor(m);
                return (
                  <button
                    key={m.id}
                    className={`timeline-marker ${m.type} ${m.status} ${conflict ? "conflict" : ""}`}
                    style={{ left: `${timelinePct(m.current)}%` }}
                    onClick={() => setSelectedId(m.id)}
                    aria-label={`${m.name}, ${shortDate(m.current)}${conflict ? ", owner away" : ""}`}
                  >
                    <span className={index % 2 ? "below" : "above"}>
                      <strong>{m.name}</strong>
                      <small>{shortDate(m.current)}</small>
                      {conflict && <em>Owner away</em>}
                    </span>
                  </button>
                );
              })}
              <div
                className="timeline-months"
                style={{
                  gridTemplateColumns: `repeat(${timeline.months.length},1fr)`,
                }}
              >
                {timeline.months.map((month, index) => (
                  <span key={month.key}>
                    {month.show && (
                      <>
                        <b>{month.label}</b>
                        {(index === 0 || month.label === "Jan") && (
                          <em>{month.year}</em>
                        )}
                      </>
                    )}
                  </span>
                ))}
              </div>
            </div>
            <p className="timeline-note">
              <CalendarDays size={14} />
              Timeline range and label density adjust automatically from three
              months to multi-year programmes. Holiday conflicts remain aligned
              to the recalculated dates.
            </p>
          </section>
          <section className="content-section milestone-section">
            <div className="section-heading">
              <div>
                <h2>Milestones</h2>
                <p>
                  Click a row to edit. Drag to reorder or add a milestone
                  between rows.
                </p>
              </div>
            </div>
            <div className="milestone-table-scroll">
              <div className="milestone-head">
                <span />
                <span>Type</span>
                <span>Milestone</span>
                <span>Status</span>
                <span>Owner</span>
                <span>Schedule</span>
                <span>Dependencies</span>
                <span>Actions</span>
              </div>
              <div className="milestone-list">
                {project.milestones.map((m, index) => {
                  const editing = editingMilestoneId === m.id;
                  return (
                    <div key={m.id}>
                      <div
                        className={`milestone-row ${selectedId === m.id ? "selected" : ""} ${editing ? "editing" : "read-mode"}`}
                        draggable={!editing}
                        onDragStart={() => setDragged(m.id)}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={() => dropOn(m.id)}
                        onClick={() => {
                          setSelectedId(m.id);
                          setEditingMilestoneId(m.id);
                        }}
                      >
                        <GripVertical className="drag-handle" size={16} />
                        {editing ? (
                          <select
                            value={m.type}
                            onChange={(e) =>
                              updateMilestone(m.id, {
                                type: e.target.value as Milestone["type"],
                              })
                            }
                          >
                            <option value="major">Major</option>
                            <option value="minor">Minor</option>
                          </select>
                        ) : (
                          <span className={`milestone-type-badge ${m.type}`}>
                            {m.type}
                          </span>
                        )}
                        {editing ? (
                          <input
                            className="milestone-name"
                            value={m.name}
                            onChange={(e) =>
                              updateMilestone(m.id, { name: e.target.value })
                            }
                          />
                        ) : (
                          <div className="milestone-summary">
                            <strong>{m.name}</strong>
                            <small>{m.id}</small>
                          </div>
                        )}
                        {editing ? (
                          <select
                            value={m.status}
                            onChange={(e) =>
                              updateMilestone(m.id, {
                                status: e.target.value as Status,
                              })
                            }
                          >
                            {Object.entries(statusLabel).map(
                              ([value, label]) => (
                                <option key={value} value={value}>
                                  {label}
                                </option>
                              ),
                            )}
                          </select>
                        ) : (
                          <span className={`row-status ${m.status}`}>
                            <i />
                            {statusLabel[m.status]}
                          </span>
                        )}
                        {editing ? (
                          <input
                            list="owner-list"
                            value={m.owner}
                            onChange={(e) =>
                              updateMilestone(m.id, { owner: e.target.value })
                            }
                          />
                        ) : (
                          <span className="row-owner">{m.owner}</span>
                        )}
                        {editing ? (
                          <div className="schedule-field">
                            <label>
                              <span>Plan</span>
                              <input
                                aria-label="Planned date"
                                type="date"
                                value={m.plan}
                                onChange={(e) =>
                                  updateMilestone(m.id, {
                                    plan: e.target.value,
                                  })
                                }
                              />
                            </label>
                            <label>
                              <span>Now</span>
                              <input
                                aria-label="Current forecast date"
                                type="date"
                                value={m.current}
                                onChange={(e) =>
                                  updateMilestone(m.id, {
                                    current: e.target.value,
                                  })
                                }
                              />
                            </label>
                          </div>
                        ) : (
                          <div className="schedule-summary">
                            <span>{compactDate(m.plan)}</span>
                            <i>→</i>
                            <strong>{compactDate(m.current)}</strong>
                          </div>
                        )}
                        {editing ? (
                          <div className="dependency-field">
                            <Link2 size={13} />
                            <input
                              value={m.dep}
                              placeholder="Milestone, task or control"
                              onChange={(e) =>
                                updateMilestone(m.id, { dep: e.target.value })
                              }
                            />
                          </div>
                        ) : (
                          <div className="dependency-summary">
                            {m.dep ? (
                              <>
                                <Link2 size={12} />
                                <span>{m.dep}</span>
                              </>
                            ) : (
                              <em>None</em>
                            )}
                          </div>
                        )}
                        <div
                          className="row-actions"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <button
                                aria-label={`Actions for ${m.name}`}
                                title="Milestone actions"
                              >
                                <MoreHorizontal size={15} />
                              </button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent
                              align="end"
                              className="milestone-action-menu"
                            >
                              <DropdownMenuItem
                                onSelect={() => {
                                  setSelectedId(m.id);
                                  setEditingMilestoneId(editing ? null : m.id);
                                }}
                              >
                                {editing ? <Check /> : <Pencil />}
                                {editing ? "Finish editing" : "Edit milestone"}
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                disabled={index === 0}
                                onSelect={() => moveMilestone(index, -1)}
                              >
                                <ArrowUp />
                                Move up
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                disabled={
                                  index === project.milestones.length - 1
                                }
                                onSelect={() => moveMilestone(index, 1)}
                              >
                                <ArrowDown />
                                Move down
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                variant="destructive"
                                onSelect={() => removeMilestone(index)}
                              >
                                <Trash2 />
                                Delete milestone
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </div>
                      <div className="insert-row">
                        <button onClick={() => insertMilestone(index + 1)}>
                          <Plus size={13} />
                          Add milestone here
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            <datalist id="owner-list">
              {ownerNames.map((name) => (
                <option key={name} value={name} />
              ))}
            </datalist>
            <div className="section-footer">
              <span className={milestonesDirty ? "dirty" : ""}>
                {milestonesDirty ? "Unsaved changes" : ""}
              </span>
              <div>
                <button
                  className="cancel-action"
                  disabled={!milestonesDirty}
                  onClick={cancelMilestones}
                >
                  Cancel
                </button>
                <button
                  className="primary-action"
                  disabled={!milestonesDirty}
                  onClick={saveMilestones}
                >
                  <Check size={13} />
                  Save milestones
                </button>
              </div>
            </div>
          </section>
          <section className="content-section team-section">
            <div className="section-heading">
              <div>
                <h2>Delivery teams</h2>
                <span>
                  Programme contacts used for ownership, communication and
                  holiday-aware scheduling.
                </span>
              </div>
            </div>
            <div className="party-grid">
              {(["customer", "prvis"] as const).map((party) => (
                <div className="party-panel" key={party}>
                  <header>
                    <h3>{party === "customer" ? "Customer" : "PRVIS"}</h3>
                    <button onClick={() => addPerson(party)}>
                      <Plus size={14} />
                      Add member
                    </button>
                  </header>
                  <div className="people-list">
                    {people
                      .filter((p) => p.party === party)
                      .map((person) => (
                        <PersonCard
                          key={person.id}
                          person={person}
                          onChange={(patch) => updatePerson(person.id, patch)}
                          onDelete={() =>
                            setPeople((prev) =>
                              prev.filter((p) => p.id !== person.id),
                            )
                          }
                        />
                      ))}
                  </div>
                </div>
              ))}
            </div>
            <div className="section-footer">
              <span className={teamsDirty ? "dirty" : ""}>
                {teamsDirty ? "Unsaved changes" : ""}
              </span>
              <div>
                <button
                  className="cancel-action"
                  disabled={!teamsDirty}
                  onClick={cancelTeams}
                >
                  Cancel
                </button>
                <button
                  className="primary-action"
                  disabled={!teamsDirty}
                  onClick={saveTeams}
                >
                  <Check size={13} />
                  Save teams
                </button>
              </div>
            </div>
          </section>
        </div>
      </main>
      <aside className="context-pane" aria-live="polite">
        <div
          className="context-utility-bar"
          aria-label="Reserved contextual navigation"
        />
        <div className="context-top">
          <p>SELECTED MILESTONE</p>
          <span className={`status-pill ${selected?.status}`}>
            {selected ? statusLabel[selected.status] : "None"}
          </span>
          <h2>{selected?.name || "Select a milestone"}</h2>
          <span>{project.name}</span>
        </div>
        {selected && (
          <div className="context-body">
            <section>
              <small>Classification</small>
              <dl>
                <div>
                  <dt>Type</dt>
                  <dd>
                    {selected.type === "major"
                      ? "Major milestone"
                      : "Minor milestone"}
                  </dd>
                </div>
                <div>
                  <dt>Owner</dt>
                  <dd>{selected.owner}</dd>
                </div>
                <div>
                  <dt>Party</dt>
                  <dd>
                    {selectedPerson?.party === "prvis" ? "PRVIS" : "Customer"}
                  </dd>
                </div>
                <div>
                  <dt>Role</dt>
                  <dd>{selectedPerson?.role || "Not linked"}</dd>
                </div>
              </dl>
            </section>
            <section
              className={selectedConflict ? "holiday-alert" : "holiday-clear"}
            >
              <small>Holiday check</small>
              {selectedConflict ? (
                <>
                  <strong>Owner unavailable</strong>
                  <p>
                    {selected.owner} is away {selectedConflict.label}. Move this
                    milestone or appoint a delegate.
                  </p>
                </>
              ) : (
                <>
                  <strong>No conflict found</strong>
                  <p>
                    No recorded owner holiday overlaps{" "}
                    {shortDate(selected.current)}.
                  </p>
                </>
              )}
            </section>
            <section>
              <small>Dependencies</small>
              <div className="dependency-chips">
                {selected.dep ? (
                  selected.dep
                    .split(";")
                    .map((x) => <span key={x}>{x.trim()}</span>)
                ) : (
                  <em>No dependencies linked</em>
                )}
              </div>
            </section>
            <section>
              <small>Programme effect</small>
              <p>
                {selected.type === "major"
                  ? "A date change can move the project forecast and combined programme timeline."
                  : "Contributes to project delivery without moving the programme forecast alone."}
              </p>
            </section>
          </div>
        )}
        <div className="context-footer">
          <button className="secondary-action">
            <ArrowLeft size={13} />
            Previous
          </button>
          <button className="primary-action">
            Open linked work
            <ArrowRight size={13} />
          </button>
        </div>
      </aside>
    </div>
  );
}

function PersonCard({
  person,
  onChange,
  onDelete,
}: {
  person: Person;
  onChange: (patch: Partial<Person>) => void;
  onDelete: () => void;
}) {
  if (person.editing)
    return (
      <article className="person-card editing">
        <div className="person-edit-primary">
          <input
            className="person-name-input"
            value={person.name}
            placeholder="Full name"
            onChange={(e) => onChange({ name: e.target.value })}
          />
          <input
            value={person.role}
            placeholder="Role"
            onChange={(e) => onChange({ role: e.target.value })}
          />
        </div>
        <div className="person-edit-grid">
          <label>
            Email
            <input
              type="email"
              value={person.email}
              onChange={(e) => onChange({ email: e.target.value })}
            />
          </label>
          <label>
            Phone
            <input
              value={person.phone}
              onChange={(e) => onChange({ phone: e.target.value })}
            />
          </label>
          <label>
            Slack
            <input
              value={person.slack}
              onChange={(e) => onChange({ slack: e.target.value })}
            />
          </label>
          <label>
            Microsoft Teams
            <input
              value={person.teams}
              onChange={(e) => onChange({ teams: e.target.value })}
            />
          </label>
          <label className="holiday-input">
            Upcoming holidays
            <input
              value={person.holidays}
              placeholder="Date or range; separate multiple entries with ;"
              onChange={(e) => onChange({ holidays: e.target.value })}
            />
          </label>
        </div>
        <footer>
          <button className="delete-person" onClick={onDelete}>
            <Trash2 size={13} />
            Delete
          </button>
          <button
            className="primary-action"
            onClick={() => onChange({ editing: false })}
          >
            <Check size={13} />
            Done
          </button>
        </footer>
      </article>
    );
  return (
    <article className="person-card">
      <div className="person-summary">
        <span>
          {person.name
            .split(" ")
            .map((n) => n[0])
            .join("")
            .slice(0, 2)}
        </span>
        <div>
          <h4>{person.name}</h4>
          <p>{person.role}</p>
        </div>
        <button onClick={() => onChange({ editing: true })}>Edit</button>
      </div>
      <div className="person-contact">
        <span>
          <small>Email</small>
          <strong>{person.email || "Not provided"}</strong>
        </span>
        <span>
          <small>Phone</small>
          <strong>{person.phone || "Not provided"}</strong>
        </span>
        <span>
          <small>Slack</small>
          <strong>{person.slack || "Not connected"}</strong>
        </span>
        <span>
          <small>Teams</small>
          <strong>{person.teams || "Not connected"}</strong>
        </span>
      </div>
      <div className="holiday-row">
        <CalendarDays size={14} />
        <span>
          <small>Upcoming holidays</small>
          <strong>{person.holidays || "None recorded"}</strong>
        </span>
      </div>
    </article>
  );
}
