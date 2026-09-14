"use client";

import "../../../../check.html/shared.css";
import "../../../third-parties.css";
import "../styles.css";
import { useMemo, useState } from "react";
import {
  ArrowRight,
  Check,
  ChevronDown,
  CircleHelp,
  Info,
  LockKeyhole,
  Mail,
  Plus,
  Settings,
  ShieldCheck,
  TriangleAlert,
  Users,
} from "lucide-react";

type Authority = "customer" | "vendor";
type ServerErrors = {
  form?: string;
  contacts?: string;
  responders?: string;
  approvers?: string;
  exception?: string;
};
type Contact = {
  id: number;
  name: string;
  email: string;
  function: string;
  privateReason: string;
};
const seedContacts: Contact[] = [
  {
    id: 1,
    name: "Nora Ellis",
    email: "nora.ellis@clouddesk.com",
    function: "Security",
    privateReason: "",
  },
  {
    id: 2,
    name: "Owen Price",
    email: "owen.price@clouddesk.com",
    function: "Product",
    privateReason: "",
  },
  {
    id: 3,
    name: "Rita Gomez",
    email: "rita.gomez@clouddesk.com",
    function: "Commercial",
    privateReason: "",
  },
];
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

export default function NewAssessmentPage() {
  const [contacts, setContacts] = useState(seedContacts);
  const [authority, setAuthority] = useState<Authority>("customer");
  const [responders, setResponders] = useState<string[]>([contacts[0].email]);
  const [approvers, setApprovers] = useState<string[]>([contacts[1].email]);
  const [reason, setReason] = useState("");
  const [errors, setErrors] = useState<ServerErrors>({});
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const overlap = useMemo(
    () => responders.filter((email) => approvers.includes(email)),
    [responders, approvers],
  );
  const toggle = (
    email: string,
    list: string[],
    setList: (value: string[]) => void,
  ) => {
    setSaved(false);
    setList(
      list.includes(email)
        ? list.filter((value) => value !== email)
        : [...list, email],
    );
  };
  const chooseAuthority = (value: Authority) => {
    setAuthority(value);
    setSaved(false);
    setErrors({});
    if (value === "vendor") {
      setResponders([]);
      setApprovers([]);
      setReason("");
    }
  };
  const updateContact = (id: number, change: Partial<Contact>) => {
    const prior = contacts.find((contact) => contact.id === id);
    if (prior && change.email !== undefined && change.email !== prior.email) {
      setResponders((current) =>
        current
          .map((value) => (value === prior.email ? change.email! : value))
          .filter(Boolean),
      );
      setApprovers((current) =>
        current
          .map((value) => (value === prior.email ? change.email! : value))
          .filter(Boolean),
      );
    }
    setContacts((current) =>
      current.map((contact) =>
        contact.id === id ? { ...contact, ...change } : contact,
      ),
    );
    setSaved(false);
  };
  const addContact = () => {
    const id = Math.max(0, ...contacts.map((contact) => contact.id)) + 1;
    setContacts((current) => [
      ...current,
      { id, name: "", email: "", function: "", privateReason: "" },
    ]);
    setSaved(false);
  };
  const save = async () => {
    setSaving(true);
    setErrors({});
    setSaved(false);
    const response = await fetch("/api/third-parties/assignment-policy", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        assignmentAuthority: authority,
        invitedContacts: contacts
          .filter((c) => c.email)
          .map((c) => ({
            email: c.email,
            privateEmailExceptionReason: c.privateReason,
          })),
        responderEmails: responders,
        approverEmails: approvers,
        dualRoleExceptionReason: reason,
      }),
    });
    const result = (await response.json()) as {
      ok: boolean;
      errors?: ServerErrors;
    };
    setSaving(false);
    if (!result.ok) {
      setErrors(
        result.errors ?? { form: "The assignment policy could not be saved." },
      );
      return;
    }
    setSaved(true);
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
              <h1>Contacts and questionnaire responsibilities</h1>
              <span>CloudDesk · Security assessment</span>
            </div>
            <a href="/third-parties/assessments">Save and exit</a>
          </section>
          <ol className="assignment-steps">
            <li className="complete">
              <i>
                <Check size={11} />
              </i>
              <span>Vendor and service</span>
            </li>
            <li className="active">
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
          <section className="assignment-section">
            <header>
              <div>
                <h2>Vendor contacts</h2>
                <p>
                  Add the people who may prepare or approve the response. Each
                  person receives an individual invitation.
                </p>
              </div>
              <button className="add-contact" onClick={addContact}>
                <Plus size={12} />
                Add member
              </button>
            </header>
            <div className="contact-policy">
              <span className="policy-badge">
                <LockKeyhole size={12} />
                Corporate email required
              </span>
              <p>
                Use each person’s own work address. A private address requires a
                customer-approved exception and reason.
              </p>
            </div>
            <div className="contact-editor">
              <header>
                <span>Name</span>
                <span>Corporate email</span>
                <span>Business function</span>
                <span>Invitation</span>
              </header>
              {contacts.map((contact) => {
                const domain = contact.email.split("@")[1]?.toLowerCase();
                const personal = [
                  "gmail.com",
                  "googlemail.com",
                  "outlook.com",
                  "hotmail.com",
                  "live.com",
                  "yahoo.com",
                  "icloud.com",
                  "proton.me",
                  "protonmail.com",
                ].includes(domain);
                return (
                  <div
                    className={personal ? "personal-email" : ""}
                    key={contact.id}
                  >
                    <label>
                      <span>Name</span>
                      <input
                        value={contact.name}
                        onChange={(event) =>
                          updateContact(contact.id, {
                            name: event.target.value,
                          })
                        }
                        placeholder="Full name"
                      />
                      <small>Person receiving the invitation.</small>
                    </label>
                    <label>
                      <span>Corporate email</span>
                      <input
                        type="email"
                        value={contact.email}
                        onChange={(event) =>
                          updateContact(contact.id, {
                            email: event.target.value,
                          })
                        }
                        placeholder="name@vendor.com"
                      />
                      <small>
                        This email becomes the person’s invitation-bound PRVIS
                        identity.
                      </small>
                      {personal && (
                        <textarea
                          value={contact.privateReason}
                          onChange={(event) =>
                            updateContact(contact.id, {
                              privateReason: event.target.value,
                            })
                          }
                          placeholder="Required: explain why a corporate address cannot be used and who approved the exception."
                        />
                      )}
                    </label>
                    <label>
                      <span>Business function</span>
                      <input
                        value={contact.function}
                        onChange={(event) =>
                          updateContact(contact.id, {
                            function: event.target.value,
                          })
                        }
                        placeholder="Security, Product…"
                      />
                      <small>Helps the vendor allocate questions.</small>
                    </label>
                    <span className="contact-state">
                      <Mail size={12} />
                      {personal
                        ? "Exception required"
                        : contact.email
                          ? "Ready to invite"
                          : "Email required"}
                    </span>
                  </div>
                );
              })}
            </div>
            {errors.contacts && (
              <em className="contact-error">
                <TriangleAlert size={12} />
                {errors.contacts}
              </em>
            )}
          </section>
          <section className="assignment-section">
            <header>
              <div>
                <h2>Who assigns the roles?</h2>
                <p>
                  Choose who decides which vendor contacts prepare and approve
                  the response.
                </p>
              </div>
            </header>
            <div className="authority-options">
              <button
                className={authority === "customer" ? "selected" : ""}
                onClick={() => chooseAuthority("customer")}
              >
                <span>
                  <strong>Customer assigns now</strong>
                  <small>
                    Acme Cloud selects the vendor responders and approvers. The
                    vendor cannot change these assignments.
                  </small>
                </span>
                {authority === "customer" && <Check size={14} />}
              </button>
              <button
                className={authority === "vendor" ? "selected" : ""}
                onClick={() => chooseAuthority("vendor")}
              >
                <span>
                  <strong>Vendor assigns on first sign-in</strong>
                  <small>
                    The first invited vendor contact must assign at least one
                    responder and one approver before the questionnaire opens.
                  </small>
                </span>
                {authority === "vendor" && <Check size={14} />}
              </button>
            </div>
          </section>
          {authority === "customer" ? (
            <section className="assignment-section">
              <header>
                <div>
                  <h2>Assign vendor responders and approvers</h2>
                  <p>
                    Separate roles provide independent review. A small vendor
                    may use one person for both roles only with a recorded
                    exception.
                  </p>
                </div>
              </header>
              <div className="role-grid">
                <div>
                  <header>
                    <strong>Responders</strong>
                    <span>At least one required</span>
                  </header>
                  <p className="field-guidance">
                    Responders answer questions, request internal input and
                    attach evidence. They cannot provide final approval unless
                    an exception is recorded.
                  </p>
                  {contacts
                    .filter((contact) => contact.email)
                    .map((contact) => (
                      <label key={contact.id}>
                        <input
                          type="checkbox"
                          checked={responders.includes(contact.email)}
                          onChange={() =>
                            toggle(contact.email, responders, setResponders)
                          }
                        />
                        <span>
                          <strong>{contact.name || "Name not entered"}</strong>
                          <small>{contact.email}</small>
                        </span>
                      </label>
                    ))}
                  {errors.responders && (
                    <em className="field-error">
                      <TriangleAlert size={12} />
                      {errors.responders}
                    </em>
                  )}
                </div>
                <div>
                  <header>
                    <strong>Approvers</strong>
                    <span>At least one required</span>
                  </header>
                  <p className="field-guidance">
                    Approvers review the completed response and confirm it for
                    submission. Use a person with sufficient authority and
                    knowledge.
                  </p>
                  {contacts
                    .filter((contact) => contact.email)
                    .map((contact) => (
                      <label key={contact.id}>
                        <input
                          type="checkbox"
                          checked={approvers.includes(contact.email)}
                          onChange={() =>
                            toggle(contact.email, approvers, setApprovers)
                          }
                        />
                        <span>
                          <strong>{contact.name || "Name not entered"}</strong>
                          <small>{contact.email}</small>
                        </span>
                      </label>
                    ))}
                  {errors.approvers && (
                    <em className="field-error">
                      <TriangleAlert size={12} />
                      {errors.approvers}
                    </em>
                  )}
                </div>
              </div>
              {overlap.length > 0 && (
                <div className="exception-record">
                  <header>
                    <TriangleAlert size={14} />
                    <div>
                      <strong>Separation-of-duties exception required</strong>
                      <span>
                        {overlap.join(", ")} is assigned as both responder and
                        approver.
                      </span>
                    </div>
                  </header>
                  <label>
                    Reason for using the same person
                    <textarea
                      value={reason}
                      onChange={(event) => {
                        setReason(event.target.value);
                        setSaved(false);
                      }}
                      placeholder="Explain why separate people are not practical and who accepted this arrangement."
                    />
                  </label>
                  <p>
                    Required guidance: identify the organisation size or
                    staffing constraint, the business reason, and the customer
                    person accepting the exception.
                  </p>
                  {errors.exception && (
                    <em className="field-error">
                      <TriangleAlert size={12} />
                      {errors.exception}
                    </em>
                  )}
                </div>
              )}
            </section>
          ) : (
            <section className="assignment-section vendor-gate">
              <Info size={16} />
              <div>
                <h2>Questionnaire access remains blocked</h2>
                <p>
                  The first invited vendor contact may assign roles. PRVIS will
                  not show the questionnaire until at least one responder and
                  one approver are assigned. If the same person is selected for
                  both, the vendor must record a reason.
                </p>
              </div>
            </section>
          )}
          {errors.form && (
            <div className="form-error">
              <TriangleAlert size={13} />
              {errors.form}
            </div>
          )}
          <footer className="assignment-actions">
            <span className={saved ? "saved" : ""}>
              {saved
                ? "Assignment policy saved. Invitations can now be prepared."
                : "Changes are not yet saved."}
            </span>
            <div>
              <a href="/third-parties/assessments">Cancel</a>
              <button onClick={save} disabled={saving}>
                {saving ? "Saving…" : "Save assignment policy"}
              </button>
              <button
                className="next-button"
                disabled={!saved}
                onClick={() => {
                  window.location.href =
                    "/third-parties/assessments/new/review";
                }}
              >
                Continue to review <ArrowRight size={12} />
              </button>
            </div>
          </footer>
        </div>
      </main>
      <aside className="context-pane assignment-context">
        <div className="context-utility-bar" />
        <div className="context-top">
          <p>WORKFLOW RULES</p>
          <h2>Role assignment</h2>
          <span>Enforced by PRVIS</span>
        </div>
        <div className="context-body">
          <section>
            <small>Required before access</small>
            <p>
              At least one responder and one approver must be assigned. Every
              participant must register and sign in using the invited account.
            </p>
          </section>
          <section>
            <small>Preferred arrangement</small>
            <p>
              Use different people for response preparation and approval
              whenever the vendor has sufficient staff.
            </p>
          </section>
          <section>
            <small>Small-company exception</small>
            <p>
              The same person may hold both roles only when a reason is
              recorded. PRVIS preserves the reason with the assessment history.
            </p>
          </section>
          <section>
            <small>Customer authority</small>
            <p>
              When the customer assigns roles, the assignment is locked. Vendor
              users cannot replace or reassign those people.
            </p>
          </section>
          <section>
            <small>Vendor authority</small>
            <p>
              Vendor assignment is available only when the customer has not
              assigned roles. The questionnaire stays unavailable until the
              vendor completes the assignment.
            </p>
          </section>
          <section>
            <small>Who may add vendor members</small>
            <p>
              Customer administrators, PRVIS consultants acting on a customer
              request, and PRVIS global administrators.
            </p>
          </section>
        </div>
      </aside>
    </div>
  );
}
