# Prvis GRC — ISO 27001:2022 Framework Specification

**Version:** 1.0  
**Date:** June 2026  
**Status:** Specification complete — implementation pending  
**Linked to:** prvis-grc-product-vision.md, GOALS-2026-05-16.md

---

## What ISO 27001 is and who needs it

ISO/IEC 27001:2022 is the international standard for Information Security Management Systems (ISMS). It specifies requirements for establishing, implementing, maintaining, and continually improving an ISMS. Certification is granted by accredited certification bodies following a formal audit process.

The 2022 revision updated the Annex A control set from 114 controls (2013) to 93 controls grouped into 4 themes (Organisational, People, Physical, Technological), and added 11 new controls including web filtering, data masking, information deletion, monitoring activities, and information security for cloud services.

**Who needs it:**
- Any organisation selling to European enterprise customers — ISO 27001 is the European equivalent of SOC 2 and carries equivalent weight
- Companies in regulated industries (financial services, healthcare, public sector, defence supply chain)
- Companies processing significant volumes of EU personal data (complements GDPR)
- UK government suppliers (required by G-Cloud and most framework agreements)
- Companies in the Middle East, Asia-Pacific where ISO 27001 is the dominant security framework
- Any company where a customer, investor, or insurer has required it

**Key difference from SOC 2:** ISO 27001 requires an ISMS — a management system, not just controls. The organisation must demonstrate ongoing governance: management commitment, risk assessment, internal audits, management reviews, continual improvement. Certification requires passing a Stage 1 (documentation review) and Stage 2 (implementation audit) by an accredited body. Surveillance audits follow annually, recertification every 3 years.

---

## ISMS scope definition

The ISMS scope is the first critical decision. It defines exactly which parts of the organisation, which systems, and which locations are included in the certification. Scope is documented and controlled.

Prvis guides scope definition through the context intake:
- Which business units or services are to be certified?
- Which systems and infrastructure are in scope?
- Which locations (physical and cloud)?
- Which interfaces to out-of-scope systems must be managed?

A narrowly defined scope (e.g. one product team, one data centre) is easier to certify but may not satisfy customer requirements. Prvis helps the organisation understand the trade-off given their specific customer obligations.

---

## Control decomposition — Clauses 4–10

ISO 27001 has 10 clauses. Clauses 1–3 are introductory. Clauses 4–10 are mandatory requirements.

### Clause 4 — Context of the Organisation

| Req ID | Requirement | Automation | Evidence |
|---|---|---|---|
| 4.1 | Internal and external issues documented | 🟡 | AI-generated PESTLE/context analysis from company profile, updated annually |
| 4.2 | Interested parties and requirements identified | 🟡 | AI-generated stakeholder register from customer obligations, regulatory context |
| 4.3 | ISMS scope documented | 🔵 | Scope statement — human defines, Prvis structures and stores |
| 4.4 | ISMS established and maintained | 🟢 | Prvis platform itself is evidence — control records, continuous monitoring active |

### Clause 5 — Leadership

| Req ID | Requirement | Automation | Evidence |
|---|---|---|---|
| 5.1 | Top management commitment | 🔵 | Management review records, policy approval records with executive sign-off |
| 5.2 | Information security policy | 🟡 | AI-generated policy from context, approved by exec and published |
| 5.3 | ISMS roles and responsibilities | 🟡 | AI-generated RACI from context and team structure |

**Critical note — 5.1:**
Top management commitment is one of the most common audit findings. Auditors look for evidence that senior leadership is actively engaged, not just that a policy document exists. Evidence includes management review meeting records where the CISO reports to the board or equivalent, board-level approval of the ISMS policy, and management review action items tracked to completion. Prvis structures all of this — generates the agenda, captures the record, tracks the actions. Future: meeting transcription pipeline automates minute generation.

**Future automation for meeting minutes:**
Current approach: Prvis generates meeting agenda from current ISMS status and open risks. Human chair runs the meeting, enters outcomes into Prvis structured form. Prvis generates formatted minutes. Human approves. Stored with timestamp.

Future approach (requires capabilities listed at end of document): Meeting recorded → transcribed via Whisper → AI extracts attendees, decisions, action items → structured minutes generated → human reviews and approves in 5 minutes instead of writing from scratch.

### Clause 6 — Planning

| Req ID | Requirement | Automation | Evidence |
|---|---|---|---|
| 6.1.1 | Risk assessment process defined | 🟡 | AI-generated risk methodology document |
| 6.1.2 | Risk assessment conducted | 🟡 | AI-populated risk register from context + connectors, human reviews and accepts |
| 6.1.3 | Risk treatment plan | 🟡 | AI-generated treatment plan, human approves and assigns owners |
| 6.1.3d | Statement of Applicability (SoA) | 🟡 | AI-generated SoA with justifications for all 93 Annex A controls |
| 6.1.3e | Risk owners accept residual risk | 🔵 | Risk acceptance records captured in Prvis with owner sign-off |
| 6.2 | Information security objectives | 🟡 | AI-generated objectives from context and risk assessment |
| 6.3 | Planning of changes | 🟢 | GitHub change records, Jira tickets |

**Statement of Applicability (SoA):**
The SoA is a mandatory document unique to ISO 27001. It lists all 93 Annex A controls, states whether each is applicable or not applicable, justifies exclusions, and cross-references to the risk treatment plan. Prvis generates an initial SoA from the organisation's context — controls related to physical security at a remote office are not applicable for a fully remote company, controls related to development are not applicable for a company that doesn't develop software, etc. Human reviews and approves. Prvis maintains the SoA as a live document, updating it when context changes.

### Clause 7 — Support

| Req ID | Requirement | Automation | Evidence |
|---|---|---|---|
| 7.1 | Resources provided | 🔵 | Budget allocation records, team documentation |
| 7.2 | Competence of ISMS personnel | 🔵 | Training records, qualifications, CVs for key roles |
| 7.3 | Awareness | 🟡 | Training completion records (future: KnowBe4 integration), awareness communications |
| 7.4 | Communication | 🟡 | Communication plan generated from context |
| 7.5 | Documented information controlled | 🟢 | All documents in Prvis are version-controlled, access-controlled, timestamped |

### Clause 8 — Operation

| Req ID | Requirement | Automation | Evidence |
|---|---|---|---|
| 8.1 | Operational planning and control | 🟢 | Control monitoring active in Prvis |
| 8.2 | Information security risk assessment | 🟡 | Risk assessment conducted and documented (see 6.1.2) |
| 8.3 | Information security risk treatment | 🟡 | Treatment plan implemented, evidence collected from connectors |

### Clause 9 — Performance Evaluation

| Req ID | Requirement | Automation | Evidence |
|---|---|---|---|
| 9.1 | Monitoring, measurement, analysis | 🟢 | Prvis continuous monitoring reports, KPI dashboards |
| 9.2 | Internal audit | 🔵 | Prvis generates audit programme, auditor uses Prvis to record findings |
| 9.3 | Management review | 🔵 | Prvis generates agenda, captures outcomes, generates minutes |

**Clause 9.2 — Internal audit:**
ISO 27001 requires internal audits at planned intervals. The audit must be independent (the auditor cannot audit their own work). Prvis generates the audit programme covering all in-scope controls. For each control sampled, the auditor records: evidence reviewed, assessment of effectiveness, finding (conforming / observation / minor nonconformity / major nonconformity). Prvis generates the audit report. Nonconformities become remediation tasks. Audit records are stored as evidence for clause 9.2.

Prvis consultants can serve as internal auditors for organisations without internal audit capability. This is a billable service delivered through the platform.

### Clause 10 — Improvement

| Req ID | Requirement | Automation | Evidence |
|---|---|---|---|
| 10.1 | Continual improvement | 🟢 | Prvis tracks control trends over time — showing improvement |
| 10.2 | Nonconformity and corrective action | 🟢 | Nonconformities in Prvis linked to corrective actions with status tracking |

---

## Control decomposition — Annex A (93 controls, 4 themes)

### Theme 5 — Organisational Controls (37 controls)

| Control | Name | Automation | Connector | Notes |
|---|---|---|---|---|
| 5.1 | Policies for information security | 🟡 | — | AI-generates full policy suite from context |
| 5.2 | Information security roles and responsibilities | 🟡 | — | RACI generated from context |
| 5.3 | Segregation of duties | 🟢 | GitHub, Jira, Okta | Access control configuration confirms SoD in development, admin functions |
| 5.4 | Management responsibilities | 🔵 | — | Management review records |
| 5.5 | Contact with authorities | 🟡 | — | AI-generated procedure for contacting relevant authorities (NCSC, ICO, NCA) |
| 5.6 | Contact with special interest groups | 🟡 | — | AI-generated list of relevant groups for industry/geography |
| 5.7 | Threat intelligence *(NEW 2022)* | 🟢 | Threat feeds (future) | Currently: manual subscription to NCSC, CISA alerts. Future: automated threat feed ingestion |
| 5.8 | Information security in project management | 🟡 | Jira | AI-generated security checklist for projects, Jira epic template |
| 5.9 | Inventory of information and other assets | 🟢 | AWS/Azure/GCP, GitHub | Infrastructure inventory auto-generated from cloud connectors |
| 5.10 | Acceptable use of information and assets | 🟡 | — | AI-generated AUP from context |
| 5.11 | Return of assets | 🔵 | HRIS (future) | Offboarding checklist capture |
| 5.12 | Classification of information | 🟡 | — | AI-generated classification scheme from data types in context |
| 5.13 | Labelling of information | 🔴 | — | Manual — depends on document management system |
| 5.14 | Information transfer | 🟡 | — | AI-generated transfer policy |
| 5.15 | Access control | 🟢 | Okta, Entra, AWS IAM | Access model evidence from IdP and cloud IAM |
| 5.16 | Identity management | 🟢 | Okta, Entra | User lifecycle records — creation, modification, deletion |
| 5.17 | Authentication information | 🟢 | Okta, GitHub | Password policy enforcement, MFA status for all users |
| 5.18 | Access rights | 🟢 | Okta, AWS IAM, GitHub | Role assignments, access reviews |
| 5.19 | Information security in supplier relationships | 🟢 | Prvis vendor questionnaires | Vendor assessment records |
| 5.20 | Addressing security in supplier agreements | 🟡 | — | AI-generated security clauses for contracts |
| 5.21 | Managing ICT supply chain | 🟢 | Prvis vendor assessments | Supply chain risk assessment records |
| 5.22 | Monitoring and review of supplier services | 🔵 | — | Supplier review records captured in Prvis |
| 5.23 | Information security for cloud services *(NEW 2022)* | 🟢 | AWS/Azure/GCP | Cloud configuration compliance assessment |
| 5.24 | Information security incident management planning | 🟡 | — | AI-generated incident response plan |
| 5.25 | Assessment and decision on security events | 🔵 | CrowdStrike | Incident triage records in Prvis |
| 5.26 | Response to security incidents | 🔵 | — | Incident response records captured in Prvis |
| 5.27 | Learning from security incidents | 🔵 | — | Post-incident review records |
| 5.28 | Collection of evidence | 🟡 | — | AI-generated evidence preservation procedure |
| 5.29 | Information security during disruption | 🟡 | — | AI-generated BCP/DR plan |
| 5.30 | ICT readiness for business continuity *(NEW 2022)* | 🟡 | AWS Backup, Azure Backup | BCP test records, recovery time evidence |
| 5.31 | Legal, statutory, regulatory requirements | 🟡 | — | AI-generated legal register from context (jurisdiction, industry) |
| 5.32 | Intellectual property rights | 🟡 | GitHub | Open source licence scan (future: automated) |
| 5.33 | Protection of records | 🟢 | AWS/Azure storage configs | Retention configuration, encryption evidence |
| 5.34 | Privacy and protection of personal information | 🟡 | — | GDPR/privacy documentation generated from context (links to GDPR spec) |
| 5.35 | Independent review of information security | 🔵 | — | Third-party audit or pen test records |
| 5.36 | Compliance with policies and procedures | 🟢 | All connectors | Continuous compliance evidence from connector monitoring |
| 5.37 | Documented operating procedures | 🟡 | — | AI-generated SOPs from context |

### Theme 6 — People Controls (8 controls)

| Control | Name | Automation | Connector | Notes |
|---|---|---|---|---|
| 6.1 | Screening | 🔴 | HRIS (future) | Background check records — manual upload currently |
| 6.2 | Terms and conditions of employment | 🟡 | — | AI-generated security obligations for employment contracts |
| 6.3 | Information security awareness, education, training | 🔴 | KnowBe4 (future) | Training completion records — manual until training platform integration |
| 6.4 | Disciplinary process | 🟡 | — | AI-generated disciplinary procedure for IS violations |
| 6.5 | Responsibilities after termination | 🔵 | HRIS + Okta | Offboarding checklist with access revocation confirmation |
| 6.6 | Confidentiality or non-disclosure agreements | 🔴 | DocuSign (future) | NDA records — manual upload until e-signature integration |
| 6.7 | Remote working | 🟡 | MDM/Jamf | AI-generated remote working policy, device compliance evidence |
| 6.8 | Information security event reporting | 🔵 | — | Incident reporting records in Prvis |

### Theme 7 — Physical Controls (14 controls)

Physical controls are the most difficult to automate. Most require evidence from physical security systems or manual attestation.

| Control | Name | Automation | Notes |
|---|---|---|---|
| 7.1 | Physical security perimeters | 🔴 | Manual attestation or physical security system integration (future) |
| 7.2 | Physical entry | 🔴 | Badge reader logs — manual upload until physical security API integration |
| 7.3 | Securing offices, rooms, facilities | 🔴 | Manual attestation |
| 7.4 | Physical security monitoring | 🔴 | CCTV/monitoring system integration (future) |
| 7.5 | Protecting against physical and environmental threats | 🔴 | Manual attestation |
| 7.6 | Working in secure areas | 🟡 | AI-generated secure area procedures |
| 7.7 | Clear desk and clear screen | 🔴 | Manual attestation — spot checks |
| 7.8 | Equipment siting and protection | 🔴 | Manual attestation |
| 7.9 | Security of assets off-premises | 🟡 | AI-generated off-premises asset policy, MDM device tracking |
| 7.10 | Storage media | 🔴 | Manual attestation |
| 7.11 | Supporting utilities | 🔴 | Manual attestation or data centre SLA documentation |
| 7.12 | Cabling security | 🔴 | Manual attestation |
| 7.13 | Equipment maintenance | 🔴 | Maintenance records — manual upload |
| 7.14 | Secure disposal or re-use | 🔴 | Disposal records — manual upload |

**Note on physical controls:**
For organisations using colocation data centres or cloud-only infrastructure, many physical controls are satisfied by the cloud provider's certifications (AWS SOC 2, ISO 27001 etc.). Prvis extracts the relevant evidence from cloud provider certification reports and maps it to the applicable controls automatically. For controls that apply to the organisation's own premises, manual evidence is required until physical security system integrations are available.

### Theme 8 — Technological Controls (34 controls)

| Control | Name | Automation | Connector | Notes |
|---|---|---|---|---|
| 8.1 | User endpoint devices | 🟢 | Jamf, CrowdStrike | Device inventory, encryption status, MDM enrolment |
| 8.2 | Privileged access rights | 🟢 | Okta, AWS IAM | Privileged account list, access reviews |
| 8.3 | Information access restriction | 🟢 | Okta, AWS IAM, GitHub | Access control evidence |
| 8.4 | Access to source code | 🟢 | GitHub | Repository access list, branch permissions |
| 8.5 | Secure authentication | 🟢 | Okta, Entra | MFA status, authentication policy |
| 8.6 | Capacity management | 🟢 | AWS CloudWatch | Resource utilisation metrics |
| 8.7 | Protection against malware | 🟢 | CrowdStrike, Jamf | AV deployment and update status |
| 8.8 | Management of technical vulnerabilities | 🟢 | GitHub Dependabot, AWS Inspector | Vulnerability scan results, patch status |
| 8.9 | Configuration management | 🟢 | AWS Config, GitHub | IaC configuration, baseline compliance |
| 8.10 | Information deletion *(NEW 2022)* | 🟡 | — | Data deletion procedure, deletion records |
| 8.11 | Data masking *(NEW 2022)* | 🟡 | — | Data masking policy, evidence of masking in non-production environments |
| 8.12 | Data leakage prevention *(NEW 2022)* | 🔴 | DLP tool (future) | DLP configuration evidence |
| 8.13 | Information backup | 🟢 | AWS Backup, Azure Backup | Backup configuration, test results |
| 8.14 | Redundancy of information processing facilities | 🟢 | AWS/Azure multi-AZ config | Architecture evidence |
| 8.15 | Logging | 🟢 | AWS CloudTrail, Azure Monitor | Logging enabled confirmation, log retention |
| 8.16 | Monitoring activities *(NEW 2022)* | 🟢 | CrowdStrike, SIEM | Monitoring active, alert records |
| 8.17 | Clock synchronisation | 🟢 | AWS/Azure NTP config | NTP configuration evidence |
| 8.18 | Use of privileged utility programs | 🟢 | AWS IAM, Okta | Privileged tool access control evidence |
| 8.19 | Installation of software on operational systems | 🟢 | Jamf, MDM | Software installation controls evidence |
| 8.20 | Networks security | 🟢 | AWS VPC, Azure NSG | Network security configuration |
| 8.21 | Security of network services | 🟢 | AWS, Azure | Network service configuration |
| 8.22 | Segregation of networks | 🟢 | AWS VPC, subnet configuration | Network segmentation evidence |
| 8.23 | Web filtering *(NEW 2022)* | 🟡 | DNS filter (future) | Web filtering policy, implementation evidence |
| 8.24 | Use of cryptography | 🟢 | AWS KMS, certificate manager | Encryption configuration, key management |
| 8.25 | Secure development lifecycle | 🟢 | GitHub | Branch protection, code review requirements, SAST scan results |
| 8.26 | Application security requirements | 🟡 | — | AI-generated security requirements template |
| 8.27 | Secure system architecture and engineering principles | 🟡 | — | AI-generated architecture documentation |
| 8.28 | Secure coding | 🟡 | GitHub, SonarQube (future) | Coding standards, SAST results |
| 8.29 | Security testing in development and acceptance | 🟢 | GitHub Actions | SAST/DAST pipeline evidence |
| 8.30 | Outsourced development | 🟡 | — | Development security requirements for outsourced code |
| 8.31 | Separation of development, test, and production | 🟢 | AWS accounts, GitHub environments | Environment separation configuration |
| 8.32 | Change management | 🟢 | GitHub, Jira | Change management records |
| 8.33 | Test information | 🟡 | — | Test data policy, anonymisation evidence |
| 8.34 | Protection of information systems during audit | 🔵 | — | Audit access control records |

---

## ISMS management review — detailed workflow

ISO 27001 clause 9.3 requires management reviews at planned intervals. This is typically quarterly or annually depending on the organisation's maturity. The review must cover specific mandatory inputs and produce specific outputs.

**Mandatory review inputs (ISO 27001 clause 9.3.2):**
- Status of actions from previous reviews
- Changes in external and internal issues relevant to the ISMS
- Feedback on performance including trends in nonconformities, monitoring results, audit results
- Fulfilment of information security objectives
- Status of risk assessment and risk treatment plan

**Mandatory review outputs (ISO 27001 clause 9.3.3):**
- Decisions on continual improvement opportunities
- Resource requirements
- Any changes to the ISMS

**Prvis management review workflow:**

1. **Agenda generation (automated):** Prvis generates the review agenda from current state — open nonconformities, objective status, risk treatment plan status, any incidents since last review, audit findings.

2. **Pre-read pack (automated):** Prvis generates a pre-read document with all mandatory inputs, showing trends in control status, open risks, and progress since last review.

3. **Meeting capture (current — structured form):** Meeting facilitator enters outcomes against each agenda item in Prvis structured form. Attendees recorded. Decisions and action items captured.

4. **Minutes generation (current):** Prvis generates formatted minutes from structured form data. Management approves. Stored with timestamp.

5. **Action tracking:** Actions assigned in the review become tracked items in Prvis with owners and due dates.

6. **Future — automated transcription:**
   - Requirements: Meeting recording capability, transcription service (Whisper API or cloud equivalent), speaker diarisation, attendee identification
   - What it unlocks: Reduces management review burden from ~2 hours (meeting + 1 hour writing minutes) to ~30 minutes (meeting, 10 minutes reviewing AI-generated minutes)
   - Dependencies: Recording infrastructure, transcription pipeline, calendar integration for attendee identification
   - Estimated effort when capabilities available: 3-4 weeks

---

## Tabletop exercise scenarios for ISO 27001

| Scenario | Clause / Annex A relevance |
|---|---|
| Data breach involving EU personal data | 5.24–5.28, GDPR Article 33/34 |
| Cloud provider major outage | 5.30, 8.14, A1.3 |
| Ransomware on critical systems | 5.24–5.28, 8.13 |
| Unauthorised access by contractor | 5.19, 6.5, 8.2 |
| Significant change to ISMS scope | 6.3, 8.1 |
| Loss of key personnel (CISO, security lead) | 5.2, 5.3, 7.2 |
| Physical security breach | 7.1–7.4 |
| Supplier security incident | 5.19–5.22 |

---

## Implementation status

| Phase | Description | Status |
|---|---|---|
| Phase 1 | Framework data model | 📋 Not started |
| Phase 2 | SoA generation from context | 📋 Not started |
| Phase 3 | Clause 4-6 evidence and AI artefacts | 📋 Not started |
| Phase 4 | Clause 7-10 and internal audit workflow | 📋 Not started |
| Phase 5 | Annex A automation — Theme 8 (technological) via connectors | 📋 Not started |
| Phase 6 | Management review workflow | 📋 Not started |
| Phase 7 | Full 93-control coverage | 📋 Not started |

---

## Future automation capabilities needed

| Capability | Controls unlocked | Priority |
|---|---|---|
| Meeting transcription pipeline | 5.1 (policy review), 9.3 (management review), 5.26 (incident review) | High |
| HR system integration | 6.1 screening, 6.5 termination, 7.2 physical access | High |
| Security awareness platform (KnowBe4/Proofpoint) | 6.3 training completion | High |
| Physical security system APIs | Theme 7 physical controls | Medium |
| DLP tool integration | 8.12 data leakage prevention | Medium |
| Threat intelligence feed | 5.7 threat intelligence | Medium |
| DocuSign/e-signature integration | 6.6 NDAs, policy acknowledgements | Medium |
| DNS filtering integration | 8.23 web filtering | Low |
| SonarQube/SAST integration | 8.28 secure coding | Low |
