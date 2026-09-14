"use client";

import "../risk.html/styles.css";
import "../check.html/shared.css";
import "./styles.css";
import { useMemo, useState } from "react";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronDown,
  CircleHelp,
  GripVertical,
  Link2,
  Plus,
  Save,
  Settings,
  ShieldCheck,
  Trash2,
  TriangleAlert,
} from "lucide-react";

type Band = {
  id: number;
  name: string;
  from: number;
  to: number;
  color: string;
  decision: string;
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
const initialBands: Band[] = [
  {
    id: 1,
    name: "Low",
    from: 1,
    to: 4,
    color: "#53d7b4",
    decision: "Accept within delegated authority",
  },
  {
    id: 2,
    name: "Moderate",
    from: 5,
    to: 9,
    color: "#e8bd59",
    decision: "Monitor or treat",
  },
  {
    id: 3,
    name: "High",
    from: 10,
    to: 16,
    color: "#f18b55",
    decision: "Treatment required",
  },
  {
    id: 4,
    name: "Severe",
    from: 17,
    to: 25,
    color: "#f06f82",
    decision: "Executive escalation required",
  },
];
const basisTemplates = {
  "NIST SP 800-30": {
    summary:
      "Risk-assessment guidance for organisational and system-level assessments.",
    reference: "NIST SP 800-30 Rev. 1",
    source: "https://csrc.nist.gov/pubs/sp/800/30/r1/final",
    populate: [
      "Prepare, conduct, communicate and maintain assessment stages",
      "Threat source, threat event, vulnerability, likelihood and impact fields",
      "Assessment assumptions, uncertainty and evidence prompts",
      "Risk response and monitoring hand-off",
    ],
    decide: [
      "Likelihood and impact scales",
      "Score formula and rating bands",
      "Risk appetite and approval thresholds",
      "Assessment and review frequency",
    ],
  },
  "ISO/IEC 27005:2022": {
    summary:
      "Information-security risk-management guidance supporting an ISO/IEC 27001 ISMS.",
    reference: "ISO/IEC 27005:2022",
    source: "https://www.iso.org/standard/80585.html",
    populate: [
      "Context, assessment, treatment, communication and monitoring stages",
      "Risk identification, analysis and evaluation fields",
      "Treatment-option and residual-risk workflow",
      "Links to ISO 27001 scope, controls and Statement of Applicability",
    ],
    decide: [
      "Risk criteria and acceptance criteria",
      "Likelihood and consequence scales",
      "Calculation or evaluation method",
      "Risk owners, review cadence and authorities",
    ],
  },
  "BSI Standard 200-3": {
    summary:
      "Risk analysis procedure for organisations implementing IT-Grundschutz.",
    reference: "BSI Standard 200-3",
    source:
      "https://www.bsi.bund.de/SharedDocs/Downloads/EN/BSI/Grundschutz/International/bsi-standard-2003_en_pdf.html",
    populate: [
      "IT-Grundschutz risk-analysis workflow",
      "Target object, threat and existing-safeguard fields",
      "Additional safeguard and residual-risk decisions",
      "Links to IT-Grundschutz modules and implementation status",
    ],
    decide: [
      "Protection needs and risk-category definitions",
      "Organisation-specific acceptance rules",
      "Responsible risk owners and approvers",
      "Review triggers and documentation depth",
    ],
  },
  "Custom organisation methodology": {
    summary: "A guided blank methodology controlled entirely by Acme.",
    reference: "Organisation-defined",
    source: "#",
    populate: [
      "Editable risk lifecycle and required-field structure",
      "Versioning, approval and assignment workflow",
      "Starter likelihood, impact and treatment fields",
      "Validation for missing scales, bands and authorities",
    ],
    decide: [
      "Every scale, label and formula",
      "Risk lifecycle and mandatory fields",
      "Appetite, escalation and acceptance rules",
      "Governance, scope and review frequency",
    ],
  },
};

export default function RiskMethodologiesPage() {
  const [display, setDisplay] = useState("both");
  const [basis, setBasis] = useState("NIST SP 800-30");
  const [appliedBasis, setAppliedBasis] = useState("NIST SP 800-30");
  const [likelihoodScale, setLikelihoodScale] = useState(5);
  const [impactScale, setImpactScale] = useState(5);
  const [formula, setFormula] = useState("Likelihood × highest impact");
  const [bands, setBands] = useState(initialBands);
  const [savedBands, setSavedBands] = useState(initialBands);
  const [selectedBand, setSelectedBand] = useState(3);
  const maximum = useMemo(
    () =>
      formula.includes("×")
        ? likelihoodScale * impactScale
        : likelihoodScale + impactScale,
    [likelihoodScale, impactScale, formula],
  );
  const selected = bands.find((b) => b.id === selectedBand) ?? bands[0];
  const bandDirty = JSON.stringify(bands) !== JSON.stringify(savedBands);
  const basisGuide = basisTemplates[basis as keyof typeof basisTemplates];
  const updateBand = (id: number, patch: Partial<Band>) =>
    setBands((rows) =>
      rows.map((row) => (row.id === id ? { ...row, ...patch } : row)),
    );
  return (
    <div className="prvis-app method-app">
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
          {nav.map((label) => (
            <a
              href={
                label === "My work"
                  ? "./my-work.html"
                  : label === "Programmes"
                    ? "./programme.html"
                    : label === "Controls & checks"
                      ? "./controls.html"
                      : label === "Risk management"
                        ? "/risk-management"
                        : "#"
              }
              className={label === "Risk management" ? "active" : ""}
              key={label}
            >
              <span>{label}</span>
              {label === "Standards" && <em>3</em>}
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
        <div className="programme-content method-content">
          <a className="page-back" href="/risk-management/setup">
            <ArrowLeft size={13} />
            Risk management setup
          </a>
          <section className="method-title">
            <div>
              <p>RISK METHODOLOGY · RM-001</p>
              <h1>Acme Information Security Risk Methodology</h1>
              <span>
                Version 3 · active since 1 July 2026 · owner Maria Chen
              </span>
            </div>
            <span className="status-pill active-method">
              <Check size={11} />
              Active
            </span>
          </section>

          <section className="config-section basis-section">
            <header>
              <div>
                <h2>Methodology basis</h2>
                <p>
                  Selecting a basis loads its workflow, fields and setup
                  guidance into the draft.
                </p>
              </div>
            </header>
            <div className="basis-picker">
              <label>
                Methodology template
                <select
                  value={basis}
                  onChange={(e) => setBasis(e.target.value)}
                >
                  <option>NIST SP 800-30</option>
                  <option>ISO/IEC 27005:2022</option>
                  <option>BSI Standard 200-3</option>
                  <option>Custom organisation methodology</option>
                </select>
              </label>
              <div>
                <small>SELECTED TEMPLATE</small>
                <strong>{basisGuide.reference}</strong>
                <span>{basisGuide.summary}</span>
                {basisGuide.source !== "#" && (
                  <a href={basisGuide.source}>View source guidance</a>
                )}
              </div>
              <dl>
                <div>
                  <dt>Score display</dt>
                  <dd>{display === "both" ? "Rating and numeric" : display}</dd>
                </div>
                <div>
                  <dt>Scale</dt>
                  <dd>
                    {likelihoodScale} × {impactScale} · maximum {maximum}
                  </dd>
                </div>
                <div>
                  <dt>Assigned scope</dt>
                  <dd>3 programmes · 86 risks</dd>
                </div>
              </dl>
            </div>
            <div className="template-guidance">
              <article>
                <header>
                  <CheckCircle2 size={13} />
                  <strong>PRVIS will populate</strong>
                </header>
                <ul>
                  {basisGuide.populate.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </article>
              <article>
                <header>
                  <CircleHelp size={13} />
                  <strong>Your organisation must decide</strong>
                </header>
                <ul>
                  {basisGuide.decide.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </article>
            </div>
            <div className="version-warning">
              <TriangleAlert size={12} />
              <span>
                Applying a different template creates version 4 as a draft.
                Version 3 remains active until the draft is reviewed, approved
                and assigned. Existing assessments are not silently rescored.
              </span>
            </div>
            <footer className="section-actions">
              <span>
                {appliedBasis === basis
                  ? `${basis} template loaded`
                  : `Previewing ${basis}; template not yet applied`}
              </span>
              <div>
                <button onClick={() => setBasis(appliedBasis)}>Cancel</button>
                <button
                  className="primary-action"
                  onClick={() => setAppliedBasis(basis)}
                >
                  <Save size={12} />
                  Apply template to draft
                </button>
              </div>
            </footer>
          </section>

          <section className="config-section">
            <header>
              <div>
                <h2>Score structure</h2>
                <p>
                  Define how assessors record risk and how PRVIS calculates the
                  result.
                </p>
              </div>
            </header>
            <div className="structure-grid">
              <label>
                Display format
                <select
                  value={display}
                  onChange={(e) => setDisplay(e.target.value)}
                >
                  <option value="rating">Rating only</option>
                  <option value="numeric">Numeric score only</option>
                  <option value="both">Rating and numeric score</option>
                </select>
              </label>
              <label>
                Likelihood scale
                <select
                  value={likelihoodScale}
                  onChange={(e) => setLikelihoodScale(Number(e.target.value))}
                >
                  <option value="3">3 points</option>
                  <option value="5">5 points</option>
                  <option value="10">10 points</option>
                  <option value="100">100 points</option>
                </select>
              </label>
              <label>
                Impact scale
                <select
                  value={impactScale}
                  onChange={(e) => setImpactScale(Number(e.target.value))}
                >
                  <option value="3">3 points</option>
                  <option value="5">5 points</option>
                  <option value="10">10 points</option>
                  <option value="100">100 points</option>
                </select>
              </label>
              <label>
                Calculation formula
                <select
                  value={formula}
                  onChange={(e) => setFormula(e.target.value)}
                >
                  <option>Likelihood × highest impact</option>
                  <option>Likelihood × weighted impact</option>
                  <option>Likelihood + impact</option>
                  <option>Custom formula</option>
                </select>
              </label>
            </div>
            <div className="formula-preview">
              <span>Result</span>
              <strong>{formula}</strong>
              <em>Current range: 1–{maximum}</em>
            </div>
            <footer className="section-actions">
              <span>Changes apply only after approval.</span>
              <div>
                <button>Cancel</button>
                <button className="primary-action">
                  <Save size={12} />
                  Save score structure
                </button>
              </div>
            </footer>
          </section>

          <section className="config-section">
            <header>
              <div>
                <h2>Rating bands</h2>
                <p>
                  Use three, five or any number of organisation-defined ratings.
                </p>
              </div>
              <button
                onClick={() => {
                  const id = Math.max(...bands.map((b) => b.id)) + 1;
                  setBands([
                    ...bands,
                    {
                      id,
                      name: "New band",
                      from: maximum,
                      to: maximum,
                      color: "#7d8b97",
                      decision: "Decision rule required",
                    },
                  ]);
                  setSelectedBand(id);
                }}
              >
                <Plus size={12} />
                Add rating band
              </button>
            </header>
            <div className="band-table">
              <header>
                <span></span>
                <span>Colour</span>
                <span>Rating</span>
                <span>From</span>
                <span>To</span>
                <span>Required response</span>
                <span></span>
              </header>
              {bands.map((row) => (
                <button
                  className={selectedBand === row.id ? "selected" : ""}
                  onClick={() => setSelectedBand(row.id)}
                  key={row.id}
                >
                  <GripVertical size={13} />
                  <input
                    aria-label={`${row.name} colour`}
                    type="color"
                    value={row.color}
                    onClick={(e) => e.stopPropagation()}
                    onChange={(e) =>
                      updateBand(row.id, { color: e.target.value })
                    }
                  />
                  <input
                    value={row.name}
                    onClick={(e) => e.stopPropagation()}
                    onChange={(e) =>
                      updateBand(row.id, { name: e.target.value })
                    }
                  />
                  <input
                    type="number"
                    value={row.from}
                    onClick={(e) => e.stopPropagation()}
                    onChange={(e) =>
                      updateBand(row.id, { from: Number(e.target.value) })
                    }
                  />
                  <input
                    type="number"
                    value={row.to}
                    onClick={(e) => e.stopPropagation()}
                    onChange={(e) =>
                      updateBand(row.id, { to: Number(e.target.value) })
                    }
                  />
                  <input
                    value={row.decision}
                    onClick={(e) => e.stopPropagation()}
                    onChange={(e) =>
                      updateBand(row.id, { decision: e.target.value })
                    }
                  />
                  <span
                    className="band-delete"
                    role="button"
                    aria-label={`Delete ${row.name}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      setBands((rows) => rows.filter((b) => b.id !== row.id));
                    }}
                  >
                    <Trash2 size={12} />
                  </span>
                </button>
              ))}
            </div>
            <footer className="section-actions">
              <span className={bandDirty ? "changed" : ""}>
                {bandDirty
                  ? "Unsaved rating-band changes"
                  : "Rating bands saved"}
              </span>
              <div>
                <button
                  disabled={!bandDirty}
                  onClick={() => setBands(savedBands)}
                >
                  Cancel
                </button>
                <button
                  className="primary-action"
                  disabled={!bandDirty}
                  onClick={() => setSavedBands(bands)}
                >
                  <Save size={12} />
                  Save rating bands
                </button>
              </div>
            </footer>
          </section>

          <section className="config-section">
            <header>
              <div>
                <h2>Impact dimensions</h2>
                <p>
                  Assess each relevant consequence; the approved formula
                  determines which values affect the score.
                </p>
              </div>
              <button>
                <Plus size={12} />
                Add dimension
              </button>
            </header>
            <div className="dimension-table">
              <header>
                <span>Dimension</span>
                <span>Measures</span>
                <span>Weight</span>
                <span>Required</span>
              </header>
              <div>
                <strong>Service availability</strong>
                <span>Disruption to customer or internal services</span>
                <em>25%</em>
                <b>
                  <CheckCircle2 size={11} />
                  Yes
                </b>
              </div>
              <div>
                <strong>Information exposure</strong>
                <span>Loss of confidentiality or privacy</span>
                <em>35%</em>
                <b>
                  <CheckCircle2 size={11} />
                  Yes
                </b>
              </div>
              <div>
                <strong>Regulatory or contractual</strong>
                <span>Legal, regulatory and customer obligations</span>
                <em>25%</em>
                <b>
                  <CheckCircle2 size={11} />
                  Yes
                </b>
              </div>
              <div>
                <strong>Health and safety</strong>
                <span>Effect on people or physical operations</span>
                <em>15%</em>
                <b>When relevant</b>
              </div>
            </div>
            <footer className="section-actions">
              <span>Weights are used only by weighted formulas.</span>
              <div>
                <button>Cancel</button>
                <button className="primary-action">
                  <Save size={12} />
                  Save dimensions
                </button>
              </div>
            </footer>
          </section>

          <section className="config-section governance-section">
            <header>
              <div>
                <h2>Governance and assignment</h2>
                <p>
                  Control who approves the methodology and where it is used.
                </p>
              </div>
            </header>
            <div className="governance-grid">
              <label>
                Methodology owner
                <input value="Maria Chen" readOnly />
              </label>
              <label>
                Approval authority
                <input value="Risk Committee" readOnly />
              </label>
              <label>
                Review frequency
                <select defaultValue="Annual">
                  <option>Quarterly</option>
                  <option>Annual</option>
                  <option>Every two years</option>
                </select>
              </label>
              <label>
                Assigned scope
                <select defaultValue="Enterprise and production">
                  <option>Enterprise and production</option>
                  <option>Enterprise</option>
                  <option>Production only</option>
                  <option>Selected programmes</option>
                </select>
              </label>
            </div>
            <footer className="section-actions">
              <span>Material changes create a new draft version.</span>
              <div>
                <button>Cancel</button>
                <button className="primary-action">
                  <Save size={12} />
                  Save governance
                </button>
              </div>
            </footer>
          </section>
        </div>
      </main>
      <aside className="context-pane method-context">
        <div className="context-utility-bar" />
        <div className="context-top">
          <p>SELECTED RATING BAND</p>
          <span
            className="band-swatch"
            style={{ background: selected.color }}
          />
          <h2>{selected.name}</h2>
          <span>
            Score {selected.from}–{selected.to} ·{" "}
            {display === "both" ? "rating and numeric display" : display}
          </span>
        </div>
        <div className="context-body">
          <section>
            <small>Required response</small>
            <p>{selected.decision}</p>
          </section>
          <section>
            <small>Risk appetite</small>
            <p>{selected.to <= 9 ? "Within appetite" : "Above appetite"}</p>
          </section>
          <section>
            <small>Approval rule</small>
            <p>
              {selected.to <= 9
                ? "Risk owner may approve"
                : "Risk Committee approval required"}
            </p>
          </section>
          <section>
            <small>Methodology assignments</small>
            <div className="assignment-list">
              <span>
                <CheckCircle2 size={12} />
                ISO 27001 programme
              </span>
              <span>
                <CheckCircle2 size={12} />
                GDPR programme
              </span>
              <span>
                <CheckCircle2 size={12} />
                Enterprise risk register
              </span>
            </div>
          </section>
          <section>
            <small>Configuration checks</small>
            <div className="required-fields">
              <div>
                <span className="available">
                  <CheckCircle2 size={12} />
                </span>
                <p>
                  <strong>Range is defined</strong>
                  <small>
                    {selected.from}–{selected.to}
                  </small>
                </p>
              </div>
              <div>
                <span className="available">
                  <CheckCircle2 size={12} />
                </span>
                <p>
                  <strong>Response is defined</strong>
                  <small>{selected.decision}</small>
                </p>
              </div>
              <div>
                <span className="missing">
                  <TriangleAlert size={12} />
                </span>
                <p>
                  <strong>Escalation deadline</strong>
                  <small>Not configured</small>
                </p>
              </div>
            </div>
          </section>
          <section>
            <small>Version history</small>
            <div className="version-list">
              <a href="/risk-management/methodologies/rm-001/history">
                <Link2 size={11} />
                Version 3 · active
              </a>
              <span>Version 2 · retired 30 Jun 2026</span>
              <span>Version 1 · retired 31 Dec 2025</span>
            </div>
          </section>
        </div>
        <div className="context-footer">
          <a
            className="secondary-action"
            href="/risk-management/methodologies/rm-001/history"
          >
            View history
          </a>
          <a
            className="primary-action"
            href="/risk-management/methodologies/new"
          >
            Create new version
          </a>
        </div>
      </aside>
    </div>
  );
}
