# Prvis GRC — Product Vision and Automation Strategy

**Version:** 1.0  
**Date:** June 2026  
**Status:** Approved — implementation in progress  
**Owner:** Vikas K.

---

## What problem this solves

Compliance has two failure modes. The first is companies that have never started — they know they need ISO 27001 or SOC 2 but do not know where to begin, so nothing happens until an audit, a customer demand, or a breach forces the issue. The second is companies that bought Vanta or Drata, connected their systems, watched the dashboard turn green, got certified, and then had a breach anyway — because the platform collected evidence but never understood the business, never modelled the actual threats, and never ensured the controls addressed the risks that mattered for that specific organisation.

Vanta and Drata solved the evidence collection problem. Evidence collection is now a commodity. The problem they did not solve — and the one Prvis is built to solve — is the gap between a passing compliance dashboard and an organisation that is actually secure and actually prepared.

---

## What Prvis GRC is

Prvis GRC is a compliance outcome engine. Not a compliance tracker. The distinction is:

A compliance tracker tells you which controls are passing and which are failing. It collects evidence. It shows a percentage score. You still have to decide what to do, in what order, and why.

A compliance outcome engine takes your specific context — your organisation, your customers, your geography, your data, your stakeholder obligations, your timeline, your existing technology — and produces a sequenced path from where you are to where you need to be. It tells you what to do next, not what is failing. It generates the artefacts your auditor needs, not a place to upload them. It models your actual threats, not a generic threat library. It prepares your team to respond to incidents, not a form to document that you have a plan.

---

## The context model — the foundation of everything

Every output Prvis generates is specific to the organisation. The system prompt for every AI-powered generation is built from the organisation's context record. This record is populated through onboarding and updated continuously.

**Context dimensions:**

| Dimension | Examples | Why it matters |
|---|---|---|
| Company profile | Size, industry, stage (startup/scale-up/enterprise), structure (single entity, group, subsidiary) | Determines applicable frameworks, risk appetite expectations, resource constraints |
| Customer obligations | NHS Digital DSPT, FedRAMP required by US federal customer, SOC 2 required by enterprise SaaS customer | Determines mandatory frameworks and their specific requirements |
| Geography | Headquartered in UK, EU data subjects, US revenue, India development team | Determines GDPR, DPDP, NIS2 applicability, data residency requirements, cross-border transfer obligations |
| Data types | PII, ePHI, payment card data, CUI (Controlled Unclassified Information), biometric, children's data | Determines HIPAA, PCI DSS, FedRAMP, COPPA applicability |
| Technology stack | AWS infrastructure, GitHub source control, Okta identity, Slack comms, Salesforce CRM, Jira ticketing | Determines which connectors are relevant, which controls can be automated, what evidence looks like |
| Regulatory obligations | Financial services (FCA), healthcare (CQC, NHS), public sector, critical national infrastructure | Determines mandatory security requirements beyond standard frameworks |
| Team | Security function exists? Dedicated CISO? Legal counsel? Number of engineers? | Determines what can be owner-assigned, what needs consultant support |
| Audit timeline | Target certification date, next audit date, customer deadline | Determines sequencing and priority of remediation |
| Existing certifications | Already ISO 27001 certified, renewing SOC 2, first-time FedRAMP | Determines starting point and cross-framework mapping |

This context record is the most valuable asset in the Prvis platform. Every piece of generated content — threat models, tabletop scenarios, policies, ISMS review agendas, remediation steps — is specific to this context, not generic.

---

## The automation strategy

### Principle

Automate everything that can be automated. For everything that cannot be automated, produce the exact human input needed, capture it in a structured way, and make it audit-ready. Never ask a human to do work that a machine can do. Never produce a generic output when a specific one is possible.

### Tier 1 — Fully automated (no human involvement)

These are things Prvis does continuously without any human action:

- **Evidence collection from connectors** — MFA status, branch protection, security group configurations, user access lists, patch levels, encryption at rest/transit settings, audit log status, backup configurations. Pulled from AWS, Azure, GCP, GitHub, Okta, Entra, Jira, CrowdStrike, Jamf on a defined schedule.
- **Control status evaluation** — For each connector-linked control, Prvis evaluates pass/fail based on the collected configuration data. No human needed.
- **Drift detection** — When a previously passing control fails (someone disables MFA, a security group rule is added opening 0.0.0.0/0), Prvis detects it within the collection window and raises an alert.
- **Evidence expiry tracking** — Evidence items have defined validity periods. Prvis tracks expiry and prompts collection before an audit finding is triggered.
- **Cross-framework mapping** — When a piece of evidence satisfies controls in multiple frameworks simultaneously, Prvis applies it to all relevant controls automatically.
- **Risk score recalculation** — When controls change status, the organisation's risk score and readiness percentage update automatically.

### Tier 2 — AI-generated, human-approved

These outputs require human review and approval before they become audit-ready evidence. The human reviews and approves — they do not create from scratch.

- **Policy generation** — Prvis generates an information security policy, acceptable use policy, incident response policy, access control policy, etc. that reflects the organisation's actual technology stack and actual configuration. Not a template. A specific document. Human reviews, approves, publishes. Stored with approval timestamp and version.
- **Threat model** — Generated from the organisation's context. Technology stack, data types, customer obligations, geography, known threats to the industry. Human security lead reviews and annotates. Stored with review timestamp.
- **Tabletop exercise scenarios** — Generated from the threat model and the organisation's actual stack. Human runs the exercise. Outcomes captured in structured format.
- **Risk assessment** — Generated initial risk identification and analysis based on context and control status. Human risk owner reviews, adjusts likelihood/impact ratings, accepts or rejects treatment.
- **Remediation steps** — For each failing control, Prvis generates the exact remediation procedure for that organisation's specific technology. Human implements. Evidence collected on completion.
- **Supplier/vendor risk summary** — Generated from questionnaire responses and risk scores. Human reviews and accepts or flags for further investigation.

### Tier 3 — Human-led, Prvis-structured

These processes require substantial human participation but Prvis provides the structure, captures the output, and makes it audit-ready.

- **ISMS management review** — See dedicated section below.
- **Internal audit** — Prvis generates the audit programme based on the framework and the organisation's current state. The internal auditor follows the programme and records findings in Prvis. Prvis generates the audit report.
- **Risk treatment decisions** — Human accepts residual risk or selects treatment option. Prvis records the decision with context and timestamp.
- **Security incident post-incident review** — Prvis generates the agenda from the incident record. Human team conducts the review. Findings entered into Prvis. Report generated.
- **Supplier onboarding review** — Human reviews questionnaire responses, evidence, and Prvis risk score. Accepts, rejects, or flags for further due diligence. Decision recorded.

### Tier 4 — Currently not automatable (future capability required)

These processes cannot be automated with current platform capabilities. Each is documented with what would be needed to automate.

**Meeting transcription and minutes generation**
- What it is: ISMS management reviews, security committee meetings, board security briefings require contemporaneous minutes as audit evidence.
- Current state: Human writes minutes, uploads as document.
- Why it matters: Minutes are required ISO 27001 evidence. Quality and completeness varies enormously when written manually.
- What automation would look like: Meeting recording → transcription → AI-generated structured minutes including attendees, agenda items discussed, decisions made, action items with owners and ETAs, next meeting date. Timestamped and ingested directly into the relevant control evidence.
- Capabilities required to automate:
  - Meeting recording (audio/video capture — requires user consent mechanisms)
  - Real-time or post-meeting transcription (Whisper API or equivalent)
  - Speaker diarisation (who said what)
  - Structured extraction of decisions and action items from transcript
  - Attendee identification (calendar integration or manual confirmation)
  - Ingestion pipeline from transcript → structured minutes → GRC evidence record
  - Integration with calendar platforms (Google Calendar, Outlook) to pull meeting context
- Estimated effort when capabilities available: 3-4 weeks engineering once transcription pipeline exists
- Dependencies: Recording infrastructure, transcription service (can be self-hosted Whisper), calendar integration

**Physical security verification**
- What it is: ISO 27001 Annex A 7.x physical controls require evidence of physical access controls, visitor logs, clean desk checks, secure disposal.
- Current state: Manual — human uploads photos or attestations.
- Why it matters: Cannot be collected from digital connectors.
- What automation would look like: Physical security monitoring systems (CCTV analytics, badge reader logs) integrated via API.
- Capabilities required: Physical security system integrations (Brivo, Honeywell, Lenel), badge reader API access, IoT sensor data.
- Estimated effort: 4-6 weeks per physical security platform once partnerships established.

**Employee security awareness verification**
- What it is: Many frameworks require evidence of security awareness training completion by all staff.
- Current state: Integration with training platforms (KnowBe4, Proofpoint Security Awareness) to pull completion records automatically.
- What automation would look like: Direct API integration with training platform, automatic evidence collection on completion, automatic flagging of overdue training.
- Capabilities required: KnowBe4 API, Proofpoint API, or LMS webhook support.
- Estimated effort: 2-3 weeks per training platform integration.

**Third-party penetration test scheduling and ingestion**
- What it is: Annual penetration testing is required by most frameworks. Results are currently emailed as PDF reports.
- Current state: Manual upload of pen test report.
- What automation would look like: Integration with pen test platforms (HackerOne, Cobalt, Synack) to pull findings directly. Auto-map findings to relevant framework controls. Auto-create remediation tasks.
- Capabilities required: Pen test platform APIs, finding normalisation layer.
- Estimated effort: 3-4 weeks per platform.

---

## The step-by-step compliance journey

This is the workflow a new enterprise customer follows from signup to certification. It is not a feature list — it is the complete journey.

### Step 1 — Onboarding context capture (Day 1, 30 minutes)

Customer completes the context intake. This is not a long form — it is a structured conversation (AI-guided) that captures:
- What are you trying to certify to, and by when?
- Who is requiring it? (Customer, investor, regulatory)
- What do you run on? (AWS / Azure / GCP, which services)
- Where is your code? (GitHub / GitLab / Bitbucket)
- How do you manage identity? (Okta / Entra / Google Workspace)
- What data do you handle? (PII, payment, health, CUI)
- Where are your customers located?
- Do you have any existing certifications?

From this intake, Prvis:
- Determines which frameworks apply and in what priority order
- Identifies which connectors to connect
- Sets the initial context record
- Generates the first threat model draft

### Step 2 — Connect systems (Day 1, 1-2 hours)

Customer connects relevant systems via OAuth or API keys. Prvis immediately scans:
- Current MFA status across all users
- Branch protection configuration
- Infrastructure security group / firewall rules
- Encryption configurations
- User access lists and privilege levels
- Patch levels and software versions
- Audit logging status
- Backup configuration and last test

**Output:** Initial compliance posture — for each selected framework, exactly how many controls are passing, failing, or not yet assessed. Customer sees their starting point.

### Step 3 — Threat model review (Day 2, 1 hour)

Prvis generates a draft threat model from the context record. Customer's security lead reviews, adjusts, and approves. This becomes:
- The basis for risk assessment
- The source material for tabletop scenarios
- Evidence for ISO 27001 clause 6.1 and equivalent controls

### Step 4 — Remediation queue (Days 3 onwards)

For every failing control, Prvis generates a remediation task with:
- Exactly what is failing (specific configuration, missing policy, gap)
- Exactly how to fix it for this organisation's specific technology
- Whether Prvis can fix it automatically via API
- If not, the step-by-step procedure for a human
- The expected evidence that will be collected once fixed
- Priority: which controls block certification vs which are lower risk

Customer works through the queue. As each item is completed:
- Connector re-collects evidence automatically
- Control status updates to passing
- Readiness percentage increases
- Dependent controls that were blocked become available

### Step 5 — Policy and procedure generation (Weeks 1-3)

For each required policy (Information Security Policy, Acceptable Use Policy, Incident Response Plan, Business Continuity Plan, Access Control Policy, etc.):
- Prvis generates a draft specific to the organisation's actual configuration and context
- Security lead reviews and approves
- Approved version stored with timestamp and approver
- Linked to relevant framework controls as evidence
- Version history maintained
- Renewal prompts generated when policy review is due

### Step 6 — Tabletop exercise (Month 1-2)

Prvis generates a tabletop scenario specific to the organisation:
- Based on their threat model
- Based on their actual technology stack (what would a ransomware attack on their actual AWS setup look like?)
- Based on their customer obligations (what are the notification requirements given their NHS customer?)
- Scenario includes: initial incident, escalation triggers, decision points, comms requirements, recovery steps

Customer team runs the exercise. In Prvis:
- Scenario is presented as a structured walk-through
- At each decision point, team records their response
- Prvis captures: who participated, what decisions were made, what gaps were identified, what actions were assigned
- Output: structured exercise record that serves as evidence for incident response controls

### Step 7 — Internal audit (Month 2-3)

Prvis generates an audit programme covering all in-scope controls. Internal auditor (or Prvis consultant on appropriate tier) conducts the audit:
- For each control: review the evidence, assess effectiveness, record finding
- Nonconformities and observations recorded
- Corrective actions assigned with owners and deadlines

Prvis generates the audit report in the format required for the selected framework.

### Step 8 — Certification readiness (Month 2-4, depending on starting point)

When readiness percentage reaches the threshold:
- Full evidence package available for auditor
- Every control has evidence, owner, test result, and last review date
- All required policies published and current
- Risk assessment documented and treatment decisions recorded
- Internal audit complete with any nonconformities closed

Prvis generates the auditor package — the complete set of evidence and documentation required for the certification assessment.

### Step 9 — Ongoing (post-certification)

Certification is not the end. Controls are continuously monitored:
- Connector scans run on schedule
- Drift from passing controls triggers alerts and remediation tasks
- Policy renewal reminders at defined intervals
- Annual internal audit programme auto-generated
- ISMS management review structured and captured
- Surveillance audit preparation generated automatically

---

## What Prvis has that Vanta does not

| Capability | Vanta | Prvis |
|---|---|---|
| Evidence collection from integrations | ✅ | ✅ |
| Control pass/fail status | ✅ | ✅ |
| Context-aware threat modelling | ❌ | ✅ |
| Sequenced remediation path (not just a list) | ❌ | ✅ |
| Policies generated from actual configuration | ❌ (templates only) | ✅ |
| Tabletop exercise generation and capture | ❌ | ✅ |
| ISMS management review workflow | ❌ | ✅ |
| Consultant delivery on same platform | ❌ | ✅ |
| EU data residency (actual, not just contractual) | ❌ | ✅ |
| Endpoint, SIEM, PKI implementation by same vendor | ❌ | ✅ (roadmap) |
| Compliance outcome guarantee (certified or money back) | ❌ | Possible positioning |

---

## Links to framework specifications

Each framework has a dedicated specification document linked below. These documents describe the full control decomposition, automation analysis, and implementation plan for each standard.

- [SOC 2 Type II Specification](./prvis-spec-soc2.md)
- [ISO 27001:2022 Specification](./prvis-spec-iso27001.md)
- [FedRAMP Moderate Specification](./prvis-spec-fedramp.md)
- [HIPAA Security Rule Specification](./prvis-spec-hipaa.md)
- [Cyber Essentials Plus Specification](./prvis-spec-ce-plus.md)
- [GDPR / UK GDPR Specification](./prvis-spec-gdpr.md)
- [NIS2 Directive Specification](./prvis-spec-nis2.md)
- [PCI DSS v4.0 Specification](./prvis-spec-pcidss.md)
- [ISO 42001 AI Management Specification](./prvis-spec-iso42001.md)
- [DPDP Act 2023 Specification](./prvis-spec-dpdp.md)

---

## Links to goals

- GOALS-2026-05-16.md — original goals document
- CLAUDE_CONTEXT.md — product decisions and constraints (read at session start)
- prvis-mobile-app-spec.md — mobile app specification
- This document links to all framework specifications above

---

*This document is the authoritative product vision for Prvis GRC. Any code built against this product must be consistent with the automation tiers and the compliance journey defined here. Templates are not the product. The outcome engine is the product.*
