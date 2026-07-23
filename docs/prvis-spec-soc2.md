# Prvis GRC — SOC 2 Type II Framework Specification

**Version:** 1.0  
**Date:** June 2026  
**Status:** Specification complete — implementation pending  
**Linked to:** prvis-grc-product-vision.md, GOALS-2026-05-16.md

---

## What SOC 2 is and who needs it

SOC 2 (System and Organisation Controls 2) is an auditing standard developed by the AICPA (American Institute of Certified Public Accountants). It assesses a service organisation's controls relevant to security, availability, processing integrity, confidentiality, and privacy — collectively known as the Trust Services Criteria.

SOC 2 Type I reports on whether controls are suitably designed at a point in time. Type II reports on whether controls operated effectively over a defined period — typically 6 or 12 months. Type II is what enterprise customers require.

**Who needs it:**
- Any SaaS company selling to US enterprise customers — it will be required during vendor due diligence
- Cloud infrastructure providers
- Any company handling customer data and seeking to demonstrate security posture
- Companies pursuing enterprise contracts in North America

**Typical driver:** A sales deal is blocked because the customer's procurement or infosec team requires a SOC 2 Type II report before signing. The timeline pressure is real — the audit period must have already elapsed before the report can be issued, which means starting immediately.

---

## Trust Services Criteria — scope selection

The five Trust Services Criteria are not all mandatory. Security (CC — Common Criteria) is mandatory. The others are selected based on what the organisation provides and what customers require.

| Criteria | When to include | Typical customer requirement |
|---|---|---|
| Security (CC) | Always mandatory | Universal |
| Availability | SaaS with uptime SLAs | Common for infrastructure SaaS |
| Processing Integrity | Transaction processing, data pipelines | Fintech, data processing |
| Confidentiality | Handling customer confidential data | Enterprise B2B |
| Privacy | Handling personal data | Any consumer or B2B2C |

Prvis determines recommended scope from the organisation's context — industry, data types, customer profile.

---

## Control decomposition

SOC 2 is structured around the Common Criteria (CC1–CC9) for Security, plus criteria for each additional Trust Service. Below is the full control decomposition with automation classification for each.

**Automation classification key:**
- 🟢 **Auto** — fully automated via connector, no human involvement
- 🟡 **AI-gen** — AI generates the artefact, human reviews and approves
- 🔵 **Structured** — human-led, Prvis provides structure and captures output
- 🔴 **Manual** — cannot be automated currently, human uploads evidence

---

### CC1 — Control Environment

| Control ID | Control | Automation | Connector | Evidence |
|---|---|---|---|---|
| CC1.1 | Board/management demonstrates commitment to integrity and ethical values | 🔵 | — | Meeting minutes, code of conduct acknowledgement records |
| CC1.2 | Organisational structure and reporting lines documented | 🟡 | HR system (future) | Org chart generated from HR data or AI-drafted from input |
| CC1.3 | Competence and accountability policies | 🟡 | — | AI-generated competence policy, job description templates |
| CC1.4 | Management philosophy and operating style | 🟡 | — | AI-generated management review record |
| CC1.5 | HR practices — background checks, onboarding, offboarding | 🔵 | HRIS (future) | Background check records, onboarding checklists |

**Automation notes:**
- CC1.1 requires structured meeting capture. Future: meeting transcription pipeline. Current: Prvis generates agenda template, human enters minutes, Prvis structures and timestamps.
- CC1.2 could be auto-generated from Okta/Entra directory structure if org chart is maintained in IdP.

---

### CC2 — Communication and Information

| Control ID | Control | Automation | Connector | Evidence |
|---|---|---|---|---|
| CC2.1 | Quality information generated for internal control | 🔵 | — | Risk reports, control dashboards (Prvis generates these automatically) |
| CC2.2 | Internal communication of control responsibilities | 🟡 | Slack/Teams (future) | Policy distribution records, awareness training completion |
| CC2.3 | External communication with customers and regulators | 🟡 | — | Privacy notice, terms of service, incident notification templates |

---

### CC3 — Risk Assessment

| Control ID | Control | Automation | Connector | Evidence |
|---|---|---|---|---|
| CC3.1 | Risk assessment objectives documented | 🟡 | — | AI-generated risk assessment framework from context |
| CC3.2 | Risks to achieving objectives identified and analysed | 🟡 | All connectors | Risk register auto-populated from connector data and context |
| CC3.3 | Fraud risk considered | 🟡 | — | Fraud risk section of AI-generated risk assessment |
| CC3.4 | Significant changes identified and assessed | 🟢 | GitHub, Jira | Change log auto-collected; significant changes flagged by AI |

**Automation notes:**
- CC3.2 is the core risk assessment. Prvis generates an initial risk register from the organisation's context (industry, data types, geography, technology). Each identified risk is linked to relevant controls. Human risk owner reviews and adjusts likelihood/impact ratings. This is not a blank form — it is a pre-populated document specific to the organisation.
- CC3.4 uses GitHub commit history and Jira release notes to identify significant system changes that require risk reassessment.

---

### CC4 — Monitoring Activities

| Control ID | Control | Automation | Connector | Evidence |
|---|---|---|---|---|
| CC4.1 | Ongoing and separate evaluations of control effectiveness | 🟢 | All connectors | Continuous monitoring results — auto-generated daily |
| CC4.2 | Deficiencies communicated to responsible parties | 🟢 | — | Prvis alert records with timestamps and acknowledgements |

---

### CC5 — Control Activities

| Control ID | Control | Automation | Connector | Evidence |
|---|---|---|---|---|
| CC5.1 | Controls selected to mitigate risks | 🟡 | — | Risk treatment plan generated from risk assessment |
| CC5.2 | Technology controls implemented | 🟢 | All connectors | Configuration evidence from connector scans |
| CC5.3 | Policies and procedures deployed | 🟡 | — | AI-generated policies approved and published in Prvis |

---

### CC6 — Logical and Physical Access Controls

This is the most evidence-intensive criteria. Most CC6 controls can be significantly automated.

| Control ID | Control | Automation | Connector | Evidence |
|---|---|---|---|---|
| CC6.1 | Logical access security architecture | 🟢 | AWS/Azure/GCP, Okta/Entra | Network diagrams auto-generated, security group configs collected |
| CC6.2 | New infrastructure registered and authorised | 🟢 | AWS CloudTrail, GitHub | Infrastructure creation events, PR merge records |
| CC6.3 | Access credentials managed | 🟢 | Okta, Entra, GitHub | User list, MFA status, credential rotation records |
| CC6.4 | Access restricted based on authorisation | 🟢 | Okta, AWS IAM, GitHub | Role assignments, permission scopes, IAM policies |
| CC6.5 | Access removed on personnel termination | 🟢 | Okta/Entra + HRIS (future) | User deprovisioning records with timestamps |
| CC6.6 | Logical access security — external parties | 🟢 | Okta/Entra | External user access records, third-party permissions |
| CC6.7 | Transmission security | 🟢 | AWS/Azure (SSL certs, TLS config) | TLS configuration, certificate validity, HTTPS enforcement |
| CC6.8 | Malicious software controls | 🟢 | CrowdStrike, Jamf | Antimalware deployment status, definition update timestamps |

**Automation notes — CC6:**
- CC6.3 MFA status: pulled from Okta/Entra hourly. Each user's MFA enrolment status is known. If any user has MFA disabled, control fails immediately and alert fires.
- CC6.5 is the highest-risk control operationally. If an Okta integration exists, Prvis monitors for users who exist in Okta but whose status in the HR system (future integration) shows terminated. Gap = potential access after termination.
- CC6.7 TLS: AWS Certificate Manager + CloudFront/ALB configuration confirms encryption in transit. Certificate expiry tracked — alerts 30 days before expiry.

---

### CC7 — System Operations

| Control ID | Control | Automation | Connector | Evidence |
|---|---|---|---|---|
| CC7.1 | Vulnerability management | 🟢 | AWS Inspector, GitHub Dependabot, CrowdStrike | Vulnerability scan results, remediation records |
| CC7.2 | Infrastructure and software monitored for compromise | 🟢 | CrowdStrike, AWS GuardDuty, CloudTrail | Monitoring active confirmation, alert records |
| CC7.3 | Security incidents detected and analysed | 🔵 | CrowdStrike, SIEM | Incident records in Prvis with structured capture |
| CC7.4 | Incidents contained, remediated, recovered | 🔵 | — | Incident timeline and resolution record |
| CC7.5 | Security breach identification and disclosure | 🟡 | — | AI-generated breach notification templates, disclosure records |

**Automation notes — CC7:**
- CC7.1: GitHub Dependabot alerts are pulled automatically. CVE severity mapped to remediation SLA (Critical: 24h, High: 7d, Medium: 30d). Control fails if any critical CVE exceeds SLA.
- CC7.3/CC7.4: Prvis provides a structured incident capture form. AI pre-populates what it knows from connector data (which system was affected, what access existed, timeline). Human security lead completes the rest. Prvis generates the incident report.

---

### CC8 — Change Management

| Control ID | Control | Automation | Connector | Evidence |
|---|---|---|---|---|
| CC8.1 | Changes authorised, developed, tested, approved | 🟢 | GitHub, Jira | PR records with reviewer approvals, branch protection evidence, Jira ticket links |

**Automation notes:**
- GitHub branch protection settings are collected directly: required reviewers, required status checks, dismiss stale reviews. If any production branch lacks required approvals, control fails.
- Jira integration confirms change tickets exist for deployed changes (where linked in commit messages).

---

### CC9 — Risk Mitigation

| Control ID | Control | Automation | Connector | Evidence |
|---|---|---|---|---|
| CC9.1 | Risk mitigation activities assessed | 🟡 | — | Risk treatment plan, insurance documentation |
| CC9.2 | Vendor and business partner risks managed | 🟢 | Prvis vendor assessments | Vendor questionnaire completion records, risk scores |
| CC9.3 | Business disruption risks assessed | 🟡 | — | BCP/DR plan generated by Prvis, test records |

---

### Availability (A1) — if in scope

| Control ID | Control | Automation | Connector | Evidence |
|---|---|---|---|---|
| A1.1 | Capacity management | 🟢 | AWS CloudWatch, Azure Monitor | CPU/memory/storage metrics, capacity trend reports |
| A1.2 | Availability commitments monitored | 🟢 | AWS CloudWatch, uptime monitoring | SLA measurement records, uptime reports |
| A1.3 | Recovery objectives met | 🔵 | AWS Backup, Azure Backup | Backup configuration, last successful test, RTO/RPO documentation |

---

### Confidentiality (C1) — if in scope

| Control ID | Control | Automation | Connector | Evidence |
|---|---|---|---|---|
| C1.1 | Confidential information identified | 🟡 | — | Data classification policy generated by Prvis |
| C1.2 | Confidential information disposed | 🟡 | — | Data retention and disposal policy, deletion records |

---

### Privacy (P1-P8) — if in scope

| Control ID | Control | Automation | Connector | Evidence |
|---|---|---|---|---|
| P1.0 | Privacy notice provided | 🟡 | — | Privacy notice generated from context (jurisdiction, data types) |
| P3.0 | Consent managed | 🔴 | — | Consent management platform records (manual upload currently) |
| P4.0 | Collection minimisation | 🟡 | — | Data inventory generated from connector scan |
| P5.0 | Use, retention, disposal | 🟡 | — | Retention schedule generated from context |
| P6.0 | Access to personal information | 🔵 | — | DSAR response records captured in Prvis |
| P8.0 | Quality of personal information | 🔵 | — | Data quality procedures, correction records |

---

## Tabletop exercise scenarios for SOC 2

Prvis generates tabletop scenarios specific to the organisation. The following scenario types are standard for SOC 2 readiness. Each is customised with the organisation's actual technology, team, customers, and obligations.

**Scenario 1 — Ransomware on production infrastructure**
Core questions: How is the incident detected? Who is notified and in what order? What is the customer notification obligation and timeline? What is the RTO for core services? How is evidence preserved for forensic purposes? What are the regulatory reporting obligations given the customer base?

**Scenario 2 — Unauthorised access by former employee**
Core questions: When did offboarding occur? When was access revoked across all systems? Was there any access after termination? What data was accessible? What is the customer notification obligation? What controls failed and how are they being remediated?

**Scenario 3 — Third-party data breach (key vendor)**
Core questions: Which vendor? What data did they hold? What is our contractual notification obligation? What is our customer notification obligation? Who owns the vendor relationship? What is the process for assessing impact?

**Scenario 4 — Insider threat — data exfiltration**
Core questions: How is exfiltration detected? What DLP controls exist? Who conducts the investigation? What is the legal process for preserving evidence? What are the employment law implications? What data was exfiltrated and to whom?

**Scenario 5 — Availability incident — major service outage**
Core questions: What triggered the outage? What is the customer SLA? At what point are customers notified? What is the recovery procedure? Who is the incident commander? What is the post-incident review process?

Each scenario is run as a structured walk-through in Prvis. Participants are recorded. Decisions at each step are captured. Gaps identified during the exercise become remediation tasks. The exercise record is stored as evidence for CC7.3, CC7.4, and CC9.3.

---

## AI-generated artefacts for SOC 2

The following documents are generated by Prvis for each customer. They are not templates — they are specific to the organisation based on the context record.

| Artefact | Controls satisfied | Generation basis |
|---|---|---|
| Information Security Policy | CC5.3 | Context: industry, data types, technology stack, regulatory obligations |
| Acceptable Use Policy | CC5.3, CC6.7 | Context: devices in use, remote work policy, cloud services used |
| Incident Response Plan | CC7.3, CC7.4 | Context: technology stack, customer notification obligations, regulatory requirements |
| Business Continuity / DR Plan | CC9.3, A1.3 | Context: cloud provider, critical services, RTO/RPO requirements |
| Access Control Policy | CC6.1, CC6.3 | Context: IdP in use, MFA configuration, privilege model |
| Change Management Policy | CC8.1 | Context: GitHub workflow, deployment pipeline, approval process |
| Vendor Management Policy | CC9.2 | Context: critical vendors, data shared, existing questionnaire process |
| Risk Assessment | CC3.1–CC3.3 | Context: industry threats, technology stack, customer obligations, geography |

---

## Audit readiness package contents

When the organisation reaches certification readiness, Prvis generates the auditor package containing:

1. System description — who you are, what you do, what systems are in scope
2. For each control in scope:
   - Control description
   - Implementation evidence (from connector or uploaded)
   - Test result and date
   - Evidence collection timestamp
   - Control owner
3. All generated and approved policies with version history and approver records
4. Risk assessment with treatment decisions and residual risk acceptance records
5. Incident log (if any incidents during the audit period)
6. Change log for the audit period
7. Vendor assessment records
8. Internal audit report
9. Management review record (structured capture from Prvis)
10. Tabletop exercise records

---

## Implementation status

| Phase | Description | Status |
|---|---|---|
| Phase 1 | Framework data model — controls, evidence, org_controls | 📋 Not started |
| Phase 2 | CC6 automation — Okta, AWS, GitHub connectors wired to controls | 📋 Not started |
| Phase 3 | AI artefact generation — policies, risk assessment | 📋 Not started |
| Phase 4 | Tabletop exercise engine | 📋 Not started |
| Phase 5 | Auditor package generation | 📋 Not started |
| Phase 6 | Full CC1-CC9 coverage | 📋 Not started |
| Phase 7 | Availability, Confidentiality, Privacy criteria | 📋 Not started |

---

## Future automation capabilities needed

| Capability | What it would unlock | Priority |
|---|---|---|
| HR system integration (Workday, BambooHR, HiBob) | CC6.5 — automatic access revocation verification on termination | High |
| Meeting transcription pipeline | Management review minutes, security committee records | High |
| KnowBe4 / Proofpoint integration | Security awareness training completion evidence | Medium |
| DSAR management workflow | Privacy criteria P6.0 | Medium |
| Pen test platform integration (HackerOne, Cobalt) | CC7.1 annual penetration test ingestion | Medium |
| Consent management platform integration | Privacy criteria P3.0 | Low |
