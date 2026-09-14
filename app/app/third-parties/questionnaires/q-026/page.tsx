"use client";

import "../../../check.html/shared.css";
import "../../third-parties.css";
import { ChangeEvent, useMemo, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Clock3,
  FileCheck2,
  FileUp,
  LockKeyhole,
  MessageSquare,
  Paperclip,
  Plus,
  Save,
  ShieldCheck,
  TriangleAlert,
} from "lucide-react";
import { ThirdPartySidebar } from "@/components/third-party-shell";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

type Section = {
  name: string;
  answered: number;
  total: number;
  state: "complete" | "active" | "pending";
};
type Question = {
  id: string;
  text: string;
  guidance: string;
  response: string;
  evidence: string;
};

const sections: Section[] = [
  {
    name: "Organisation and governance",
    answered: 8,
    total: 8,
    state: "complete",
  },
  { name: "Identity and access", answered: 9, total: 10, state: "active" },
  { name: "Data protection", answered: 6, total: 8, state: "active" },
  { name: "Operations and resilience", answered: 5, total: 9, state: "active" },
  { name: "Supplier management", answered: 3, total: 7, state: "pending" },
];

const initialQuestions: Question[] = [
  {
    id: "IAM-04",
    text: "Is multi-factor authentication enforced for privileged and remote access?",
    guidance:
      "Describe the enforced authentication method, the populations covered and any approved exceptions.",
    response:
      "Yes. Multi-factor authentication is enforced through Microsoft Entra ID for all privileged and remote-access accounts. Two break-glass accounts are monitored and reviewed after every use.",
    evidence: "MFA configuration report.pdf",
  },
  {
    id: "IAM-05",
    text: "How often is privileged access reviewed?",
    guidance:
      "State the review frequency, accountable owner, population source and how removal is verified.",
    response:
      "Privileged access is reviewed quarterly by the Head of Security against the Entra ID privileged-role inventory. Removals are verified in the following review record.",
    evidence: "Q2 privileged access review.xlsx",
  },
  {
    id: "IAM-06",
    text: "How are emergency administrator accounts controlled?",
    guidance:
      "Describe storage, access approval, monitoring, periodic testing and post-use review.",
    response: "",
    evidence: "",
  },
];

export default function QuestionnairePage() {
  const [activeSection, setActiveSection] = useState("Identity and access");
  const [questions, setQuestions] = useState<Question[]>(initialQuestions);
  const [saved, setSaved] = useState(true);
  const [extension, setExtension] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [evidenceId, setEvidenceId] = useState<string | null>(null);
  const [draftResponse, setDraftResponse] = useState("");
  const [draftEvidence, setDraftEvidence] = useState("");
  const editingQuestion = useMemo(
    () => questions.find((question) => question.id === editingId),
    [questions, editingId],
  );
  const evidenceQuestion = useMemo(
    () => questions.find((question) => question.id === evidenceId),
    [questions, evidenceId],
  );

  function openResponse(question: Question) {
    setEditingId(question.id);
    setDraftResponse(question.response);
  }
  function saveResponse() {
    if (!editingId) return;
    setQuestions((items) =>
      items.map((item) =>
        item.id === editingId
          ? { ...item, response: draftResponse.trim() }
          : item,
      ),
    );
    setSaved(false);
    setEditingId(null);
  }
  function openEvidence(question: Question) {
    setEvidenceId(question.id);
    setDraftEvidence(question.evidence);
  }
  function chooseFile(event: ChangeEvent<HTMLInputElement>) {
    setDraftEvidence(event.target.files?.[0]?.name ?? "");
  }
  function saveEvidence() {
    if (!evidenceId) return;
    setQuestions((items) =>
      items.map((item) =>
        item.id === evidenceId
          ? { ...item, evidence: draftEvidence.trim() }
          : item,
      ),
    );
    setSaved(false);
    setEvidenceId(null);
  }

  return (
    <TooltipProvider delayDuration={250}>
      <div className="prvis-app tp-app questionnaire-app">
        <ThirdPartySidebar portal />
        <main className="programme-main questionnaire-main">
          <header className="workspace-topbar" />
          <div className="programme-content questionnaire-content">
            <section className="questionnaire-heading">
              <div>
                <div className="record-breadcrumb">
                  <a href="/third-parties/portal">Customer requests</a>
                  <span>/</span>
                  <span>Acme Cloud</span>
                  <span>/</span>
                  <strong>Q-026</strong>
                </div>
                <p>QUESTIONNAIRE RESPONSE</p>
                <h1>Acme Cloud security questionnaire</h1>
                <span>CloudDesk customer support platform</span>
              </div>
              <div>
                <span className="status-pill waiting-on-vendor">
                  Response in progress
                </span>
                <small>Deadline · 12 Sep 2026</small>
              </div>
            </section>
            <section className="questionnaire-progress">
              <div>
                <span>31 of 42 answered</span>
                <strong>74%</strong>
              </div>
              <div>
                <i style={{ width: "74%" }} />
              </div>
              <p>
                <LockKeyhole size={11} />
                Responses are attributed to nora.ellis@clouddesk.com
              </p>
            </section>
            <div className="questionnaire-workspace">
              <aside className="question-sections">
                <header>
                  <strong>Sections</strong>
                  <span>31 / 42</span>
                </header>
                {sections.map((section) => (
                  <button
                    className={activeSection === section.name ? "active" : ""}
                    onClick={() => setActiveSection(section.name)}
                    key={section.name}
                  >
                    <span>
                      {section.state === "complete" ? (
                        <CheckCircle2 size={13} />
                      ) : (
                        <span
                          className={`section-count ${section.state === "pending" ? "muted" : ""}`}
                        >
                          {section.total - section.answered || section.total}
                        </span>
                      )}
                    </span>
                    <p>
                      <strong>{section.name}</strong>
                      <small>
                        {section.answered} of {section.total} answered
                      </small>
                    </p>
                  </button>
                ))}
                <footer>
                  <button onClick={() => setExtension(true)}>
                    <Clock3 size={12} />
                    Request extension
                  </button>
                </footer>
              </aside>
              <section className="question-register">
                <header>
                  <div>
                    <h2>{activeSection}</h2>
                    <p>
                      Open a response to edit it, or attach evidence from the
                      relevant row.
                    </p>
                  </div>
                  <span>9 / 10</span>
                </header>
                {activeSection === "Identity and access" ? (
                  <>
                    <div className="question-register-head">
                      <span>Question</span>
                      <span>Response</span>
                      <span>Evidence</span>
                      <span>Status</span>
                    </div>
                    <div className="question-register-body">
                      {questions.map((question) => {
                        const complete = Boolean(
                          question.response && question.evidence,
                        );
                        return (
                          <div className="question-row" key={question.id}>
                            <div className="question-cell">
                              <small>{question.id}</small>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <span tabIndex={0}>{question.text}</span>
                                </TooltipTrigger>
                                <TooltipContent
                                  side="top"
                                  className="question-balloon"
                                >
                                  {question.text}
                                </TooltipContent>
                              </Tooltip>
                            </div>
                            <div className="response-cell">
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <button
                                    className={
                                      question.response
                                        ? "response-preview"
                                        : "response-preview empty"
                                    }
                                    onClick={() => openResponse(question)}
                                    aria-label={`${question.response ? "Edit" : "Add"} response for ${question.id}`}
                                  >
                                    <span>
                                      {question.response || "No response"}
                                    </span>
                                    <Plus size={12} />
                                  </button>
                                </TooltipTrigger>
                                <TooltipContent
                                  side="top"
                                  className="response-balloon"
                                >
                                  {question.response ||
                                    "Add a response to this question."}
                                </TooltipContent>
                              </Tooltip>
                            </div>
                            <div className="evidence-cell">
                              <button
                                className={
                                  question.evidence
                                    ? "evidence-preview"
                                    : "evidence-preview empty"
                                }
                                onClick={() => openEvidence(question)}
                                aria-label={`${question.evidence ? "Change" : "Add"} evidence for ${question.id}`}
                              >
                                {question.evidence ? (
                                  <FileCheck2 size={13} />
                                ) : (
                                  <Paperclip size={13} />
                                )}
                                <span>
                                  {question.evidence || "No evidence"}
                                </span>
                                <Plus size={12} />
                              </button>
                            </div>
                            <div className="question-status">
                              <span
                                className={complete ? "complete" : "required"}
                              >
                                <i />
                                {complete ? "Complete" : "Required"}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </>
                ) : (
                  <div className="section-empty">
                    <ShieldCheck size={18} />
                    <strong>{activeSection}</strong>
                    <p>
                      Select Identity and access to view the detailed response
                      register in this prototype.
                    </p>
                  </div>
                )}
              </section>
            </div>
            <footer className="questionnaire-actions">
              <span className={saved ? "" : "dirty"}>
                {saved ? "All changes saved" : "Unsaved response changes"}
              </span>
              <div>
                <button
                  disabled={saved}
                  onClick={() => {
                    setQuestions(initialQuestions);
                    setSaved(true);
                  }}
                >
                  Cancel
                </button>
                <button disabled={saved} onClick={() => setSaved(true)}>
                  <Save size={12} />
                  Save responses
                </button>
                <button className="submit-response" disabled>
                  Submit for vendor approval <ArrowRight size={12} />
                </button>
              </div>
            </footer>
          </div>
        </main>
        <aside className="context-pane tp-context questionnaire-context">
          <div className="context-utility-bar" />
          <div className="context-top">
            <p>RESPONSE GOVERNANCE</p>
            <span className="status-pill waiting-on-vendor">11 remaining</span>
            <h2>Before submission</h2>
            <span>Q-026 · Acme Cloud</span>
          </div>
          <div className="context-body">
            <section>
              <small>Assigned people</small>
              <div className="assigned-people compact">
                <div>
                  <span>NE</span>
                  <p>
                    <strong>Nora Ellis</strong>
                    <small>Responder · signed in</small>
                  </p>
                </div>
                <div>
                  <span>OP</span>
                  <p>
                    <strong>Owen Price</strong>
                    <small>Responder · registered</small>
                  </p>
                </div>
                <div>
                  <span>RG</span>
                  <p>
                    <strong>Rita Gomez</strong>
                    <small>Approver · registered</small>
                  </p>
                </div>
              </div>
            </section>
            <section>
              <small>Submission rule</small>
              <p>
                Responders may save draft answers. Only the assigned approver
                can submit the completed response to Acme Cloud.
              </p>
            </section>
            <section>
              <small>Evidence sharing</small>
              <p>
                Evidence attached here is shared only with Acme Cloud for Q-026
                unless CloudDesk separately approves reuse.
              </p>
            </section>
            <section>
              <small>Required record</small>
              <div className="required-fields">
                <div>
                  <span className="available">
                    <CheckCircle2 size={12} />
                  </span>
                  <p>
                    <strong>Roles assigned</strong>
                    <small>Two responders · one approver</small>
                  </p>
                </div>
                <div>
                  <span className="missing">
                    <TriangleAlert size={12} />
                  </span>
                  <p>
                    <strong>Questionnaire</strong>
                    <small>11 answers remaining</small>
                  </p>
                </div>
                <div>
                  <span className="missing">
                    <TriangleAlert size={12} />
                  </span>
                  <p>
                    <strong>Evidence</strong>
                    <small>3 items required</small>
                  </p>
                </div>
                <div>
                  <span className="missing">
                    <TriangleAlert size={12} />
                  </span>
                  <p>
                    <strong>Approval</strong>
                    <small>Available when response is complete</small>
                  </p>
                </div>
              </div>
            </section>
            {extension && (
              <section className="extension-request">
                <small>Extension request</small>
                <label>
                  Proposed deadline
                  <input type="date" defaultValue="2026-09-19" />
                </label>
                <label>
                  Reason
                  <textarea placeholder="Explain why more time is needed." />
                </label>
                <button onClick={() => setExtension(false)}>
                  Send request
                </button>
              </section>
            )}
          </div>
          <div className="context-footer">
            <button className="secondary-action">
              <MessageSquare size={12} />
              Ask PRVIS
            </button>
            <a
              className="primary-action"
              href="/third-parties/assessments/tpa-026"
            >
              Assessment summary <ArrowRight size={11} />
            </a>
          </div>
        </aside>

        <Dialog
          open={Boolean(editingQuestion)}
          onOpenChange={(open) => {
            if (!open) setEditingId(null);
          }}
        >
          <DialogContent className="question-dialog">
            <DialogHeader>
              <DialogTitle>{editingQuestion?.id} · Response</DialogTitle>
              <DialogDescription>{editingQuestion?.text}</DialogDescription>
            </DialogHeader>
            <div className="dialog-guidance">
              <strong>Response guidance</strong>
              <p>{editingQuestion?.guidance}</p>
            </div>
            <label>
              Response
              <textarea
                autoFocus
                value={draftResponse}
                onChange={(event) => setDraftResponse(event.target.value)}
                placeholder="Provide a clear, factual response. Do not refer only to a policy."
              />
            </label>
            <DialogFooter>
              <DialogClose asChild>
                <button className="dialog-secondary">Cancel</button>
              </DialogClose>
              <button className="dialog-primary" onClick={saveResponse}>
                Save response
              </button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        <Dialog
          open={Boolean(evidenceQuestion)}
          onOpenChange={(open) => {
            if (!open) setEvidenceId(null);
          }}
        >
          <DialogContent className="question-dialog evidence-dialog">
            <DialogHeader>
              <DialogTitle>
                {evidenceQuestion?.id} · Supporting evidence
              </DialogTitle>
              <DialogDescription>{evidenceQuestion?.text}</DialogDescription>
            </DialogHeader>
            <label className="file-drop">
              <FileUp size={18} />
              <strong>Choose a file</strong>
              <span>
                Attach current evidence that directly supports this response.
              </span>
              <input type="file" onChange={chooseFile} />
            </label>
            {draftEvidence && (
              <div className="selected-file">
                <FileCheck2 size={13} />
                <span>{draftEvidence}</span>
              </div>
            )}
            <DialogFooter>
              <DialogClose asChild>
                <button className="dialog-secondary">Cancel</button>
              </DialogClose>
              <button
                className="dialog-primary"
                disabled={!draftEvidence}
                onClick={saveEvidence}
              >
                Attach evidence
              </button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </TooltipProvider>
  );
}
