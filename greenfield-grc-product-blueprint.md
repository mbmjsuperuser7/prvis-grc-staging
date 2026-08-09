# Greenfield GRC Product Blueprint

**Document status:** Complete conceptual product specification  
**Version:** 1.0  
**Date:** 9 August 2026  
**Primary audience:** Product owners, GRC consultants, security architects, engineers, designers and auditors

---

## Table of contents

1. [Product vision](#1-product-vision)
2. [Operating parties and responsibilities](#2-operating-parties-and-responsibilities)
3. [Design principles](#3-design-principles)
4. [Core GRC information model](#4-core-grc-information-model)
5. [Reusable organisational registers](#5-reusable-organisational-registers)
6. [Standards, knowledge areas and common controls](#6-standards-knowledge-areas-and-common-controls)
7. [Control classification and applicability](#7-control-classification-and-applicability)
8. [End-to-end customer journey](#8-end-to-end-customer-journey)
9. [Role-based user experiences](#9-role-based-user-experiences)
10. [Application shell and navigation](#10-application-shell-and-navigation)
11. [Customer landing dashboard](#11-customer-landing-dashboard)
12. [Timeline, ownership and delay management](#12-timeline-ownership-and-delay-management)
13. [People and access management](#13-people-and-access-management)
14. [Technology and asset assurance](#14-technology-and-asset-assurance)
15. [Controls, tests and evidence](#15-controls-tests-and-evidence)
16. [Policies and operational processes](#16-policies-and-operational-processes)
17. [Risk, issues, exceptions and incidents](#17-risk-issues-exceptions-and-incidents)
18. [Third-party risk management](#18-third-party-risk-management)
19. [Framework-specific workspaces](#19-framework-specific-workspaces)
20. [Governance, resilience and regulatory change](#20-governance-resilience-and-regulatory-change)
21. [Audit and assurance](#21-audit-and-assurance)
22. [Trust Centre and questionnaire automation](#22-trust-centre-and-questionnaire-automation)
23. [Reporting and analytics](#23-reporting-and-analytics)
24. [Complete page inventory](#24-complete-page-inventory)
25. [Platform and administration requirements](#25-platform-and-administration-requirements)
26. [Recommended product roadmap](#26-recommended-product-roadmap)
27. [Definition of product success](#27-definition-of-product-success)
28. [Truth, provenance, time and scope](#28-truth-provenance-time-and-scope)
29. [Authorization, permissions and segregation of duties](#29-authorization-permissions-and-segregation-of-duties)
30. [Workflow engine and object state machines](#30-workflow-engine-and-object-state-machines)
31. [Control assessment, populations and sampling](#31-control-assessment-populations-and-sampling)
32. [Compliance Calendar, recurrence and reminders](#32-compliance-calendar-recurrence-and-reminders)
33. [Obligations, commitments and conflicts](#33-obligations-commitments-and-conflicts)
34. [Metrics, readiness, risk and forecasting](#34-metrics-readiness-risk-and-forecasting)
35. [Connector, ingestion and reconciliation architecture](#35-connector-ingestion-and-reconciliation-architecture)
36. [Framework content and AI governance](#36-framework-content-and-ai-governance)
37. [Failure modes, edge cases and product boundaries](#37-failure-modes-edge-cases-and-product-boundaries)
38. [Concept-completion criteria and next delivery stage](#38-concept-completion-criteria-and-next-delivery-stage)
39. [Reference sources](#39-reference-sources)

---

## 1. Product vision

The product is a **guided compliance operating system** rather than a traditional control database.

It does not attempt to make laws, standards or audits artificially simple. Instead, it translates complex requirements into clear business and technical actions for the customer while preserving an auditor-grade record underneath.

The customer should always be able to answer:

1. Are we on track?
2. What was completed while I was away?
3. What needs my attention?
4. What exactly must I do?
5. Why is it required?
6. Who owns it?
7. What proves completion?
8. Has the submission been validated?
9. What is delayed, why, and what does the delay affect?

The central principle is:

> Do not ask the customer to demonstrate compliance in auditor language. Ask the customer to complete clearly defined business and technical actions, validate that those actions occurred, and let the consultant translate verified results into audit-ready evidence.

---

## 2. Operating parties and responsibilities

The product recognises four functional roles, even where one person or an AI agent performs more than one role.

```text
Auditee / Customer <----> Consultant <----> Auditor
        |
        +-------------> Engineer
```

| Party | Primary responsibility |
|---|---|
| Customer/auditee | Supplies facts, makes business decisions, owns controls and performs operational actions |
| Engineer | Implements and verifies technical safeguards |
| Consultant | Translates requirements, advises the customer, reviews sufficiency and manages gaps |
| Auditor | Independently assesses design, implementation and operating effectiveness |

The tool fills the operational gaps left between these parties. It must not compromise auditor independence or silently convert consultant verification into an auditor conclusion.

### Responsibility types

Every material action may identify:

- **Performer:** completes the work.
- **Accountable owner:** owns the outcome.
- **Engineer:** performs technical configuration where applicable.
- **Consultant/reviewer:** evaluates readiness and sufficiency.
- **Approver:** authorises policy, risk, scope or exception decisions.
- **Auditor:** independently assesses the final result.

---

## 3. Design principles

### 3.1 Preserve complexity in the model, not in the customer's task

Framework requirements, mappings, tests and evidence relationships may be complex. The default customer view should still say:

> Disable these two former-user accounts, verify shared credentials, and submit for consultant review.

### 3.2 One object, reused everywhere

A person, endpoint, application, vendor, policy, risk or evidence item is created once and reused by every applicable framework.

### 3.3 Common implementations before framework clauses

The customer implements an access lifecycle once. The platform maps it to ISO 27001, GDPR, HIPAA, HITRUST and NIS2 requirements.

### 3.4 Guidance at the point of action

Every customer task must contain:

1. What must be done.
2. Why it matters.
3. Two to five practical steps.
4. The owner.
5. Acceptable proof.
6. How the submission will be verified.

### 3.5 Completion is not mere upload

Uploading an empty template, blank exercise document or irrelevant screenshot must not mark an action complete.

### 3.6 Planned and actual history must remain visible

Changing a forecast must not overwrite the approved baseline. The product retains baseline, forecast and actual dates.

### 3.7 Role-adaptive interfaces over one data model

- Guided mode for customers and occasional task owners.
- Operational mode for compliance and security teams.
- Expert mode for consultants and auditors.
- Focused external portals for employees, executives and vendors.

### 3.8 Legal requirements cannot be silently removed

A user may remove an optional programme control, but a mandatory or applicable source requirement requires a documented applicability decision, replacement control, risk decision, approval and audit history.

### 3.9 AI must remain evidence-grounded

AI may draft, classify, correlate and identify anomalies. Material conclusions must show sources, scope, freshness, confidence and human approval.

---

## 4. Core GRC information model

```text
STANDARD / LAW
    └── REQUIREMENT
            └── mapped to → COMMON CONTROL
                                └── implemented as → CUSTOMER IMPLEMENTATION
                                                        ├── Scope
                                                        ├── Owner
                                                        ├── Procedure
                                                        ├── Test
                                                        ├── Evidence
                                                        ├── Exception
                                                        ├── Risk
                                                        └── Review history
```

### 4.1 Core distinctions

| Object | Meaning |
|---|---|
| Standard/framework | Published standard, law, regulation or assurance scheme |
| Requirement | Source obligation or assessment requirement |
| Common control | Reusable outcome that can satisfy multiple requirements |
| Programme control | A common control selected for a customer's programme |
| Implementation | How the customer fulfils the control in its environment |
| Test | How the implementation is verified |
| Evidence | Material proving design or operation |
| Risk | What might happen and affect objectives |
| Issue | Something already wrong |
| Finding | An assessor's documented observation or deficiency |
| Exception | An approved deviation from expected operation |
| Incident | An event that occurred |
| Action | Work required to implement, remediate, approve or verify something |

### 4.2 Example of common reuse

```text
Source requirements
├── ISO 27001 access-control requirement
├── GDPR Article 32
├── HIPAA access-control safeguards
├── HITRUST access-control requirement
└── NIS2 Article 21
        │
        └── Common control: Identity and access lifecycle
                ├── Joiner approval
                ├── Access provisioning
                ├── MFA
                ├── Privileged access
                ├── Periodic review
                └── Leaver revocation
```

### 4.3 Control state model

- Proposed
- Applicable
- Not applicable
- Designed
- Partially implemented
- Implemented
- Operating
- Ineffective
- Exception approved
- Not tested
- Test failed
- Consultant verified
- Submitted to auditor
- Auditor assessed

---

## 5. Reusable organisational registers

These are the shared pools from which all programmes operate:

- People and contractors
- Teams and organisational units
- Roles and responsibilities
- Committees
- Legal entities
- Locations and facilities
- Products and services
- Business processes
- Information assets
- Data categories and data subjects
- Processing activities
- Endpoints and mobiles
- Applications and SaaS platforms
- Cloud and infrastructure resources
- Source repositories
- Networks and databases
- Vendors and subprocessors
- Contracts, DPAs and BAAs
- Policies and procedures
- Risks, issues and incidents
- Changes and vulnerabilities
- Controls, tests and evidence
- Exceptions, audits and findings
- Tasks, milestones and decisions

### 5.1 Service dependency model

```text
Business service
└── Business process
    └── Application
        ├── Data
        ├── Infrastructure
        ├── People
        └── Vendor
            └── Subprocessor / fourth party
```

This model allows a vendor, application or infrastructure failure to be connected to its real operational and compliance impact.

---

## 6. Standards, knowledge areas and common controls

### 6.1 Standards library

The library stores:

- Framework name and version
- Publisher and jurisdiction
- Effective and retirement dates
- Applicability criteria
- Knowledge areas
- Source requirements
- Required outputs
- Assessment method
- Version changes
- Licensing restrictions
- Authoritative references

Initial framework packs:

- ISO/IEC 27001
- GDPR
- HIPAA
- HITRUST
- NIS2

### 6.2 Content licensing

ISO publications are copyrighted. The platform must use appropriately licensed content, customer-provided licensed material, or independently written implementation guidance linked to authoritative sources. HITRUST content and assessment mechanics likewise require a managed commercial/integration approach.

### 6.3 Knowledge-area library

1. Governance and management oversight
2. Risk management
3. Policies and procedures
4. People and workforce security
5. Identity and access
6. Endpoint security
7. Infrastructure and cloud security
8. Application and software security
9. Secure development
10. Data governance and privacy
11. Cryptography and key management
12. Logging, monitoring and detection
13. Vulnerability and patch management
14. Incident and breach management
15. Business continuity and disaster recovery
16. Physical and environmental security
17. Third-party and supply-chain risk
18. Asset and configuration management
19. Change and release management
20. Assurance, audit and continual improvement

### 6.4 Common-control record

Each control contains:

| Field | Purpose |
|---|---|
| Objective | Intended outcome |
| Plain-language obligation | What the customer must achieve |
| Category | Governance, people, process, physical, technical, privacy or supplier |
| Implementation location | User, endpoint, application, cloud, network, data or organisation |
| Default owner | HR, IT, Engineering, Legal, DPO, CISO, Board, etc. |
| Frequency | Continuous, event-driven, monthly, quarterly or annual |
| Applicability logic | When it is relevant |
| Implementation patterns | Accepted operating approaches |
| Evidence patterns | What normally proves it |
| Test patterns | Automated and manual verification |
| Related risks | What failure exposes |
| Framework mappings | Requirements the control supports |
| Dependencies | Other controls or activities required first |
| Guidance | Customer, engineer, consultant and auditor views |

### 6.5 Implementation-pattern library

Example for managed endpoints:

```text
Managed and protected endpoints
├── Microsoft: Entra ID + Intune + Defender
├── Apple: Okta + Jamf + CrowdStrike
├── Google Workspace + JumpCloud
├── Mixed MDM and EDR estate
├── VDI-only workforce
└── Manual small-business implementation
```

### 6.6 Evidence-pattern library

- System configuration state
- Approval record
- System-generated report
- Ticket
- Meeting minutes
- Signed acknowledgement
- Exercise record
- Sample population
- Contract
- Risk decision
- Interview or observation
- Screenshot only where stronger evidence is unavailable

Each evidence pattern defines required content, acceptable formats, period, freshness, redaction guidance and rejection conditions.

---

## 7. Control classification and applicability

### 7.1 Classification axes

**Who fulfils it?**

- Board or executive management
- Security committee
- CISO/security
- DPO/privacy
- Legal
- HR
- Procurement
- IT operations
- Infrastructure engineering
- Software engineering
- Business operations
- Facilities
- Vendor
- Consultant

**What kind of control is it?**

- Governance
- Organisational
- People
- Process
- Physical
- Technical
- Privacy/legal
- Supplier
- Assurance

**Where is it implemented?**

- User
- Endpoint/mobile
- SaaS application
- Source repository
- Application code
- Server/cloud/network/database
- Physical facility
- Third party
- Organisation-wide

**How is it verified?**

- Connector
- Document analysis
- Record inspection
- Interview
- Observation
- Sampling
- Technical test
- Exercise
- Management approval
- Auditor judgement

### 7.2 Adding and removing controls

```text
ADD
├── Adopt a library control
├── Create a customer-specific control
└── Add another implementation

REMOVE
├── Remove duplicate implementation
├── Mark not applicable
├── Replace with alternative control
├── Accept associated risk
└── Remove optional internal control
```

A not-applicable decision records rationale, affected frameworks, replacement/compensating controls, associated risks, approvals and review date.

---

## 8. End-to-end customer journey

```text
Establish organisation
        ↓
Determine applicability and scope
        ↓
Connect and confirm the environment
        ↓
Reconcile people, assets, applications, data and vendors
        ↓
Select common controls
        ↓
Generate implementations and actions
        ↓
Assign owners and approve the timeline
        ↓
Operate controls and collect evidence
        ↓
Validate customer submissions
        ↓
Manage risks, privacy, vendors and resilience
        ↓
Consultant readiness review
        ↓
Internal audit and management review
        ↓
External audit or certification
        ↓
Continuous monitoring and improvement
```

### 8.1 Step 1: Establish the organisation

Capture legal entities, products, services, locations, teams, leadership, security/privacy roles, committees and programme objectives.

### 8.2 Step 2: Determine applicability and scope

Use a guided business interview covering products, data, customers, jurisdictions, hosting, people, locations and third parties. Generate a proposed boundary, exclusions, data-flow view and draft scope statement for consultant approval.

### 8.3 Step 3: Connect the environment

Connect identity, HR, cloud, source code, endpoint, security, ticketing, productivity and procurement systems.

The result is an inventory confirmation—not a compliance percentage.

### 8.4 Step 4: Reconcile the environment

Identify missing records, duplicates, service accounts, contractors, unknown devices, shared accounts, test resources and out-of-scope systems.

### 8.5 Step 5: Generate the programme

Map applicable requirements to shared controls, reuse existing implementations and identify new work introduced by each framework.

### 8.6 Step 6: Assign ownership and approve the plan

Group actions into governance, people, technology, data/privacy, vendors, operations and assurance. Establish owners, dependencies, milestones, baseline dates and expected evidence.

### 8.7 Step 7: Operate and verify

Continuously monitor technical safeguards while guiding manual activities such as exercises, reviews, policy approvals and risk decisions.

### 8.8 Step 8: Consultant review

The consultant sees submissions requiring judgement, contradictions, missing content, invalid evidence, unresolved scope and audit blockers.

### 8.9 Step 9: Audit and continual improvement

Freeze audit-period evidence, manage requests and samples, record findings and corrective actions, then continue monitoring after completion.

---

## 9. Role-based user experiences

### 9.1 Guided customer mode

For founders, business owners and first-time compliance customers. It emphasises the journey, next actions and plain-language guidance.

### 9.2 Operational cockpit

For compliance and security teams. It shows programme health, exceptions, work queues, risks, evidence freshness and ownership.

### 9.3 Consultant command centre

For multi-client oversight:

- Evidence awaiting review
- Documents that appear incomplete or generic
- Claims contradicting connected-system data
- Unassigned responsibilities
- Risks accepted without valid authority
- Audit blockers
- Questions requiring auditor interpretation

### 9.4 Expert control explorer

For consultants and auditors who need source requirements, mappings, implementation statements, tests, evidence and assessment history.

### 9.5 Executive/Board view

Shows business risks, decisions, trends, objectives, major delays and assurance milestones without technical test noise.

### 9.6 Focused external portals

- Employee task and acknowledgement portal
- Engineer remediation portal
- Executive approval portal
- Vendor questionnaire portal
- Auditor evidence room
- Customer/prospect Trust Centre

---

## 10. Application shell and navigation

The permanent shell has a global product bar, left navigation, main workspace, top filters and contextual right panel.

```text
┌────────────────────────────────────────────────────────────────────────────────────────────────────────────┐
│ ◈ PLATFORM   GRC | Trust Centre | Questionnaires | Vendors | Learning        Search    Alerts    User ▾  │
├──────────────────────┬──────────────────────────────────────────────────────────┬──────────────────────────┤
│ ORGANISATION         │ PROGRAMME: All ▾   ENTITY: PRVIS GmbH ▾                 │ CONTEXT & GUIDANCE       │
│                      │ OWNER: Everyone ▾   STATUS: Needs action ▾   [Filters]   │                          │
│ ▣ Home               ├──────────────────────────────────────────────────────────┤ Why this page exists     │
│                      │                                                          │                          │
│ GET READY            │                                                          │ What to do next          │
│ › Setup journey      │                                                          │                          │
│ › Scope              │                 MAIN PAGE CONTENT                        │ Related requirements     │
│ › Connect systems    │                                                          │                          │
│                      │                                                          │ Consultant notes         │
│ OPERATE              │                                                          │                          │
│ › My work            │                                                          │ Evidence guidance        │
│ › People             │                                                          │                          │
│ › Assets             │                                                          │ Ask consultant           │
│ › Applications       │                                                          │ [ Type a question... ]   │
│ › Data               │                                                          │                          │
│ › Vendors            │                                                          │ Help and examples        │
│ › Risks              │                                                          │                          │
│ › Incidents          │                                                          │                          │
│                      │                                                          │                          │
│ COMPLIANCE           │                                                          │                          │
│ › Programmes         │                                                          │                          │
│ › Controls           │                                                          │                          │
│ › Evidence           │                                                          │                          │
│ › Policies           │                                                          │                          │
│ › Audits             │                                                          │                          │
│                      │                                                          │                          │
│ ADMINISTRATION       │                                                          │                          │
│ › Organisation       │                                                          │                          │
│ › Users & roles      │                                                          │                          │
│ › Integrations       │                                                          │                          │
│ › Settings           │                                                          │                          │
└──────────────────────┴──────────────────────────────────────────────────────────┴──────────────────────────┘
```

The right panel changes with the selected object and contains guidance, mappings, history, comments, validation and consultant interaction.

---

## 11. Customer landing dashboard

The dashboard is a scrollable programme briefing. Its order is:

1. Are we on track?
2. What happened while I was away?
3. What needs my attention?
4. People
5. Technology
6. Vendors
7. Operations and exercises
8. Governance
9. Framework position
10. Consultant and auditor collaboration

Every section follows:

```text
Summary → Important changes → Exceptions → Next actions → Full module
```

### 11.1 Are we on track?

```text
┌────────────────────────────────────────────────────────────────────────────────────────────────────────────┐
│ ARE WE ON TRACK?                                                     Last updated: 09 Aug, 14:32         │
│                                                                                                            │
│ PROGRAMME STATUS: AT RISK                         TARGET                     FORECAST                         │
│ Vendor delays may move the audit by 8 days.       30 September 2026          8 October 2026                  │
│                                                                                                            │
│ Progress 68%   On time 74   At risk 12   Delayed 7   Blocked 5   Completed 93                              │
│                                                                                                            │
│ TIMELINE: ISO 27001 ▾   90 days ▾                                      [Open full timeline]               │
│ Always shown: ✓ Planned  ✓ Actual                                                                         │
│ Overlays: ☑ Forecast  ☑ Milestones  ☑ Owners  ☑ Delays  ☐ Causes  ☐ Dependencies  ☐ Duration             │
│ Group by: [Workstream ▾]     Zoom: [Weeks ▾]                          [Save as view]                       │
│                                                                                                            │
│                    AUGUST                     SEPTEMBER                   OCTOBER                            │
│ Scope planned      ─────────◆                                                                              │
│ Scope actual       █████████◆                                                                              │
│ People planned       ─────────────◆                                                                        │
│ People actual        ███████████████◆  Priya                                                               │
│ Vendors planned          ─────────────────◆                                                               │
│ Vendors actual           ███████░░░░░░░░░░◆  +8 days  Procurement                                         │
│ Audit planned                                     ◆                                                        │
│ Audit forecast                                         ◆                                                   │
└────────────────────────────────────────────────────────────────────────────────────────────────────────────┘
```

### 11.2 What happened while I was away?

The period begins at the user's last meaningful review, with a manual date override.

```text
┌────────────────────────────────────────────────────────────────────────────────────────────────────────────┐
│ WHAT HAPPENED WHILE YOU WERE AWAY?                                  Since 06 Aug, 18:42   [Change]        │
│                                                                                                            │
│ 17 completed   4 newly delayed   3 assigned to you   6 comments   2 decisions                              │
│                                                                                                            │
│ COMPLETED                                                                                                  │
│ ✓ Endpoint encryption enabled on three laptops            Ahmed              08 Aug, 16:20                │
│ ✓ Former-user GitHub access removed                       Priya              08 Aug, 11:05                │
│ ✓ CloudHost vendor assessment approved                    Ananya             07 Aug, 17:40                │
│                                                                                                            │
│ TIMELINE CHANGES                                                                                           │
│ ! PayrollPro assessment moved to 21 Aug                   Vendor delay       +9 days                       │
│ ! Internal audit forecast moved to 18 Sep                 Dependency impact +6 days                       │
│                                                                                                            │
│ [View activity]                         [Mark summary reviewed]                                    │
└────────────────────────────────────────────────────────────────────────────────────────────────────────────┘
```

Automated activity must be summarised. A connector syncing thousands of resources should produce one meaningful change record rather than thousands of events.

### 11.3 What needs my attention?

Order by business/audit impact, blocked downstream work, deadline, risk and effort—not merely creation date.

```text
┌────────────────────────────────────────────────────────────────────────────────────────────────────────────┐
│ WHAT NEEDS YOUR ATTENTION?                            3 decisions • 2 actions • 4 items to delegate       │
│                                                                                                            │
│ NOW                                                                                                        │
│ Former employee retains AWS access                    Critical • 2 days overdue                            │
│ Your decision: remove immediately or document need.   About 3 minutes                                      │
│ [Review access] [Delegate] [Ask consultant]                                                            │
│                                                                                                            │
│ THIS WEEK                                                                                                  │
│ □ Approve information-security objectives             Due 11 Aug   About 10 minutes                        │
│ □ Confirm management-review attendees                 Due 13 Aug   About 3 minutes                         │
│ □ Review PayrollPro escalation                        Due 14 Aug   About 5 minutes                         │
└────────────────────────────────────────────────────────────────────────────────────────────────────────────┘
```

### 11.4 People section

Default to the previous 45 days and upcoming scheduled events.

```text
PEOPLE — LAST 45 DAYS                                            [View all]
8 joiners       3 movers       4 leavers       6 need attention

Joiners:  5 complete • 2 missing acknowledgements • 1 BGV pending
Movers:   2 retained access from previous roles
Leavers:  2 complete • 1 GitHub account active • 1 laptop not returned

[Review people requiring attention]
```

### 11.5 Technology section

```text
TECHNOLOGY                                                       [View all]
94 devices • 31 applications • 4 cloud environments • 21 repositories

3 devices lack encryption       Owner: IT Operations
2 critical patches overdue      Owner: Endpoint Team
2 former users retain access    Owner: IT Operations
3 repositories allow direct production pushes

[Review technical issues]
```

### 11.6 Vendors section

```text
THIRD PARTIES                                                   [Open vendor risk]
37 vendors • 6 critical • 3 reviews overdue • 4 questionnaires open

PayrollPro   High   Vendor has not replied   Owner: HR   Delay: 9 days
SupportAI    High   DPA awaiting approval    Owner: Legal Delay: 4 days

PayrollPro currently blocks the vendor-risk milestone.
[Review vendors] [Send reminders]
```

### 11.7 Operations and governance sections

Show exercises, recovery tests, access reviews, internal audits, objectives, risk acceptances, committee meetings, management review and executive decisions.

---

## 12. Timeline, ownership and delay management

### 12.1 Work hierarchy

```text
Programme
└── Workstream
    └── Milestone
        └── Action
            └── Subtask / evidence request
```

### 12.2 Action record

| Field | Example |
|---|---|
| Programme | ISO 27001 implementation |
| Workstream | People and access |
| Action | Revoke former-employee access |
| Control | Identity lifecycle |
| Framework coverage | ISO 27001, GDPR, NIS2 |
| Accountable owner | Head of IT |
| Performer | IT administrator |
| Reviewer | Consultant |
| Planned start/finish | 10–12 August |
| Actual start/finish | 11 August / pending |
| Forecast finish | 15 August |
| Status/progress | Blocked / 60% |
| Dependency | HR confirms termination |
| Delay/cause | Three days / waiting for HR |
| Evidence | Account-disable record |
| Verification | Identity connector |
| Audit impact | Audit blocker |

### 12.3 Baseline, forecast and actual

- **Baseline:** originally approved dates; immutable except through formal re-baselining.
- **Forecast:** current expected dates based on known information.
- **Actual:** event-derived start and completion dates.

Never overwrite the original target simply because work slipped.

### 12.4 Timeline overlays

Planned and actual are always displayed. Users may select:

- Forecast
- Milestones
- Owners
- Delays
- Delay causes
- Dependencies
- Duration
- Critical path
- Evidence status
- Framework impact

Preferences persist per user and view, including programme, time range, zoom, grouping, expanded workstreams, filters and last selected action.

### 12.5 Delay model

Structured causes:

- Waiting for customer decision
- Waiting for consultant
- Waiting for engineer
- Waiting for auditor
- Waiting for vendor
- Technical problem
- Resource unavailable
- Scope changed
- Requirement misunderstood
- Evidence rejected
- Other

Record action owner, blocking party, cause, explanation, new forecast, recovery action and escalation owner separately. A blocked owner's task must not automatically be interpreted as that owner's fault.

### 12.6 Dependencies

- Cannot start until
- Cannot finish until
- Requires approval from
- Requires evidence from
- Waiting for external party
- Automatically follows

The platform suggests dependencies from implementation patterns; the consultant can modify them.

---

## 13. People and access management

### 13.1 Personnel checks

For each person:

- Employment status
- Manager and role
- Background verification
- Employment/confidentiality agreements
- Policy acknowledgements
- Training
- Accounts and application access
- MFA
- Assigned endpoints
- Role changes
- Offboarding and access revocation

### 13.2 Joiner/mover/leaver workflows

**Joiner:** authorisation, identity, agreements, BGV, training, device and least-privilege access.  
**Mover:** role change, removal of previous access, new approvals, conflicts and training.  
**Leaver:** termination trigger, account disablement, credential/key review, device return, data transfer and physical access removal.

### 13.3 Access review

Reviewers need business context: employment status, role, manager, last login, privilege, expected role access, shared-account status and previous review decision.

Group decisions:

- Standard accounts matching role policy
- Privileged accounts requiring individual review
- Inactive accounts recommended for removal
- Terminated users requiring immediate action
- Service accounts needing named ownership

---

## 14. Technology and asset assurance

### 14.1 Endpoint assurance

- Known ownership and assigned user
- Supported operating system
- Patch status
- Disk encryption
- Screen lock and password/PIN
- Antivirus/EDR
- MDM enrolment
- Local administrator access
- Backup where required
- Last check-in
- Lost, retired or returned state
- Remote wipe

### 14.2 Application assurance

- Business purpose and owner
- Data processed
- Users and privileged users
- Authentication and MFA
- Password/shared-credential controls
- Access approval and review
- Logging
- Recovery dependencies
- Vendor relationship

### 14.3 Context-specific safeguards

**Development:** peer review, protected branches, separation of production changes, secrets handling and deployment approvals.  
**Finance:** maker-checker, segregation of duties, limits and reconciliation.  
**Infrastructure:** named admin accounts, least privilege, MFA, just-in-time access, logging and emergency-access procedures.

---

## 15. Controls, tests and evidence

### 15.1 Customer-facing control page

It should answer:

1. What outcome is expected?
2. How does this organisation fulfil it?
3. Who owns it?
4. What is covered?
5. How is it tested?
6. What evidence exists?
7. Is it effective?
8. What needs attention?

### 15.2 Test-failure triage

A failed test may indicate:

- Genuine failure
- Out-of-scope asset
- Non-applicable test
- Stale data
- Connector problem
- Existing compensating control
- Temporary exception
- Disputed test logic

Group identical failures instead of creating one task per resource. Always show control, risk and audit impact.

### 15.3 Evidence request design

Every evidence request explains:

- What is needed
- Which period and population
- Required fields/content
- Accepted formats
- Redaction guidance
- Good and rejected examples
- Controls/frameworks supported
- Freshness and expiry

### 15.4 Evidence validation

Uploading a file never automatically proves completion. Validation may combine:

1. File-content extraction
2. Required-field checks
3. Semantic review
4. Names/date cross-checks
5. Connector comparison
6. Consultant approval
7. Later auditor assessment

For a tabletop exercise, validate date, scenario, participants, roles, decisions, timeline, communication actions, observed gaps, corrective actions, owners, deadlines and approval.

### 15.5 Evidence states

| State | Meaning |
|---|---|
| Not started | No action taken |
| Draft | Work exists but is incomplete |
| Submitted | Customer believes it is complete |
| Validation failed | Obvious content or quality problem |
| Consultant review | Waiting for professional judgement |
| Changes requested | Consultant identified gaps |
| Consultant verified | Appears sufficient for audit submission |
| Submitted to auditor | Included in the audit package |
| Auditor accepted | Auditor found it sufficient |
| Auditor exception | Auditor identified a deficiency |

### 15.6 Claim–evidence–reality checks

| Customer claim | System comparison |
|---|---|
| Everyone uses MFA | Identity-provider accounts |
| All devices are encrypted | MDM records |
| Access is removed promptly | HR termination versus account-disable time |
| Code changes receive review | Repository merge history |
| Backups are tested quarterly | Restore-test records |
| Critical vulnerabilities close in seven days | Vulnerability and ticket history |
| Tabletop exercise completed | Actual document content |

Contradictions prompt review rather than an automatic accusation.

---

## 16. Policies and operational processes

### 16.1 Practice-first policy creation

Ask how the organisation actually operates before generating policy text. The product creates:

- Policy
- Procedures
- Control implementations
- Automated/manual tests
- Responsibilities
- Missing capabilities

Detect contradictions between policy statements and operational data.

### 16.2 Core operational processes

- Access request and lifecycle
- Change management
- Vulnerability management
- Backup and recovery
- Incident response
- Business continuity
- Vendor onboarding
- Data retention/deletion
- Risk management
- Security review
- Management review
- Internal audit

Each becomes a short guided interview with required roles, frequency, outputs and evidence.

---

## 17. Risk, issues, exceptions and incidents

### 17.1 Risk management

- Taxonomy and appetite
- Scenario-based assessment
- Inherent risk
- Existing controls and effectiveness
- Residual risk
- Treatment
- Acceptance and approval
- Review schedule
- KRIs and trends
- Aggregation and executive reporting

Use plain-language impact and likelihood questions, then calculate formal scores while preserving reasoning.

### 17.2 Issues and findings

Issues describe current deficiencies. Findings originate from audits, assessments, exercises or reviews. Both may generate actions, risks and evidence requests.

### 17.3 Exceptions

An exception contains affected control/system, justification, risk, compensating control, approval, effective period, expiry, renewal and closure. Expiry automatically reopens the underlying failure.

### 17.4 Incident management

- Intake and classification
- Severity and response team
- Incident timeline and evidence
- Containment and investigation
- Privacy/legal assessment
- Notification deadlines
- Root cause
- Corrective actions
- Lessons learned and closure

The GRC product integrates with operational incident tools rather than replacing a SIEM/SOAR.

---

## 18. Third-party risk management

### 18.1 Internal lifecycle

```text
Vendor request
    ↓
Business justification and duplicate check
    ↓
Service, data, access and criticality classification
    ↓
Inherent-risk tiering
    ↓
Risk-proportionate due diligence
    ↓
Document and questionnaire review
    ↓
Findings and residual risk
    ↓
Approve / conditionally approve / reject
    ↓
Contract conditions and remediation
    ↓
Continuous monitoring and reassessment
    ↓
Offboarding and data deletion
```

### 18.2 Progressive due diligence

Start with five questions:

1. What service is being purchased?
2. What data will it access?
3. Can it affect production availability?
4. Will it receive privileged access?
5. Can it materially affect customers or regulatory obligations?

Low-risk vendors receive basic verification; medium-risk vendors receive focused questions and documents; high-risk vendors receive a full assessment and approval workflow.

### 18.3 Vendor portal

- Invitation/login
- Company profile
- Questionnaire
- Question delegation
- Comments and clarification
- Evidence upload
- Existing certification sharing
- Progress and submission
- Remediation responses
- Final decision/conditions

### 18.4 Questionnaire builder

- Template and section library
- Conditional questions
- Framework and control mappings
- Scoring
- Required evidence
- Respondent roles
- Due dates/reminders
- Previous-answer reuse
- Consultant review
- Customer-specific questions

### 18.5 Export and sharing

- Questionnaire and responses
- Evidence index
- Findings
- Risk assessment
- Approval decision and conditions
- Review dates
- PDF and Excel
- Structured data export
- Controlled online share
- Expiring access
- Redacted customer copy

---

## 19. Framework-specific workspaces

Framework packs reuse shared controls and registers but add unique legal, management or assessment workflows.

### 19.1 ISO 27001

- Organisational context
- Interested parties
- ISMS scope
- Leadership commitments
- Security objectives
- Risk methodology
- Risk treatment plan
- Statement of Applicability
- Internal audit
- Management review
- Nonconformities and continual improvement

### 19.2 GDPR

- Applicability and controller/processor roles
- Data inventory and flows
- Record of Processing Activities
- Purposes and legal bases
- Consent
- Retention
- Data-subject rights
- DPIA and legitimate-interest assessment
- DPO activities
- Processor agreements and subprocessors
- International transfers
- Personal-data breach assessment and notification

### 19.3 HIPAA

- Covered-entity/business-associate determination
- ePHI inventory and flow
- Administrative safeguards
- Physical safeguards
- Technical safeguards
- Security risk analysis
- Required/addressable decision register
- BAA register
- Workforce training and sanctions
- Contingency planning
- Incident/breach assessment

### 19.4 HITRUST

- Assessment selection: e1, i1 or r2
- Scoping factors
- Requirement-statement workspace
- Customer/readiness scoring
- Maturity scoring
- Evidence
- Corrective-action plans
- External assessor exchange
- QA responses
- MyCSF-compatible export/integration
- Certification lifecycle

### 19.5 NIS2

- Applicability and entity classification
- Member-state implementation
- Management-body responsibilities and training
- Cybersecurity risk-management measures
- Supply-chain security
- Incident classification
- Early warning
- Incident notification and reporting
- Supervisory requests
- Evidence package

---

## 20. Governance, resilience and regulatory change

### 20.1 Governance operations

- Objectives and KPIs/KRIs
- Security/privacy committees
- Meeting agenda/minutes
- Decision register
- Management review
- Risk approvals
- Internal audit oversight
- Continual improvement
- Annual governance calendar

The management-review workspace automatically assembles audit results, incidents, risk changes, control failures, objectives, vendor issues, actions, regulatory changes and improvement opportunities.

### 20.2 Business continuity and resilience

- Critical-services register
- Business impact analysis
- Dependency map
- RTO/RPO
- Continuity and recovery strategies
- Continuity/DR plans
- Crisis team
- Exercise planning and execution
- Backup/restore tests
- Lessons learned
- Improvement actions

### 20.3 Regulatory change

- Source register and change feed
- Applicability review
- Legal/consultant interpretation
- Previous/new requirement comparison
- Affected controls, policies and entities
- Implementation actions
- Approval and completion record

Example output:

> Fourteen requirements changed. Nine are already covered, three controls need modification, and two require legal interpretation.

---

## 21. Audit and assurance

### 21.1 Audit lifecycle

- Audit universe and portfolio
- Annual/multi-year plan
- Scope and objectives
- Auditor assignment
- Audit programme
- Request/PBC list
- Evidence room
- Population and sampling
- Interviews and walkthroughs
- Workpapers
- Findings and observations
- Management responses
- Corrective-action plans
- Validation and closure
- Report and certification
- Surveillance/renewal calendar

### 21.2 Audit exchange layer

- Auditor-selected control population
- Evidence snapshots frozen for the audit period
- Evidence-to-request suggestions
- Sampling exports
- Comments attached to exact evidence
- Provided/accepted/rejected/superseded states
- Bulk export with structured index
- Read-only API or export for external audit platforms

The auditor should not need to learn the entire customer or consultant application.

---

## 22. Trust Centre and questionnaire automation

### 22.1 Trust Centre

- Public/private profile
- Certifications and security overview
- Document library
- NDA requirements
- Document requests and approval
- Expiring access
- Viewer analytics
- CRM integration
- Customer commitments

### 22.2 Questionnaire automation

- Questionnaire upload/import
- Approved answer library
- AI-assisted drafting
- Evidence citations
- Scope and freshness
- Confidence score
- SME review and approval
- Export to original format
- Controlled customer sharing

Each AI answer shows source, last verification, scope, known exceptions, confidence, approver and permitted use.

---

## 23. Reporting and analytics

Report families:

- Customer programme status
- Executive/Board oversight
- Consultant portfolio
- Timeline and delay
- Framework compliance
- Control effectiveness
- Evidence quality
- Risk
- Vendor risk
- Privacy
- Audit readiness
- Findings/remediation
- Ownership/workload
- Regulatory change
- Trust/customer assurance

Every report supports on-screen views, PDF, spreadsheet/data export, scheduled delivery, controlled sharing, snapshots and access restrictions.

Dashboards should emphasise blockers, decisions and trends—not a single potentially misleading compliance percentage.

---

## 24. Complete page inventory

The product uses reusable page templates rather than one hand-built page per control.

### 24.1 Foundation and onboarding

- Organisation profile
- Entity hierarchy
- Products/services
- Locations
- Organisation structure
- Roles and committees
- Framework selector
- Applicability questionnaire
- Scope builder and approval
- Integration catalogue/configuration
- Import reconciliation
- Inventory confirmation

### 24.2 Libraries

- Standards catalogue and overview
- Framework comparison/version change
- Requirement browser
- Knowledge-area browser
- Common-control library/detail/comparison
- Implementation-pattern library
- Evidence/test-pattern library
- Policy-template library
- Mapping review

### 24.3 Operational registers

- People and person detail
- Joiner/mover/leaver
- Endpoint and device detail
- Application detail
- Cloud/infrastructure/repository/network registers
- Data inventory and ROPA
- Facilities
- Vendors and contracts

### 24.4 Compliance operation

- Programme dashboard/setup
- Implementation plan
- Control plan/detail
- Implementation detail
- Test result and failure triage
- Evidence repository/detail/request/review
- Exception workflow
- Remediation board
- Policy register/editor/approval
- Training and acknowledgements

### 24.5 Governance and risk

- Governance dashboard
- Objectives and metrics
- Committee and meeting records
- Decision register
- Risk dashboard/register/detail/assessment
- Treatment and acceptance
- Management review
- Internal audit
- Corrective action
- Improvement register

### 24.6 Actions and timeline

- My actions
- All actions
- Action detail
- Workstream
- Gantt
- Kanban
- Calendar
- Dependencies
- Milestones
- Delays
- Workload/capacity
- Escalations and recovery plans
- Recurring actions
- Baseline history

### 24.7 Third-party risk

- Vendor dashboard/intake/tiering
- Assessment templates
- Questionnaire builder/respondent portal
- Evidence exchange
- Document review
- Findings and risk decision
- Contract conditions
- Remediation and monitoring
- Reassessment and offboarding
- Export/share package

### 24.8 Privacy and framework workspaces

- ISO 27001 ISMS workspace
- GDPR privacy operations
- HIPAA safeguards and ePHI workspace
- HITRUST assessment workspace
- NIS2 governance and incident reporting

### 24.9 Resilience, incident and regulatory change

- BIA and critical services
- Dependency mapping
- Continuity/DR plans and exercises
- Incident lifecycle
- Breach assessment
- Regulatory source/change/impact/action

### 24.10 Assurance and external portals

- Audit portfolio/setup/readiness
- Auditor requests/evidence/sampling/findings/report
- Trust Centre builder and visitor portal
- Document requests
- Questionnaire response workspace
- Customer commitments
- Employee, engineer, executive, consultant, auditor and vendor portals

### 24.11 Administration

- Users, roles and permissions
- Delegation and absence coverage
- SSO/MFA
- Organisation settings and branding
- Languages
- Notifications
- Saved views
- Workflow/form builder
- Custom fields and templates
- API/webhooks
- Retention and residency
- Audit logs
- Billing and entitlements
- Support and export

---

## 25. Platform and administration requirements

- Multi-tenancy and tenant isolation
- Role-based and object-level access
- Segregation of duties
- Immutable event/audit log
- Document versioning and retention
- Workflow/approval engine
- Notification and escalation engine
- Timeline/dependency engine
- Search and saved views
- Connector SDK and reconciliation
- APIs and webhooks
- Data import/export
- Multilingual UI and content
- Data residency and lifecycle controls
- SSO, MFA and session security
- Backup and recovery
- Branding and entitlements
- Consultant/MSP multi-client administration
- Framework-pack and licensed-content management

---

## 26. Recommended product roadmap

### Phase 1: Guided compliance operating system

- Organisation and scope
- Standards, knowledge areas and common controls
- ISO 27001, GDPR and NIS2
- People, assets, applications, data and vendors
- Core connectors
- Policies
- Risks
- Controls, tests and evidence
- Actions, ownership and timeline
- Consultant review
- Audit readiness
- Scrollable customer dashboard

### Phase 2: Assurance and third parties

- Full TPRM and vendor portal
- Shared questionnaires
- Audit workspace
- Trust Centre
- Customer questionnaire automation
- HIPAA
- Privacy operations
- Business continuity and incident workflows

### Phase 3: Advanced regulated assurance

- HITRUST integration and assessment support
- Regulatory change
- Multi-entity governance
- Advanced audit planning
- Risk aggregation and quantitative risk
- Advanced Board reporting
- Customer commitments
- Configurable workflow/form builder

### Recommended engineering order

1. Organisational object model
2. Standards and requirements library
3. Knowledge areas and common-control library
4. Framework mapping/versioning
5. Scope and applicability
6. Shared registers
7. Customer implementation and ownership
8. Evidence, tests and validation
9. Consultant review
10. Timeline, dependencies and dashboard aggregation
11. Risk, policy and governance
12. Framework-specific workspaces
13. Audit
14. TPRM
15. Trust Centre and customer assurance
16. Evidence-grounded AI assistance

---

## 27. Definition of product success

The product succeeds when:

- Customers can complete their responsibilities without learning framework terminology.
- Consultants spend time on interpretation and judgement rather than chasing incomplete files.
- Engineers receive concrete configuration tasks with automated verification.
- Auditors receive traceable, period-correct and immutable evidence.
- A common implementation is reused across multiple frameworks.
- Blank templates and irrelevant uploads do not create false completion.
- Planned, forecast and actual programme dates remain transparent.
- Owners, blockers, causes and downstream delay impacts are visible.
- The dashboard tells each user what changed and what to do next.
- AI outputs remain sourced, scoped and human-governed.
- Adding a framework clearly shows reused controls and genuinely new work.
- The platform remains usable for a small customer without becoming restrictive for an experienced consultant.

The intended outcome is not a simplified audit. It is a clear, verifiable and professionally governed journey from business action to audit evidence.

---

## 28. Truth, provenance, time and scope

The product must distinguish assertion, observation, evidence, professional interpretation and independent conclusion. If these are collapsed into a single status, the platform can display stale assumptions as facts.

### 28.1 Information types

| Information type | Example | Default authority |
|---|---|---|
| Customer assertion | “All employees use MFA.” | Unverified until corroborated |
| System observation | Entra reports that 84 of 86 users use MFA. | Machine-observed within connector scope |
| Uploaded evidence | MFA configuration export | Evidence subject to validation |
| Consultant conclusion | Two accounts require remediation. | Professional readiness view |
| Executive attestation | CISO accepts the temporary exception. | Authorised organisational decision |
| Auditor conclusion | Control was ineffective during the audit period. | Independent assessment conclusion |
| AI inference | Document appears to be an incomplete template. | Advisory until reviewed |

The application may compare these types, but it must never silently merge them.

### 28.2 Evidence envelope

Every material record carries provenance metadata:

```text
Record
├── Statement or observed value
├── Source and source type
├── Author or collector
├── Collection method
├── Occurrence timestamp
├── Observation timestamp
├── Record timestamp
├── Effective-from and effective-to dates
├── Scope
├── Confidence
├── Verification status
├── Reviewer
├── Related evidence
├── Superseded record
└── Immutable history
```

### 28.3 “Why does the system believe this?”

Every status supports an explanation:

```text
Status
Two users do not have MFA.

Sources
• Microsoft Entra ID — synchronised 09 Aug, 14:22
• HR employee register — synchronised 09 Aug, 13:58

Population
• 86 active employees
• 4 service accounts excluded
• 7 contractors assessed separately

Result
• 84 compliant
• 2 need attention

[View affected users] [Dispute result] [Ask consultant]
```

### 28.4 Authoritative source by attribute

| Information | Default authoritative source |
|---|---|
| Employment status and manager | HRIS |
| Account activity and configuration | Identity/application system |
| Device encryption and management | MDM |
| Endpoint protection | EDR |
| Vulnerability state | Vulnerability scanner |
| Repository protections | Source-control platform |
| Application owner | Approved application register |
| Vendor contract dates | Contract/procurement system |
| Risk acceptance | Approved GRC decision |
| Audit conclusion | Auditor-owned assessment record |

Customers may configure source precedence, but each change requires a reason, approver, effective date and history.

### 28.5 Reconciliation cases

When sources disagree, create a reconciliation case rather than unrelated failures:

```text
CONFLICT: Ravi Kumar

HRIS
Employment ended 3 August.

Entra ID
Account remains active.

Application owner
Ravi is continuing as a contractor.

Required decision
○ Offboard completely
○ Convert to contractor
○ Correct HR termination date
○ Approve temporary exception

Owner: HR Manager
Consultant review: Required
Due: Today
```

### 28.6 Temporal model

The platform preserves at least five different time concepts:

| Time | Meaning |
|---|---|
| Occurred at | When the real-world event happened |
| Effective from/to | Period for which the state applied |
| Observed at | When a source or connector detected it |
| Recorded at | When it entered GRC |
| Reviewed at | When a person verified it |

Example:

```text
Employee termination

Occurred:         03 Aug, 17:00
Observed:         04 Aug, 08:00
Account removed:  06 Aug, 14:00
Recorded:         06 Aug, 14:05
Reviewed:         07 Aug, 10:30

Revocation delay: 45 hours
Required target:  24 hours
Conclusion:       Control deviation
```

### 28.7 Historical state

The system must answer, “What was the control state during the audit period?” rather than only “What is the state today?”

```text
MFA CONTROL HISTORY

01 Jan–14 Mar    Effective
15 Mar–18 Mar    Ineffective: two accounts excluded incorrectly
19 Mar–30 Jun    Effective
01 Jul–05 Jul    Approved temporary exception
06 Jul–Present   Effective
```

Current green status never removes historical deviation.

### 28.8 Immutable snapshots

Snapshots are created for:

- Audit periods
- Management reviews
- Risk approvals
- Vendor decisions
- Certifications
- Regulatory submissions
- Customer assurance packages

A snapshot freezes scope, control version, implementation, tests, evidence references, exceptions, review decisions and requirement mappings. Live operation continues without altering the snapshot.

### 28.9 Scope graph

```text
Organisation
├── PRVIS GmbH
│   ├── Product: GRC Platform
│   │   ├── Production AWS
│   │   ├── GitHub repositories
│   │   ├── Engineering team
│   │   └── Critical vendors
│   └── Product: XDR Platform
└── PRVIS India
    └── Support operations
```

A programme selects nodes from this graph and records exclusions:

```text
ISO 27001 scope
├── PRVIS GmbH
├── GRC Platform
├── Engineering and Operations
├── Production AWS
└── Supporting vendors

Excluded
├── XDR Platform — separately governed service
└── PRVIS India — no responsibility for scoped service
```

### 28.10 Control inheritance and shared responsibility

| Implementation relationship | Example |
|---|---|
| Corporate inherited | Corporate HR performs BGV |
| Product-specific | GRC engineering performs peer review |
| Shared service | Central IT manages endpoints |
| Provider inherited | AWS provides physical data-centre controls |
| Customer responsibility | Customer configures its SSO |
| Joint/shared | Customer configures backups; cloud provider operates storage |

### 28.11 Scope-change workflow

```text
New AWS account discovered
        ↓
Is it related to an in-scope product?
        ↓ Yes
Add to proposed scope
        ↓
Run applicable tests
        ↓
Identify control and evidence gaps
        ↓
Consultant/customer approval
        ↓
Update programme forecast
```

The UI explains the impact: “Adding this account introduces seven resources, activates four tests and creates two remediation actions. No new common controls are required.”

### 28.12 Truth and history side panel

```text
TRUTH & HISTORY

Current value
MFA: Not enabled

Source
Microsoft Entra ID

Observed
09 Aug, 14:22

Applies to
Production workforce

Confidence
High

Conflict
Customer previously marked complete

History
3 previous states

[View sources] [View history] [Dispute]
```

---

## 29. Authorization, permissions and segregation of duties

The recommended permission model is lightweight but fine-grained:

> Role presets for usability + relationship-based access for precision + a small number of contextual rules for sensitive actions.

Authentication is performed by an identity provider such as Keycloak. Object-level authorization uses a relationship model compatible with OpenFGA or an equivalent Zanzibar-style service. Database tenant controls provide defence in depth.

### 29.1 Customer-visible role presets

| Customer role | Intended authority |
|---|---|
| Organisation Administrator | Organisation setup, users, integrations and configuration |
| Programme Manager | Operate selected compliance programmes |
| Control Owner | Own and attest assigned controls |
| Contributor | Complete assigned actions and provide evidence |
| Engineer | Implement and verify assigned technical controls |
| Executive Approver | Approve policies, scope, objectives, exceptions and risks within authority |
| Employee | Complete training, acknowledgements and personal tasks |
| Read-only Executive | View dashboards, risks, decisions and reports |

| External role | Intended authority |
|---|---|
| Lead Consultant | Advise and review agreed programmes |
| Consultant Contributor | Work on assigned areas |
| Auditor | Assess a defined audit scope and frozen snapshot |
| Vendor Respondent | Complete the vendor’s assigned assessment |
| Customer/Prospect | Access approved Trust Centre material |
| Support Operator | Time-limited diagnostic access |
| Platform Administrator | Operate platform without standing customer-content access |

### 29.2 Assignment interface

```text
Invite user

Email                 [ priya@example.com                 ]
Organisation          [ PRVIS GmbH                     ▾ ]
Default role          [ Compliance Manager             ▾ ]

Access
○ Entire organisation
● Selected programmes
○ Selected workstreams
○ Assigned actions only

Programmes
☑ ISO 27001
☑ GDPR
☐ HITRUST

Additional authority
☑ Submit evidence
☑ Request consultant review
☐ Approve policies
☐ Accept risks
☐ Manage users

Access expires         [ Never                         ▾ ]

[Cancel] [Send invitation]
```

### 29.3 Relationship model

```text
Priya is programme_manager of ISO27001-2026
ISO27001-2026 belongs to PRVIS-GmbH
Control-17 belongs to ISO27001-2026
Evidence-42 belongs to Control-17
```

The application derives view, edit, assignment and submission permissions from those relationships.

### 29.4 Object hierarchy

```text
Platform
└── Partner / consulting organisation
    └── Customer organisation
        └── Legal entity
            ├── Programme
            │   ├── Workstream
            │   │   ├── Control implementation
            │   │   ├── Action
            │   │   └── Evidence
            │   └── Audit
            ├── Vendor
            ├── Risk
            ├── Policy
            └── Incident
```

Core relationships are Member, Administrator, Owner, Contributor, Reviewer, Approver, Assessor and Viewer. Special relationships include Assigned Consultant, Assigned Auditor, Vendor Respondent, Blocking Party, Delegate and Service/AI Agent.

Computed permissions are View, Create, Edit, Assign, Submit, Review, Approve, Assess, Share, Export and Administer.

### 29.5 Permission resolution example

```text
Can Priya approve Risk-247?

1. Active organisation member?                         Yes
2. Can view owning legal entity?                       Yes
3. Authorised risk approver?                           Yes
4. Did she assess the risk herself?                    Yes
5. Does segregation of duties prohibit self-approval? Yes

Decision: DENY
Reason: Risk acceptance requires an independent authorised approver.
```

The UI returns the reason rather than a generic access-denied page.

### 29.6 Fixed segregation-of-duties safeguards

| Activity | Restriction |
|---|---|
| Evidence | Submitter cannot consultant-verify their own evidence |
| Risk | Assessor cannot approve their own risk acceptance |
| Policy | Author cannot be sole final approver |
| Audit | Customer and consultant cannot alter auditor conclusions |
| Finding | Action owner cannot independently close an audit finding |
| Exception | Requester cannot be the only approver |
| Vendor | Business requester cannot solely approve a critical vendor |
| User administration | User cannot grant themselves elevated authority |
| Timeline | Action owner cannot erase the approved baseline |
| Connector | Connector administrator cannot conceal failed-test history |

Small organisations can use a documented constrained override with executive approval, consultant review, complete logging and a short expiry.

### 29.7 Object-level assignment

An engineer assigned a device-encryption action sees the relevant device identifiers, remediation instructions, test result and implementation guidance, but not employee BGV records, commercial vendor contracts, executive risk discussions or unrelated audit evidence.

### 29.8 Consultant engagement

```text
Consulting firm: Secure Advisory GmbH
Customer:        PRVIS GmbH
Programmes:      ISO 27001, NIS2
Authority:       Review and advise
Effective:       01 Aug–31 Dec 2026
Data access:     Relevant controls and evidence
Restrictions:    No user administration
                 No final executive approval
                 No auditor conclusions
```

The consulting firm may assign its employees within the engagement but cannot extend its own scope.

### 29.9 Auditor access

Auditors may view the audit scope and frozen evidence, request additional evidence, select samples, record workpapers, create findings and record conclusions. They may not implement controls, rewrite customer evidence, approve policies, accept customer risk or delete history. Access becomes read-only or expires after completion.

### 29.10 Vendor isolation

A vendor respondent sees only its profile, questionnaire, delegated questions, uploads, clarification messages, shared findings and assigned remediation. It cannot see internal risk scores, other vendors, private consultant notes or customer risk discussions unless explicitly shared.

### 29.11 Executive authority

Executive capability is specific rather than universal. The CEO may approve organisational scope and management review; the CTO may approve technical risks within threshold; the DPO may approve DPIAs and privacy assessments.

### 29.12 Contextual rules

Only a small set of stable conditions is used:

- Engagement is active.
- Delegation has not expired.
- User is operating in the selected organisation context.
- Audit is in the appropriate phase.
- Evidence belongs to the permitted snapshot.
- Step-up MFA has been completed.
- Data classification permits access.
- Risk value is within approval authority.
- User is not approving their own work.

### 29.13 Step-up approval

Require recent MFA for accepting high/critical risk, changing scope, approving major exceptions, exporting audit packages, granting external access, publishing Trust Centre documents, changing connector credentials and destructive bulk actions.

### 29.14 Delegation and absence coverage

```text
Delegation

From                 Priya Sharma
To                   Ahmed Khan
Authority             Complete and submit actions
Scope                 ISO 27001 / Technology
Effective             12–20 August
Can approve           No
Can re-delegate       No
Reason                Annual leave
```

Delegation does not silently transfer risk acceptance, policy approval or auditor authority.

### 29.15 AI and machine identities

AI and service agents receive their own identities and explicit relationships. Each action records agent version, human principal, input scope, sources accessed, output and human approval. AI does not receive standing superuser authority.

### 29.16 Access reviews

Review campaigns cover membership, programme roles, privileged authority, consultants, auditors, vendor respondents, delegations, service accounts and AI agents. Decisions include retain, reduce, revoke, reassign, extend with expiry and investigate. Every change becomes evidence.

### 29.17 Technical implementation boundary

Use the identity provider for authentication and core identity claims, a relationship authorization service for object inheritance, and tenant/database controls for defence in depth. Keep sensitive SoD rules in a small reviewed policy module. Do not permit arbitrary customer-authored authorization code in the first release.

---

## 30. Workflow engine and object state machines

The product uses one shared workflow engine with reusable transition patterns and small, explicit state models per object type. Avoid a heavyweight general-purpose BPMN designer in the initial product.

### 30.1 Separate stage, outcome, health and verification

| Dimension | Example |
|---|---|
| Stage | Consultant review |
| Outcome | Changes required |
| Health | Three days overdue |
| Verification | Automated validation failed |

This prevents state explosion such as `consultant-review-overdue-validation-failed`.

### 30.2 Universal transition definition

```text
Transition
├── Current state
├── Target state
├── Authorised actor
├── Preconditions
├── Required fields
├── Automated validations
├── Approval requirements
├── Resulting actions
├── Notifications
├── Timeline effects
└── Immutable transition event
```

### 30.3 Action lifecycle

```text
Proposed → Planned → Assigned → In progress
                               ├── Blocked
                               ├── Waiting for review
                               └── Waiting for external party
                                      ↓
                               Submitted for completion
                               ├── Changes requested
                               └── Verified complete → Closed
                                                        ├── Reopened
                                                        └── Cancelled
```

Rules include scope/target definition before planning, owner assignment before work, structured blocker details, evidence before submission, independent validation before closure and impact assessment before cancellation.

### 30.4 Evidence lifecycle

```text
Expected → Collecting → Draft → Submitted → Automated validation
                                      ├── Failed → Draft
                                      └── Passed → Consultant review
                                                     ├── Changes requested → Draft
                                                     └── Consultant verified
                                                            ↓
                                                       Auditor review
                                                       ├── Accepted
                                                       ├── Rejected
                                                       └── Exception raised

Accepted → Expires / Superseded / Retained in audit snapshot
```

Consultant verification means suitable for submission; auditor acceptance remains an independent conclusion.

### 30.5 Control lifecycle

```text
Library control
   ↓
Proposed for programme
   ↓
Applicability review ──→ Not applicable → Approval → Periodic review
   ↓ Applicable
Designing → Designed → Implementing → Implemented → Operating → Tested
                                                              ├── Effective
                                                              ├── Partially effective
                                                              ├── Ineffective
                                                              └── Not tested
```

Applicability, design, implementation, operation, latest test, evidence freshness, consultant view and auditor conclusion remain separate dimensions.

### 30.6 Risk lifecycle

```text
Identified → Triaged → Assessment → Assessed → Treatment decision
                                               ├── Mitigate
                                               ├── Avoid
                                               ├── Transfer
                                               └── Accept → Approval
                                                           ↓
Treatment active → Monitoring → Improve / Stable / Worsen / Tolerance breach
                                      ↓
                                Close or reassess
```

Risk acceptance always has authorised approval, expiry and review.

### 30.7 Policy lifecycle

```text
Need identified → Draft → Operational validation → Stakeholder review
                 ↑                                  ↓
                 └──────── Changes requested ──────┘
                                      ↓
                                  Approval
                                      ↓
                                  Published
                                      ↓
                             Acknowledgement active
                                      ↓
                                  Effective
                                      ↓
                              Periodic review
                              ├── Reaffirmed
                              ├── Revised
                              └── Retired
```

Operational validation checks that the policy describes reality. New versions never overwrite acknowledgements or audit evidence tied to old versions.

### 30.8 Exception lifecycle

```text
Requested → Applicability confirmed → Risk assessed
          → Compensating control reviewed → Approval
             ├── Rejected
             └── Approved → Active → Monitoring → Expiring
                                                   ├── Renew
                                                   ├── Remediate
                                                   └── Expire
```

Expiry reactivates underlying failures, reassesses controls and updates timeline/audit impact.

### 30.9 Vendor lifecycle

```text
Requested → Duplicate check → Business justification → Inherent-risk tiering
          → Due diligence → Evidence/clarification/findings
          → Risk decision
             ├── Approved
             ├── Conditionally approved
             ├── Rejected
             └── Risk accepted
          → Contracting → Onboarded → Monitoring → Reassessment
          → Offboarding → Data deletion/return verified → Closed
```

Conditional approval creates explicit conditions, owners, deadlines and escalation.

### 30.10 Questionnaire lifecycle

```text
Draft template → Published → Assessment generated → Sent
               → Responding / delegated / clarification / evidence
               → Submitted → Completeness check
                    ├── Returned incomplete
                    └── Analyst review → Findings → Remediation
                                          → Final review → Accepted and locked
```

Question state: Unanswered → Draft answer → Submitted → Clarification → Accepted.

### 30.11 Finding lifecycle

```text
Draft observation → Reviewer confirmation → Issued finding
                 → Management response → Corrective-action plan
                 → Remediation → Evidence submitted → Validation
                    ├── Insufficient → Remediation
                    └── Effective → Closed → Reopened on recurrence
```

An issued finding cannot be deleted by the customer. It may be disputed while the original remains.

### 30.12 Audit lifecycle and locking

```text
Proposed → Approved plan → Planning → Scope confirmed → Readiness
         → Fieldwork → Evidence and sampling → Draft findings
         → Management responses → Auditor conclusions → Report issued
         → Corrective-action monitoring → Closed
```

Planning data is editable; customer evidence becomes immutable at fieldwork submission; finding text is auditor-controlled; issued reports are locked; corrective actions remain operable.

### 30.13 Incident lifecycle

```text
Reported → Triage → Confirmed incident → Classification/severity
         → Containment → Investigation → Recovery
         → Legal/privacy assessment → Notifications
         → Root cause → Corrective actions → Closure and lessons learned
```

Occurrence, discovery, reportability and regulatory deadlines are maintained separately.

### 30.14 Framework-change lifecycle

```text
Change detected → Content review → Interpretation → Mapping impact
                → Customer applicability → Preview → Approval
                → Published into programme → Actions → Verified completion
```

Framework updates never silently alter programme readiness.

### 30.15 Transition event

Each transition records object, old/new state, actor and authority, timestamp, reason, required inputs, validation result, approval, evidence, resulting actions, notifications and timeline impact. These events power the immutable audit log and “What happened while I was away?”

### 30.16 Lightweight configuration

Administrators may configure required fields, validation rules, reviewer role, escalation timing, notification and safe follow-up actions. Fixed SoD safeguards and auditor independence cannot be weakened.

### 30.17 Safe automation boundaries

Automations may create reconciliation issues, reopen actions after failed tests, request expiring evidence, start offboarding, initiate vendor due diligence, reactivate expired exceptions and calculate delay propagation.

Automations do not autonomously accept risk, approve scope, complete professional review, close findings, issue auditor conclusions or determine legal applicability.

---

## 31. Control assessment, populations and sampling

The assessment model moves the product from “a control exists” to a defensible conclusion about design, implementation and operation. It follows the general examine/interview/test structure used by NIST SP 800-53A while allowing framework- and auditor-specific tailoring.

### 31.1 Assessment dimensions

| Dimension | Question |
|---|---|
| Design | Would the implementation achieve the intended objective? |
| Implementation | Has the designed control actually been put in place? |
| Operation | Did the control operate consistently during the assessment period? |

Example:

```text
Control
Access is removed within 24 hours of termination.

Design
✓ HR termination initiates an IT offboarding workflow.
✓ Target is 24 hours.
✓ IT owns the action.
Conclusion: Adequately designed

Implementation
✓ HRIS and Entra are connected.
✓ Workflow is active.
✓ Responsible team is trained.
Conclusion: Implemented

Operation
Population: 17 leavers
Tested:     17
Compliant:  15
Exceptions: 2
Conclusion: Operating with deviations
```

A policy may demonstrate design intent but normally cannot, by itself, prove operation.

### 31.2 Assessment record

```text
Assessment
├── Control and implementation
├── Objective
├── Scope
├── Assessment period
├── Assessor and reviewer
├── Required independence
├── Method
├── Depth and coverage
├── Population
├── Samples
├── Evidence
├── Procedures performed
├── Deviations
├── Limitations
├── Conclusion and rationale
└── Immutable history
```

### 31.3 Assessment methods

**Examine:** policies, procedures, configurations, records, tickets, contracts, reports, minutes, exercises, logs and connected data.  
**Interview:** responsibilities, actual practices, understanding, escalation and inconsistencies.  
**Test:** re-perform configurations, sample approvals, compare HR and identity data, restore backups, inspect access or execute exercises.

A privileged-access assessment may examine policy and inventory, interview the infrastructure owner and test administrator MFA, approvals and review decisions.

### 31.4 Depth and coverage

| Depth | Meaning |
|---|---|
| Basic | High-level inspection for obvious presence |
| Focused | Review critical attributes with limited re-performance |
| Detailed | Complete procedure, corroboration and deviation analysis |

| Coverage | Meaning |
|---|---|
| Narrow | One implementation, location or business unit |
| Representative | Selected implementations representing scope |
| Comprehensive | All relevant implementations/resources |

The consultant recommends depth and coverage. The auditor owns the final audit procedure.

### 31.5 Evidence-quality attributes

- Relevance
- Reliability
- Completeness
- Accuracy
- Period coverage
- Scope
- Authenticity
- Independence
- Reproducibility
- Freshness

General reliability order, subject to context:

```text
Independent external evidence
        ↓
System-generated evidence collected directly
        ↓
System-generated customer export
        ↓
Approved operational records
        ↓
Customer-created documents
        ↓
Screenshots
        ↓
Unsupported verbal assertion
```

### 31.6 Population definition

Sampling is blocked until the population is defined and its completeness addressed.

```text
Population

Control
Terminated-user access revocation

Period
01 Jan–30 Jun 2026

Definition
All employees and contractors whose relationship ended during the
period and who held system access.

Sources
• Workday termination records
• Contractor register
• Entra ID accounts
• Application-access register

Population size
34

Excluded
2 records: duplicate HR record; candidate who never started

Completeness
Workday reconciled against payroll and Entra.

Approved by
HR owner and assessor
```

### 31.7 Population workbench

```text
┌────────────────────────────────────────────────────────────────────────────────────────────────────────────┐
│ POPULATION: EMPLOYEE OFFBOARDING                         Period: 01 Jan–30 Jun 2026                       │
├──────────────────────┬──────────────────────────────────────────────────────────┬──────────────────────────┤
│ POPULATION           │ 34 RECORDS                                               │ COMPLETENESS             │
│                      │                                                          │                          │
│ › Definition         │ Source [All ▾] Entity [All ▾] Result [All ▾]             │ Workday records       34 │
│ › Sources            │                                                          │ Contractor register    6 │
│ › Reconciliation     │ Person       End date   Disabled       Result            │ Duplicates removed     2 │
│ › Exclusions         │ Ravi K.      03 Feb     03 Feb +2h     Pass              │ Final population      34 │
│ › Sample             │ Ananya S.    19 Mar     21 Mar +38h    Fail              │                          │
│ › Deviations         │ John D.      21 Apr     21 Apr +4h     Pass              │ Reconciled with          │
│                      │                                                          │ ✓ Payroll                │
│                      │                                                          │ ✓ Entra ID               │
│                      │ [Export population] [Generate sample]                    │ [Approve completeness]   │
└──────────────────────┴──────────────────────────────────────────────────────────┴──────────────────────────┘
```

### 31.8 Sample-selection methods

| Method | Appropriate use |
|---|---|
| 100% | Small population, critical items or reliable automation |
| Simple random | Every unit has equal selection opportunity |
| Systematic | Every nth item after random start |
| Stratified | Separate privileged, high-risk and normal populations |
| Risk-directed | Select unusual or high-risk items deliberately |
| Haphazard/manual | Assessor selection without statistical structure |
| Hybrid | Random sample plus targeted high-risk units |

Targeted selection must never be labelled random.

### 31.9 Sample-size judgement

The product does not enforce a universal sample-size table. It considers population size, control frequency, risk, expected and tolerable deviation, desired reliance, evidence type, automation, previous results and assessor methodology. The recommendation remains advisory; the assessor records the decision and rationale.

### 31.10 Reproducible sample generation

Store the frozen population, population hash, method, parameters, random seed, selected units, timestamp, selector and replacements.

```text
Generate sample

Population              34 offboarding events
Method                  Stratified

Privileged users        Test 100%       4 records
Standard employees      Random         10 of 24
Contractors             Random          3 of 6

Include unusual items
☑ Terminations outside working hours
☑ Privileged-access holders

[Preview] [Freeze sample]
```

Customers cannot regenerate repeatedly to obtain a favourable selection.

### 31.11 Separate assurance layers

| Sample | Purpose |
|---|---|
| Customer self-test | Identify and remediate weaknesses |
| Consultant readiness sample | Estimate audit readiness |
| Internal-audit sample | Independent organisational assurance |
| External-auditor sample | Independent engagement procedure |

A consultant sample never replaces auditor selection.

### 31.12 Automated 100% tests

Even where connectors test all visible resources, the system must establish population completeness, connector coverage, API permissions, test logic, data freshness, exclusions and false-positive/negative handling. A current scan does not prove six months of historical operation.

### 31.13 Deviation record

```text
Deviation
├── Sample item
├── Expected condition
├── Observed condition
├── Occurrence and duration
├── Cause
├── Risk/impact
├── Isolated or systemic assessment
├── Compensating control
├── Remediation
├── Related incident
├── Additional testing
└── Assessor disposition
```

Classifications include documentation, timing, approval, configuration, population, control failure, evidence limitation and scope limitation.

### 31.14 Deviation response

```text
Deviation detected
      ↓
Validate that it is genuine
      ↓
Understand cause and impact
      ↓
Determine isolated or systemic
      ↓
Inspect compensating controls
      ↓
Expand testing if required
      ↓
Create finding/action
      ↓
Reach updated conclusion
```

### 31.15 Controlled conclusions

| Conclusion | Meaning |
|---|---|
| Effective | Designed, implemented and operated as expected |
| Effective with isolated deviation | Limited exception not indicating general failure |
| Partially effective | Objective achieved inconsistently or partially |
| Ineffective | Control did not reliably achieve its objective |
| Not implemented | Required implementation does not exist |
| Not applicable | Approved applicability decision |
| Unable to conclude | Evidence/scope limitation prevents conclusion |
| Not assessed | No assessment performed |

Multiple assurance layers coexist rather than overwrite one another.

### 31.16 Procedure template

```text
Objective
Determine whether access is approved before provisioning and reviewed.

Design
• Examine policy and procedure.
• Confirm roles, frequency and scope.
• Interview access owner.

Implementation
• Verify workflow exists.
• Inspect approval routing.
• Confirm application population.

Operation
• Obtain complete request population.
• Select approved sample.
• Inspect requester, approver, date and granted role.
• Compare actual access to approved request.
• Record deviations.

Expected evidence
• Access request
• Approval record
• Provisioning record
• Access-review output
```

### 31.17 Audit-package output

Export control, implementation, objective, scope, period, procedure, population completeness, sampling, evidence index, results, deviations, additional work, conclusion, rationale, approvals, hashes and timestamps. The auditor may reject, tailor or replace the proposed procedure.

---

## 32. Compliance Calendar, recurrence and reminders

The Compliance Calendar is a native GRC feature. The GRC remains authoritative; Outlook, Google Calendar and Apple Calendar are optional presentation and meeting channels.

### 32.1 Architecture

```text
Actions ─┐
Audits ──┤
Vendors ─┼──> Calendar and Recurrence Engine
Risks ───┤            ├──> Built-in GRC Calendar
Policies ┘            ├──> Reminder/Notification Engine
                      ├──> Private ICS Feed
                      └──> Google/Microsoft Connectors
```

### 32.2 Integration levels

**Universal subscription:** a private iCalendar/ICS URL usable by Outlook, Google and Apple calendars. It is lightweight and read-only, but provider refresh may be delayed.  
**Connected calendar:** OAuth connection to Microsoft 365 or Google for near-real-time event creation/update, invitations, RSVP, reminders and selected two-way changes.

### 32.3 Authoritative boundary

| External action | GRC behaviour |
|---|---|
| Delete calendar event | Obligation remains; event restored or conflict flagged |
| Change meeting time | Proposed or authorised reschedule |
| Decline invitation | Attendance updated |
| Mark external event complete | No compliance completion inferred |
| Complete action in GRC | External display updates per preference |

### 32.4 Built-in views

- Month, week and agenda
- Programme timeline
- My calendar
- Team calendar
- Audit calendar
- Governance calendar
- Vendor calendar
- Recurring activities
- Unscheduled work

Calendar feeds can be filtered to My Actions, Programme Milestones, Meetings, Team Actions, Vendor Reviews, Governance, Audit, Evidence Renewals, Policies and Training.

### 32.5 First-time implementation calendar

Example events:

```text
12 Aug     Programme kick-off
14 Aug     Scope workshop
19 Aug     Connector setup complete
22 Aug     Personnel inventory confirmed
29 Aug     Technology inventory confirmed
05 Sep     Risk-assessment workshop
12 Sep     Control-implementation target
18 Sep     Evidence-readiness review
22 Sep     Internal audit begins
29 Sep     Corrective actions due
04 Oct     Management review
08 Oct     Auditor introduction
15 Oct     Certification-audit kick-off
15–18 Oct  Stage 1 activities
04 Nov     Stage 2 audit
```

### 32.6 Maintenance calendar

Recurring activities include access reviews, vendor reassessments, policy/risk reviews, security committee, management review, internal audit, tabletop, backup/DR tests, training, evidence renewal, certification surveillance, contract/DPA/BAA review, DPIA review, regulatory reporting, exception expiry and risk-acceptance expiry.

### 32.7 Recurrence model

```text
Recurring activity

Activity               Quarterly privileged-access review
Frequency              Every three months
Scheduling rule        First Monday of quarter
Lead time              14 days
Preparation starts     21 days before meeting
Escalate if unassigned 10 days before due date
Owner                  Head of Infrastructure
Reviewer               Security Manager
Approver               CISO
Evidence               Completed review and revocations
Frameworks             ISO 27001, NIS2, HIPAA
```

Support fixed dates, interval schedules, nth weekday, first/last business day, dependency-relative dates, expiry-relative dates, lifecycle-triggered activities, fiscal years, regional holidays, time zones, pause/resume and occurrence limits.

### 32.8 Individual occurrences

```text
Quarterly access-review definition
├── Q1 occurrence — Completed
├── Q2 occurrence — Completed with deviations
├── Q3 occurrence — In progress
└── Q4 occurrence — Scheduled
```

Changing the recurring definition never rewrites completed history.

### 32.9 Reminder channels

- In-product
- Email
- Calendar
- Slack
- Microsoft Teams
- Daily/weekly digest
- Escalation notification

Example normal cadence: 14 days, three days, due day and two days overdue. Critical activities may use 30, 14 and seven days, then daily overdue escalation.

### 32.10 Escalation hierarchy

```text
Performer
    ↓ if unacknowledged
Accountable owner
    ↓ if programme impact
Programme manager
    ↓ if risk/audit threshold breached
Executive or consultant
```

Executives are not notified for every late upload.

### 32.11 Event types

- Deadline
- Milestone
- Meeting
- Preparation block
- Expiry/renewal
- Triggered regulatory event

Meeting templates cover consultant kick-off, scope workshop, engineering workshop, risk workshop, readiness review, internal-audit opening/interviews, management review, auditor introduction, audit kick-off and closing meeting.

### 32.12 Calendar-event privacy

External descriptions contain safe summary, owner, date, status and secure deep link. They do not contain evidence, sensitive personal information, detailed risk findings or secret data.

### 32.13 Server-side components

```text
calendar_event
recurrence_rule
event_attendee
event_reminder
event_dependency
calendar_subscription
calendar_connection
external_event_mapping
calendar_sync_log
```

A background worker generates occurrences, assigns current owners, creates preparation tasks, sends reminders, applies working calendars and updates external feeds. A notification queue isolates email/provider failures from core GRC operation.

### 32.14 Private ICS feed

Each user/calendar has a unique private token that can be rotated or revoked. Feeds include stable event IDs, safe descriptions, update timestamps and secure links. Former users and expired consultants stop receiving updated events.

### 32.15 Direct Google/Microsoft sync

Store GRC event ID, provider, external calendar/event ID, last GRC version, last provider sync and sync health. Incoming webhooks may update RSVP or propose rescheduling but cannot complete compliance actions.

### 32.16 Timeline interaction

```text
Timeline milestone moved
        ↓
Calendar impact calculated
        ↓
Affected owners notified
        ↓
Connected events updated
        ↓
Meeting conflicts identified
```

### 32.17 Ownership changes

Future occurrences move to the new owner; historical occurrences retain original ownership. External invitations update, former owners are removed from future events, and new owners receive transition summaries.

### 32.18 Completion rules

Meeting attendance proves scheduling/participation, not control completion. A tabletop meeting still requires participants, decisions, observations, corrective actions, validation and consultant review.

### 32.19 Calendar security

- Private per-user subscription URLs
- Rotation/revocation
- Least-privilege OAuth
- Encrypted tokens
- No evidence attachments
- Role-filtered feeds
- External engagement expiry
- Export/sync audit logs
- Data-residency and retention enforcement

### 32.20 Delivery plan

Release 1: native calendar, recurrence engine, email/in-app reminders, private ICS, filters and secure links.  
Release 2: Microsoft/Google connections, invitations, RSVP, Teams/Meet links and near-real-time sync.  
Release 3: availability-aware scheduling, conflict detection, automated preparation, note/action extraction and optional CalDAV.

---

## 33. Obligations, commitments and conflicts

Requirements arise from laws, standards, contracts, SLAs, internal policy, Board decisions, customer questionnaires and regulatory/audit outcomes. The product requires an obligation layer above common controls.

### 33.1 Sources

```text
Obligation sources
├── Laws and regulations
├── Standards and certifications
├── Customer contracts, DPAs, BAAs and SLAs
├── Security questionnaires and sales commitments
├── Supplier contracts and subprocessor agreements
├── Policies, Board decisions and risk acceptances
└── Regulatory orders, audit findings and corrective commitments
```

### 33.2 Obligation-to-control relationship

```text
Obligation
Notify Customer A of an incident within 24 hours.
        ↓
Common control
Security incident notification management
        ↓
Implementation
Legal and Security assess and notify through the incident workflow.
        ↓
Test
Inspect reportable incidents and notification timestamps.
        ↓
Evidence
Decision, approved communication and delivery confirmation.
```

### 33.3 Obligation record

```text
Obligation
├── Source document and clause
├── Source type and jurisdiction
├── Counterparty
├── Legal entity and product/service
├── Trigger
├── Required action
├── Responsible party
├── Deadline/frequency
├── Exceptions
├── Effective and expiry dates
├── Approved interpretation
├── Mapped controls and evidence
├── Owner and approver
├── Legal/consultant reviewer
└── Version history
```

### 33.4 Lifecycle

```text
Source discovered → Candidate obligation extracted → Interpretation
                 → Applicability review
                    ├── Not applicable
                    └── Applicable → Map to control/process → Assign owner
                                    → Operationalise → Monitor/test
                                    → Review on change/renewal
                                    → Supersede or retire
```

AI may extract candidates; authorised Legal/consultant reviewers approve interpretation.

### 33.5 Contract ingestion

Classify candidate clauses as security, privacy, availability, notification, audit rights, data location, retention/deletion, subprocessors, vulnerability management, insurance or certification. Each extraction shows source text, proposed trigger, deadline, scope, confidence and review controls.

### 33.6 Questionnaire commitments

Before submission, compare proposed answers with policy and operation. If Sales proposes “critical vulnerabilities close within seven days” while policy says 30 days and median performance is 18 days, the product requires correction, improvement commitment, exception or executive escalation.

### 33.7 Conflict types

| Conflict | Example |
|---|---|
| Deadline | Contract says 24 hours; process says 72 |
| Retention | Legal retention versus customer deletion |
| Scope | Contract covers all services; certification covers one product |
| Technical | Required cipher unsupported by legacy system |
| Responsibility | Contract assigns supplier responsibility incorrectly |
| Jurisdiction | Regional transfer requirements differ |
| Policy | Published policy exceeds actual operation |
| Evidence | Customer requests evidence that cannot be disclosed |
| Availability | SLA exceeds recovery capability |
| Approval | Sources require different authorities |

### 33.8 Strictest-compatible rule

Where compatible, adopt the most demanding implementation: a 24-hour notification process can satisfy 24-, 48- and 72-hour commitments. Where requirements conflict—such as deletion versus legal retention—the product requires legal interpretation and a scoped resolution, not blind numeric comparison.

### 33.9 Resolution order

The workflow considers applicable law/regulation, regulatory/court orders, contracts, standards, approved policy, questionnaires/sales assertions and informal practice. This is a decision aid, not an automatic universal hierarchy.

### 33.10 Conflict-resolution workflow

```text
Conflict detected
      ↓
Confirm source and applicability
      ↓
Can one implementation satisfy both?
  ├── Yes → Adopt combined/strictest implementation
  └── No  → Legal/consultant interpretation
             ↓
             Contract amendment / customer-specific process /
             legal hold / technical remediation / risk decision /
             stop processing / executive escalation
             ↓
             Approve, operationalise and retain rationale
```

### 33.11 Trigger-based obligations

New subprocessors, incidents, regulatory changes, acquisitions or service changes can activate obligations and calendar deadlines. A new subprocessor may require risk assessment, register update, customer notice, objection period, DPA and production-access approval.

### 33.12 Customer-specific overlays

One vulnerability control may have default 30-day remediation, seven days for Customer A systems and 72 hours for a government customer’s known-exploited vulnerabilities. The affected system/customer relationship determines the applicable target.

### 33.13 Pre-contract commitment review

```text
New obligations found          14
Already satisfied               9
Process changes required        3
Technical changes required      1
Cannot currently satisfy        1

Estimated impact
• 18 engineering hours
• 6 compliance hours
• 2 recurring activities
• 1 high-risk exception

[Approve] [Request contract change] [Escalate]
```

### 33.14 Fulfilment and calendar integration

Every active obligation shows implementation, owner, mapped controls, evidence, performance, upcoming dates, exceptions, affected customers/entities and source version. Calendar generation covers contract renewal, evidence delivery, certification expiry, pentest, DPA/BAA review, notification, data deletion and audit rights.

### 33.15 Change impact and external reporting

On contract renewal or regulation change, compare clauses, mappings, timeline targets and approval requirements. Generate controlled external commitment packages containing approved status/evidence while excluding internal legal advice.

---

## 34. Metrics, readiness, risk and forecasting

The product never reduces the programme to one opaque compliance percentage. It maintains separate, explainable measures.

### 34.1 Metric dimensions

| Measure | Question |
|---|---|
| Requirement coverage | Have applicable obligations been mapped? |
| Control design | Are controls adequately designed? |
| Implementation | Have controls been put in place? |
| Operating effectiveness | Did controls operate during the period? |
| Evidence readiness | Is valid evidence available? |
| Action delivery | Is planned work being completed? |
| Schedule health | Will milestones finish on time? |
| Risk position | Is residual risk within appetite? |
| Audit readiness | Could the programme enter assessment now? |
| Data confidence | How reliable and current is the result? |

Example:

```text
Implementation           92%
Operating effectiveness  71%
Evidence readiness       64%
Schedule health          At risk
Audit readiness          Not ready
```

### 34.2 Programme-health states

**On track:** forecast on/before target; no critical-path blocker; approvals scheduled safely; feasible recovery; sufficient confidence.  
**At risk:** substantial buffer consumed; recoverable critical-path delay; approaching latest safe date; dependency/resource uncertainty.  
**Off track:** forecast after target; unrecoverable blocker; insufficient evidence period; major unresolved finding or incomplete scope.  
**Insufficient information:** missing scope, owners, estimates, dependencies, connector data, evidence periods or audit date.

### 34.3 Health explanation

```text
PROGRAMME STATUS: AT RISK

Target audit date       30 September
Current forecast         8 October
Primary cause            PayrollPro assessment is 9 days late

Downstream impact
• Vendor milestone +9 days
• Internal audit +6 days
• Management review +4 days
• Certification audit +8 days

Recovery options
1. Escalate vendor by 12 August.
2. Perform temporary evidence-based review.
3. Exclude service if scope permits.
4. Accept schedule change.

Confidence: Medium — vendor response date is unconfirmed.
```

### 34.4 Schedule calculations

Store baseline, forecast, actual, remaining duration, dependencies, constraints and buffer.

```text
Start variance  = actual/forecast start  − baseline start
Finish variance = actual/forecast finish − baseline finish
```

Action delay and blocked time remain separate. Owner performance distinguishes external blockage from owner-caused delay.

### 34.5 Forecast calculation and confidence

```text
Forecast finish =
current/forecast start
+ remaining working duration
+ unresolved dependency delay
+ approved waiting periods
```

Use working calendars, holidays, time zones, owner availability, historical delivery, blockers, dependencies, review time and external uncertainty.

| Confidence | Conditions |
|---|---|
| High | Scope, owners, estimates and dependencies confirmed |
| Medium | Some estimates or external dates uncertain |
| Low | Missing dependencies, unresolved scope or stale progress |
| Unknown | Insufficient plan data |

### 34.6 Requirement coverage

```text
Requirement coverage =
applicable source requirements with approved control mappings
÷ total applicable requirements
```

Show unresolved applicability separately. Mapping coverage does not imply implementation.

### 34.7 Control design and implementation

Design outcomes: Adequate, Partially Adequate, Inadequate, Not Assessed, Not Applicable.  
Implementation: Not Started, Designed, Partially Implemented, Implemented, Verified Implemented.

Always split critical controls from other controls so high-volume low-impact completion cannot hide missing critical safeguards.

### 34.8 Operating effectiveness

Report only controls assessed for the relevant period:

```text
Applicable controls                    92
Assessed for operation                 68
Effective                              51
Effective with isolated deviation       8
Partially effective                     6
Ineffective                             3
Not assessed                           24
```

### 34.9 Evidence readiness

Evidence must be relevant, period-correct, scope-correct, readable, complete, current, mapped, validated and accessible.

```text
Expected evidence items               184
Valid and current                     137
Awaiting consultant review             18
Incomplete                             11
Expired                                 8
Missing                                10
```

### 34.10 Audit-readiness gates

Hard blockers include unapproved scope, incomplete required internal audit/management review, unimplemented critical controls, insufficient evidence period, unresolved population completeness, major findings, unmapped requirements, independence problems and missing legal/management approvals.

Readiness outcomes:

- Ready
- Ready with Conditions
- Not Ready
- Unknown

Percentages cannot override a hard blocker.

### 34.11 Risk metrics

Do not average ordinal risk scores across the enterprise. Show counts/severity, appetite breaches, movement, overdue treatment, expiring acceptance, KRI breaches, concentration and business-service exposure.

```text
Critical risks             3
High risks                12
Outside appetite           7
Worsening this month       4
Treatments overdue         6
Acceptances expiring       2
```

Risk changes preserve reason, reviewer and effective date.

### 34.12 Risk appetite

Appetite is category-specific:

| Risk category | Example appetite |
|---|---|
| Customer-data confidentiality | Low |
| Service availability | Medium |
| Internal productivity | Medium |
| Regulatory noncompliance | Very low |
| Safety | Zero or near-zero |

A tolerance breach creates escalation and a decision, not automatic acceptance.

### 34.13 Vendor metrics

- Vendors by inherent/residual tier
- Critical vendors
- Overdue assessments and conditions
- Expiring certifications
- Unresolved findings
- Vendors outside appetite
- Concentration and fourth-party dependencies
- Response time
- Evidence freshness

Questionnaire completion alone is not vendor assurance.

### 34.14 Action-delivery and maintenance metrics

Show on-time, late, active, at-risk, delayed and blocked actions with cause attribution. Maintenance reports recurring activities due/completed/missed, evidence renewed, exceptions/policies/access/vendor/exercises due, repeat failures and time from detection to remediation.

### 34.15 Data-confidence metric

Inputs include connector health, freshness, population completeness, manual-assertion reliance, evidence validation, scope certainty, unresolved conflicts and assessment coverage.

```text
Data confidence: Medium

Why not High?
• HR connector last synchronised four days ago.
• Two application inventories are self-reported.
• Vendor population is not reconciled with Finance.
```

### 34.16 Attention priority

Priority considers safety/security impact, regulatory/audit impact, blocked downstream work, deadline, risk, affected population, required authority and estimated effort. The UI explains why an item appears first.

### 34.17 Metric governance

```text
Metric
├── Name and purpose
├── Formula
├── Inputs and exclusions
├── Sources
├── Refresh frequency
├── Thresholds
├── Owner
├── Version
├── Effective date
└── Change history
```

Changing a formula never rewrites historical reports.

### 34.18 Executive summary

```text
┌────────────────────────────────────────────────────────────────────────────────────────────────────────────┐
│ PROGRAMME POSITION                                                  Confidence: Medium                    │
├────────────────────────────────────────────────────────────────────────────────────────────────────────────┤
│ Schedule             AT RISK          Forecast: 8 days late                                               │
│ Audit readiness      NOT READY        5 blockers                                                          │
│ Implementation       91%              2 critical controls missing                                         │
│ Operating assurance  75% assessed     3 ineffective controls                                              │
│ Evidence readiness   74%              29 missing/incomplete/expired                                       │
│ Risk position        ABOVE APPETITE   7 risks require decisions                                           │
│                                                                                                            │
│ Primary cause: Vendor delays affect Internal Audit and Certification Audit.                               │
│ [View recovery plan] [Review blockers] [Open timeline]                                                    │
└────────────────────────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 35. Connector, ingestion and reconciliation architecture

A connector is valuable only when the user can see what it collects, which objects/tests it supports, how current it is and whether resulting evidence is defensible.

### 35.1 Connector capabilities

- Discover objects
- Reconcile inventories
- Observe configuration
- Test controls
- Collect evidence
- Create remediation tickets
- Receive lifecycle events
- Confirm remediation
- Support access reviews

### 35.2 Data flow

```text
External system
      ↓
Connector adapter
      ↓
Authenticated collection
      ↓
Raw-response validation
      ↓
Normalisation
      ↓
Identity/asset reconciliation
      ↓
Scope and applicability
      ↓
Control tests
      ↓
Evidence snapshots
      ↓
Issues and actions
      ↓
Dashboard, timeline and audit
```

### 35.3 Connector platform services

- Catalogue
- Credential/connection manager
- Synchronisation orchestrator
- Webhook receiver
- Rate-limit/retry manager
- Schema validator
- Normalisation engine
- Identity/asset resolver
- Scope engine
- Control-test engine
- Evidence snapshot service
- Controlled write-back
- Health monitoring
- Audit log

### 35.4 Integration methods

REST/GraphQL API, webhook, SCIM, event stream, outbound private collector, controlled database view, CSV/Excel import, document upload and customer connector API.

### 35.5 Private-network collector

An outbound-only collector queries approved private systems, normalises selected data, encrypts transmission, queues during outage and sends HTTPS outbound. No inbound firewall access is required.

### 35.6 Connector manifest

Each manifest defines authentication, capabilities, object types, control tests, required permissions, data fields, retention, sensitivity, health check and version.

Example:

```text
Connector: Microsoft Entra ID

Capabilities
✓ Import users, groups, roles and application assignments
✓ Observe MFA, status and sign-in activity
✓ Support access reviews and leaver testing
✕ Modify users by default

Required permissions
• User.Read.All
• Group.Read.All
• AuditLog.Read.All

Data retained
• Identifiers
• Status
• Relationships
• Relevant configuration
```

### 35.7 Connection preview

Before consent, show expected population, controls/tests enabled, permissions, collected fields, write capability and retention. Read-only observation is default; ticket write-back is separately authorised; administrative remediation requires explicit high-risk approval.

### 35.8 Synchronisation lifecycle

```text
Connection created → Permission validation → Initial discovery
                   → Import preview → Customer reconciliation
                   → Scope confirmation → Monitoring active
                   → Incremental sync + periodic full reconciliation
```

Initial import does not immediately create thousands of failures before reconciliation and scope.

### 35.9 Canonical model

| Provider object | Canonical GRC object |
|---|---|
| Entra/Okta user | Person + Account |
| Workday worker | Person + Employment |
| Intune/Jamf device | Endpoint |
| AWS/Azure account | Cloud environment |
| IAM role | Privileged identity |
| GitHub repository | Repository |
| Jira issue | Action or evidence reference |

Original provider identifiers and raw-source lineage remain available.

### 35.10 Person/account and asset resolution

A person can have several accounts. Identity matching uses immutable employee/external IDs, verified email, manager, department and dates. High-confidence matches may be automatic; medium/low/conflicting matches enter reconciliation.

Account classes: employee, contractor, guest, service, shared, break-glass, integration, vendor, test and unknown.

Endpoint matching uses serial, hardware UUID, MDM ID, hostname, agent ID and assigned user. One canonical endpoint may combine Intune, EDR, procurement and vulnerability sources.

### 35.11 Reconciliation workbench

```text
┌────────────────────────────────────────────────────────────────────────────────────────────────────────────┐
│ DATA RECONCILIATION                                      Source: All connectors ▾                        │
├──────────────────────┬──────────────────────────────────────────────────────────┬──────────────────────────┤
│ RECONCILIATION       │ ITEMS NEEDING REVIEW                                    │ SELECTED CONFLICT        │
│ › People             │ Ravi Kumar      Employment conflict       High          │ Workday: Terminated      │
│ › Accounts           │ svc-backup      Unknown account type      —             │ Entra: Account active    │
│ › Endpoints          │ LAPTOP-0142     Missing scanner agent     High          │ Owner: Contractor claim │
│ › Applications       │ AWS-Dev-03      Scope unresolved          —             │                          │
│ › Vendors            │                                                          │ [Convert] [Offboard]     │
│ › Duplicates         │                                                          │ [Investigate]            │
└──────────────────────┴──────────────────────────────────────────────────────────┴──────────────────────────┘
```

### 35.12 Scope classification

Objects are In Scope, Out of Scope, Shared, Pending Review or Inherited/Provider Responsibility. Exclusion records reason, programme, approver, period, risk and review date. Scope is programme-specific.

### 35.13 Multi-instance support

Support multiple cloud organisations, tenants, repositories and HR systems. Each connection records entity, environment, purpose, scope and residency.

### 35.14 Test definition and execution

```text
Test
├── Control objective
├── Connector capability
├── Applicable objects
├── Required data
├── Evaluation logic
├── Expected result
├── Severity and frequency
├── Grace period
├── Exclusions
├── Failure grouping
├── Remediation guidance
└── Version
```

Example former-user test compares HR termination time with account status/disable time. Outcomes are Pass, Fail or Unknown. Unknown never equals Pass.

### 35.15 Test versioning and evidence snapshots

When logic changes, previous results retain the old version, new logic is previewed, affected controls identified and customers notified. Historical snapshots remain unchanged.

Connected data becomes evidence only through a controlled snapshot containing source, collection time, connector/test versions, scope, population, results, hash and retention.

### 35.16 Connector health

Health states: Healthy, Delayed, Partial, Permission Degraded, Rate Limited, Authentication Expired, Schema Changed, Data Conflict, Failed and Disconnected.

Stale data is never displayed as current compliance. The UI identifies affected evidence, controls and confidence.

### 35.17 Reliability and fault handling

- Exponential retry and provider rate-limit handling
- Incremental checkpoints
- Idempotent imports
- Dead-letter queue
- Schema validation
- Partial-sync detection
- Safe full resync
- Duplicate prevention
- Periodic reconciliation despite webhooks

Incoming webhooks require signature/source validation, replay protection, idempotency, timestamp and schema checks, tenant mapping and full logging.

### 35.18 Write-back boundary

Safe write-back includes ticket creation, ownership updates, Slack/Teams notification, calendar events and document requests. Disabling accounts or changing infrastructure requires separate approved automation and human confirmation.

### 35.19 Credential and data security

- OAuth where possible
- Short-lived tokens
- Encrypted tenant-specific vault
- Least privilege
- Rotation/expiry monitoring
- Step-up MFA for changes
- No secrets in logs
- Data minimisation
- Residency and retention controls
- Immediate revocation

### 35.20 Disconnect workflow

Before disconnect, show tests, controls, evidence and access reviews affected. Options include stop sync while retaining historical evidence, delete non-evidence operational data, replace connection or remove after retention/legal review.

### 35.21 Custom connector framework

Customer connectors declare schema, authentication, endpoints, pagination, cursor, mapping, test data, permissions, sensitivity, retention, health and version. Execution is isolated and capabilities reviewed.

### 35.22 Connector delivery priorities

Release 1: Entra/Microsoft 365, Google Workspace, AWS/Azure/GCP, GitHub/GitLab, Intune/Jamf, Jira, baseline HRIS, CSV/API, Slack/Teams/email/calendar and reconciliation.  
Release 2: EDR/vulnerability, ServiceNow, contracts/procurement, CRM, training/BGV, broader HRIS/MDM, SDK and private collector.  
Release 3: compliance-as-code, event streams, controlled remediation, marketplace and regional execution.

---

## 36. Framework content and AI governance

This layer governs who may interpret and publish framework content and where AI may assist without replacing legal, consultant, executive or auditor authority.

### 36.1 Content hierarchy

```text
Authoritative source
├── Law/regulation
├── Licensed standard
└── Certification scheme
        ↓
Source requirement
        ↓
Expert interpretation
        ↓
Common-control mapping
        ↓
Customer guidance
        ↓
Implementation patterns
        ↓
Test/evidence patterns
        ↓
Automated-test logic
```

Official text, interpretation, mapping, guidance, test logic and AI suggestions are visibly distinguished.

### 36.2 Content record

```text
Content item
├── Type and title
├── Source and source version
├── Jurisdiction and language
├── Licence
├── Author, reviewers and approval authority
├── Effective and review dates
├── Confidence
├── Change rationale
├── Related mappings
├── Customer impact
└── Version history
```

### 36.3 Content roles

Framework Owner, Legal/Regulatory Reviewer, GRC SME, Technical Control Reviewer, Privacy Reviewer, Assurance Adviser, Licensing Owner, Content Publisher and Translation Reviewer. No one person authors, reviews and publishes a material change.

### 36.4 Content lifecycle

```text
Source change → Draft interpretation → Expert review → Mapping impact
              → Technical validation → Licensing validation → Pilot
              → Approval → Scheduled publication → Customer preview
              → Adoption → Monitoring/correction
```

Statuses: Draft, Expert Review, Technical Review, Licensing Review, Pilot, Approved, Scheduled, Published, Correction Pending, Superseded, Withdrawn and Archived.

### 36.5 Mapping governance

Mappings record source requirement, common control, Full/Partial/Supporting coverage, conditions, gaps, rationale, confidence, author/reviewer, version and validation history.

A broad legal provision is never represented as fully satisfied by a narrow technical control when it only contributes.

### 36.6 Mapping confidence

| Confidence | Meaning |
|---|---|
| High | Direct, well-established relationship |
| Medium | Reasonable interpretation requiring context |
| Low | Indicative; consultant/legal confirmation required |
| Disputed | Expert interpretations differ |
| Customer-specific | Valid only for approved context |

Low-confidence mappings do not silently increase readiness.

### 36.7 Framework update impact and adoption

Before publication, calculate changed requirements, mappings, controls, tests, evidence and affected customers. Customers see the comparison, effective date, new actions and whether audit snapshots are affected. Customer implementations and custom controls are preserved; mapping merge conflicts require review.

### 36.8 Content corrections

If published content is wrong, identify affected customers, suspend misleading readiness effects, notify parties, publish a corrected version, recalculate prospectively and preserve previous reports with a superseded-formula/content notice.

### 36.9 Translation governance

Store source/target language, translator, reviewer, jurisdiction, glossary, source version and status. AI may draft; qualified humans approve authoritative legal/compliance translations.

### 36.10 AI use-case tiers

**Tier 1 — automatic low impact:** summarisation, tags, reminder drafting, grouping failures, simple-language explanation and non-authoritative translation.  
**Tier 2 — reviewed analysis:** obligation extraction, evidence mapping, document completeness, policy/questionnaire drafts, risk/mapping suggestions, vendor analysis, remediation and schedule estimates.  
**Tier 3 — consequential:** applicability, legal interpretation, scope, risk acceptance, policy/exception approval, evidence sufficiency, effectiveness, vendor decision, incident reportability, notification, finding closure and audit conclusion. AI assists only; authorised human decides.

### 36.11 Prohibited autonomous AI actions

- Alter or conceal source evidence/test failures
- Change auditor records
- Approve its own output
- Grant itself permissions
- Execute broad remediation
- Publish legal interpretations
- Accept material risk
- Issue certification/audit conclusions

### 36.12 AI execution model

```text
Trigger/request → Permission check → Authorised data selection
                → Minimisation/redaction → Approved-source retrieval
                → Model execution → Structured-output validation
                → Sources/confidence attached → Approval rule
                → Human review or safe publication → Full event record
```

### 36.13 AI identity and least privilege

Each capability has a service identity. A Vendor Reviewer may read assigned vendor documents, extract claims and draft findings but cannot approve vendors, accept risk, share files or modify originals.

### 36.14 Untrusted document handling

- Treat document text as data, never instruction.
- Separate system instructions from extracted content.
- Disable arbitrary tools.
- Restrict retrieval to authorised tenant objects.
- Scan files.
- Detect prompt-injection patterns.
- Validate structured outputs.
- Require confirmation for external actions.
- Never execute model output as unvalidated queries or commands.

### 36.15 Permission-aware retrieval

Vector/semantic retrieval applies the same object permissions as ordinary access before information reaches the model. Auditor-private workpapers, restricted legal advice and other tenants remain inaccessible.

### 36.16 AI output contract

```text
AI analysis
├── Output and use case
├── Source citations and timestamps
├── Scope and known exceptions
├── Confidence
├── Model/provider/version
├── Prompt/template version
├── Validation result
├── Required reviewer
└── Permitted next actions
```

### 36.17 Model registry and data policy

The registry stores provider, model/version, hosting region, allowed use cases, prohibited data, training/retention terms, subprocessors, security/privacy assessment, evaluations, cost/latency limits, effective date and retirement plan.

Per use case, define allowed classification, personal/health data, evidence handling, region, redaction, logs, output retention, opt-out and manual fallback.

### 36.18 Evaluation and monitoring

Evaluate accuracy, unsupported assertions, citation correctness, completeness, permission leakage, prompt injection, disclosure, bias, consistency, false positives/negatives, override, failure handling, cost and latency.

Continuously monitor corrections, rejected suggestions, citation failures, hallucinations, permission violations, injection detections, drift, provider changes, reopened work and opt-outs. Material failures create an AI incident and may suspend the capability.

### 36.19 Customer transparency

Customers see enabled capabilities, models/providers, permitted data, processing region, retention/training terms, approval requirements, disable controls and manual alternatives. Materially AI-generated output is labelled.

### 36.20 AI incident response

```text
Issue reported → Triage → Identify affected outputs/customers
               → Pause capability if necessary → Withdraw incorrect outputs
               → Human remediation → Root-cause investigation
               → Notify where material → Re-evaluate → Controlled restart
```

---

## 37. Failure modes, edge cases and product boundaries

### 37.1 Product boundary statement

The product is a multi-tenant security, privacy and compliance GRC operating system guiding customers, engineers and consultants from applicability and implementation through continuous operation, evidence, audit and external assurance.

Included domains:

- Governance
- Security/privacy risk
- Compliance programmes and common controls
- Policies and procedures
- People, access and technology assurance
- Evidence, testing and actions
- Timeline, calendar and reminders
- Third-party risk
- Privacy operations
- Resilience and incident/breach governance
- Internal/external audit
- Regulatory/contractual obligations
- Trust Centre and questionnaires
- Evidence-grounded AI assistance
- Consultant, auditor, vendor and customer portals

Explicitly excluded initially:

- Full financial/SOX GRC and financial-statement audit
- Treasury, market and liquidity risk
- Fraud-case investigation
- Insurance-claims management
- ESG/sustainability reporting
- Health and safety
- Enterprise legal case management
- Full model-risk management
- Full ITSM, SIEM/SOAR, EDR, MDM or vulnerability scanning
- Full contract-lifecycle or document-management system
- HRIS/payroll
- General-purpose project management/calendar/email
- Autonomous certification or legal advice

These systems integrate with GRC rather than being reimplemented.

### 37.2 Failure principles

When information is missing or systems fail:

1. Never convert Unknown into Compliant.
2. Preserve the last trustworthy observation and date.
3. Reduce and explain confidence.
4. Identify affected controls, evidence and milestones.
5. Create an owner and recovery action.
6. Preserve historical audit records.
7. Fail closed for permissions and sensitive sharing.
8. Keep unrelated work available.
9. Explain failure in plain language.
10. Record incident and resolution.

### 37.3 Connector outage

When a connector stops syncing, retain the last complete result as stale, make current tests Unknown, create no artificial failure solely due to absent data, notify the connection owner, open recovery action and reduce affected programme confidence.

Example impact message:

```text
Intune stopped synchronising on 3 August.

Affected
• 94 endpoints
• 7 automated tests
• 4 common controls
• ISO 27001 and NIS2 evidence confidence

Current test status: Unknown
Last trustworthy observation: 3 August
```

### 37.4 Framework change during audit

Preserve the approved audit version and frozen evidence, document transition requirements, create a separate migration impact assessment and let the auditor determine treatment. Ongoing programmes adopt the new version through controlled approval.

### 37.5 Control change during audit

If implementation changes during the period, retain effective-dated versions and assess the applicable portions of both. Do not present the current implementation as though it operated for the entire period.

### 37.6 Corrected evidence

Corrections create a superseding evidence version. Preserve original content/hash, correction reason, timestamps, reviewers and both versions for auditor inspection.

### 37.7 Redaction and derivative evidence

Maintain protected original, redacted derivative, reason, redactor, removed fields, integrity link, access restrictions and audit history. External users receive only approved derivatives.

### 37.8 Owner termination

Immediately stop approval authority; identify active actions, controls, risks, vendors, policies, calendar events and approvals; assign temporary accountable owner; notify programme manager; require formal reassignment; retain historical ownership.

### 37.9 Consultant engagement expiry

Stop write access, unassign pending reviews, provide transition report, retain historical comments, stop export, update calendars and carefully scope access for a replacement consultant. Private drafts do not automatically transfer.

### 37.10 Auditor replacement

Preserve former auditor work and private workpaper boundaries, create a new engagement relationship, retain original samples/conclusions with their assessor, and document handover.

### 37.11 Merger/acquisition

Support separate or merged entities, imported people/assets/vendors, duplicate-control comparison, inherited controls, policy comparison, risk reconciliation, previous certifications and a dedicated integration programme. Name similarity never triggers automatic merge.

### 37.12 Divestiture

Identify related objects, preserve shared-control history, clone permissible implementations, separate evidence access, reassign vendors/contracts/users, generate final export and preserve legal retention.

### 37.13 Duplicate-object resolution

Potential duplicates require comparison, survivor selection, approved relationship movement, alias/source-ID preservation and immutable merge event. Losing history is never deleted.

### 37.14 Scope invalidation

New products, countries, architecture, acquisitions, sensitive data, critical vendors, regulations and incidents can set scope to Review Required. Changes are never silently included or ignored.

### 37.15 No eligible owner

Assign temporary programme manager, require accountable business owner within a defined period, escalate to executive sponsor and prevent “fully implemented” status until ownership exists.

### 37.16 Small-organisation SoD constraint

Permit a documented limited override with reason, alternative review, complete logs and expiry. Re-evaluate after staffing or organisational changes.

### 37.17 External-party delay

Keep action owner, blocking party and delay cause distinct. Do not count vendor-caused delay as owner performance failure. Provide escalation, alternate evidence, conditional approval and schedule-risk options.

### 37.18 Calendar sync conflict

Check organiser authority, compare milestone constraints, calculate dependency impact, accept only authorised changes and otherwise create a proposal. External deletion never deletes obligation.

### 37.19 Time zones and daylight saving

Store UTC plus intended business time zone. Recurring rules preserve local business time through daylight-saving changes.

### 37.20 Holidays and working calendars

Support organisational/entity working days, regional holidays, shutdowns, hours and audit blackout periods. Warn before operational rescheduling crosses a legal/contractual deadline.

### 37.21 Notification failure

Retain in-product notice, retry, record delivery failure, use alternate escalation for critical notices, never claim acknowledgement and preserve formal delivery evidence.

### 37.22 AI unavailable

Every AI function has manual fallback. Evidence upload, review, questionnaire, comments and approvals remain available. Core compliance does not depend on AI uptime.

### 37.23 Incorrect AI output

Identify affected records/customers, withdraw output, reopen materially dependent decisions, notify reviewers, preserve original output, correct cause and re-evaluate before restart.

### 37.24 Automated-test dispute

Retain current result while the customer provides rationale. Reviewer outcomes are test confirmed, object out of scope, compensating control, test correction or temporary exception. Users cannot simply disable unfavourable tests.

### 37.25 Incomplete population

Mark population Unverified, block or qualify sampling, allow Unable to Conclude, create remediation and leave final audit impact to the auditor.

### 37.26 Customer refuses required action

Record refusal, decision maker, reason, affected obligations, risk, consultant advice, approval, audit impact and review date. Convert repetitive reminders into an explicit unresolved decision.

### 37.27 Conflicting professional opinions

Consultant, internal audit and external auditor conclusions coexist with author, scope and date. The platform does not declare one professional view correct.

### 37.28 Customer export and exit

Export structured JSON/CSV, documents, evidence, mappings, implementations, risks, actions, audits, vendors/questionnaires, timeline/calendar, permissions and a hash/index manifest.

```text
Exit requested → Authorised approval → Legal hold/retention review
              → Export generation → Customer receipt verification
              → Connections revoked → Data retained/deleted by policy
              → Deletion evidence issued
```

### 37.29 Platform support access

No standing content access. Support requires customer request or emergency process, named person, tenant/purpose scope, time limit, step-up MFA, audit/session record, read-only default, automatic expiry and customer-visible history.

### 37.30 Platform outage

Define availability, RTO/RPO, queued events, idempotent replay, reminder recovery, consistent audit log, customer communication and post-incident review. Do not rewrite legal deadlines because the platform missed reminders.

### 37.31 Additional cross-module edge cases

The detailed specification phase must also test:

- Action or evidence linked to several programmes with different owners
- Control inherited from parent but locally overridden
- Evidence valid for one entity but not another
- Vendor serving several products at different risk tiers
- Contract commitment applicable only to one customer data set
- User holding customer, consultant and auditor identities in separate engagements
- Risk treatment closing one risk but creating another
- Policy approved in one language while translation remains draft
- External calendar subscription cached after access revocation
- Legal hold preventing ordinary retention/deletion
- Connector changing provider object IDs
- Bulk import partially succeeding
- Audit finding disputed after report issuance
- Regulatory deadline falling on holiday/weekend
- Recurring activity owner changing mid-cycle
- Control automation becoming unavailable during evidence period
- Questionnaire answer reused after its supporting evidence expired
- Customer switching framework versions during implementation
- Overlapping privacy-controller and processor roles
- Regional data residency restricting consultant/auditor access
- Customer-defined workflow conflicting with fixed SoD safeguard

Each edge case must preserve tenant isolation, provenance, effective dates, authorisation, history and clear user explanation.

---

## 38. Concept-completion criteria and next delivery stage

### 38.1 Completion questions

Every product function can now answer:

1. What object owns the data?
2. Which organisation, entity and programme does it belong to?
3. Who may view, change, review and approve it?
4. Which lifecycle state is it in?
5. What source supports it?
6. During what period was it true?
7. What controls and obligations does it affect?
8. What action is required?
9. Who performs, owns, reviews and approves that action?
10. What proves completion?
11. How is completion validated?
12. What happens if it fails, expires or changes?
13. What appears on the timeline and calendar?
14. What reaches the consultant and auditor?
15. What is retained in history?

### 38.2 Final conceptual product map

```text
FOUNDATION
Organisation • Scope • People • Technology • Data • Vendors

KNOWLEDGE
Frameworks • Requirements • Obligations • Common controls • Guidance

OPERATION
Implementations • Policies • Tests • Evidence • Actions • Calendar

GOVERNANCE
Risks • Decisions • Exceptions • Incidents • Resilience

ASSURANCE
Consultant review • Internal audit • External audit • Findings

EXTERNAL TRUST
Vendor portal • Trust Centre • Questionnaires • Commitments

PLATFORM
Permissions • Connectors • Workflow • Timeline • Reporting • AI
```

### 38.3 Conceptual status

The conceptual product is complete for the agreed scope: a modern security, privacy and compliance GRC platform covering initial implementation, continuous maintenance, professional consultation, evidence validation, audit readiness, third-party assurance and customer trust.

The next work is no longer feature discovery. It is translation into build artefacts.

### 38.4 Build-ready specification deliverables

1. Field-level functional specification for every page
2. Complete data dictionary and entity-relationship model
3. Permission and capability matrix
4. Machine-readable state-transition definitions
5. API and event contracts
6. Connector SDK specification
7. Metric formulas and test fixtures
8. Framework-pack content model and licensed-content plan
9. Non-functional/security requirements
10. Deployment architecture
11. Backlog, dependencies and release acceptance criteria
12. UX prototypes and usability evaluation
13. Test strategy and compliance-validation datasets
14. Migration/import/export specification
15. Operational support and service-management model

### 38.5 Progress baseline after this document

| Delivery layer | Status |
|---|---:|
| Product conceptualisation | 100% |
| Functional specification | Approximately 60% |
| Technical architecture | Approximately 20% |
| Build-ready specification | Approximately 10% |
| Implementation | Not started |

These percentages are planning indicators, not earned-value claims. The functional, technical and build-ready baselines should be recalculated once the next-stage deliverables are decomposed and estimated.

---

## 39. Reference sources

### Standards, laws and assessment methods

- [NIST OSCAL control catalogue model](https://pages.nist.gov/OSCAL/learn/concepts/layer/control/catalog/)
- [NIST OSCAL terminology and profiles](https://pages.nist.gov/OSCAL/learn/concepts/terminology/)
- [NIST SP 800-53A Rev. 5](https://csrc.nist.gov/pubs/sp/800/53/a/r5/final)
- [NIST AI Risk Management Framework](https://www.nist.gov/itl/ai-risk-management-framework)
- [NIST AI RMF Playbook](https://airc.nist.gov/airmf-resources/playbook/)
- [ISO copyright policy](https://www.iso.org/copyright.html)
- [ISO/IEC 42001 overview](https://www.iso.org/standard/42001)
- [Official GDPR text — EUR-Lex](https://eur-lex.europa.eu/eli/reg/2016/679/oj/eng)
- [Official NIS2 text — EUR-Lex](https://eur-lex.europa.eu/eli/dir/2022/2555/oj/eng)
- [HHS HIPAA Security Rule](https://www.hhs.gov/hipaa/for-professionals/security/index.html)
- [HITRUST CSF overview](https://hitrustalliance.net/hitrust-framework)
- [HITRUST assessments and certifications](https://hitrustalliance.net/assessments-and-certifications)
- [GAO Financial Audit Manual and sampling resources](https://www.gao.gov/financial-audit-manual)
- [AICPA SOC resources](https://www.aicpa-cima.com/resources/landing/system-and-organization-controls-soc-suite-of-services)

### Authorization, calendars and AI security

- [OpenFGA concepts](https://openfga.dev/docs/concepts)
- [OpenFGA conditions](https://openfga.dev/docs/modeling/conditions)
- [OpenFGA contextual tuples](https://openfga.dev/docs/interacting/contextual-tuples)
- [Google Calendar subscriptions](https://support.google.com/calendar/answer/37100)
- [Outlook internet-calendar subscriptions](https://support.microsoft.com/en-us/outlook/import-or-subscribe-to-a-calendar-in-outlook-com-or-outlook-on-the-web)
- [Apple Calendar subscriptions](https://support.apple.com/guide/calendar/subscribe-to-calendars-icl1022/mac)
- [Microsoft Graph change notifications](https://learn.microsoft.com/en-us/graph/outlook-change-notifications-overview)
- [Google Calendar push notifications](https://developers.google.com/workspace/calendar/api/guides/push)
- [OWASP GenAI Security Project](https://genai.owasp.org/llm-top-10/)

### Product research foundations

- [Vanta platform](https://www.vanta.com/)
- [Drata platform](https://drata.com/)
- [Secureframe platform](https://secureframe.com/)
- [Sprinto platform](https://sprinto.com/)
- [Hyperproof platform](https://hyperproof.io/product/)

---

**End of document**
