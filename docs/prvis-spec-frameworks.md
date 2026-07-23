# Prvis GRC — Remaining Framework Specifications

**Version:** 1.0  
**Date:** June 2026  
**Status:** Specification complete — implementation pending  
**Linked to:** prvis-grc-product-vision.md, GOALS-2026-05-16.md

---

# FedRAMP Moderate Framework Specification

## What it is and who needs it

FedRAMP (Federal Risk and Authorisation Management Program) is a US government programme that standardises security assessment, authorisation, and continuous monitoring for cloud services used by federal agencies. FedRAMP Moderate applies to systems where compromise would have serious adverse effect — it covers the majority of SaaS tools used by federal agencies.

**Who needs it:** Any cloud service provider (CSP) seeking contracts with US federal agencies. Without a FedRAMP Authority to Operate (ATO), a CSP cannot be used by federal agencies. The demand is almost always driven by a specific federal agency customer or procurement requirement.

**Effort and timeline:** FedRAMP Moderate is the most demanding of the frameworks in this document. The System Security Plan (SSP) alone is typically 300+ pages. The formal assessment by a 3PAO (Third Party Assessment Organisation) takes 3-6 months. Total timeline from start to ATO is typically 12-18 months. This is not a framework a company can pursue without dedicated resources.

---

## Control decomposition — key control families

FedRAMP Moderate uses the NIST SP 800-53 Rev 5 control catalogue. There are 325 controls at Moderate baseline. The table below covers the highest-priority families.

**Automation classification — same key as other specs.**

### AC — Access Control (25 controls at Moderate)

| Control | Automation | Connector | Notes |
|---|---|---|---|
| AC-2 Account Management | 🟢 | Okta, Entra | Account lifecycle, review records |
| AC-3 Access Enforcement | 🟢 | AWS IAM, Okta | Access control configuration |
| AC-6 Least Privilege | 🟢 | AWS IAM, GitHub | Privilege assignments, admin account count |
| AC-11 Session Lock | 🟢 | Okta, MDM | Session timeout configuration |
| AC-17 Remote Access | 🟢 | VPN/Zero Trust config | Remote access encryption, MFA evidence |
| AC-22 Publicly Accessible Content | 🟡 | — | AI-generated procedure, human reviews public content |

### AU — Audit and Accountability (12 controls)

| Control | Automation | Connector | Notes |
|---|---|---|---|
| AU-2 Event Logging | 🟢 | AWS CloudTrail, Azure Monitor | Auditable events configured |
| AU-3 Audit Record Content | 🟢 | CloudTrail | Record content verification |
| AU-9 Audit Protection | 🟢 | AWS S3 + bucket policy | Log immutability configuration |
| AU-11 Retention | 🟢 | AWS/Azure retention config | 90 days online, 1 year offline confirmed |
| AU-12 Generation | 🟢 | CloudTrail | All components generating audit records |

### CM — Configuration Management (11 controls)

| Control | Automation | Connector | Notes |
|---|---|---|---|
| CM-2 Baseline Configuration | 🟢 | AWS Config, GitHub | IaC baseline, configuration drift detection |
| CM-6 Configuration Settings | 🟢 | AWS Config | Hardening benchmark compliance |
| CM-7 Least Functionality | 🟢 | AWS security groups | Unnecessary services/ports closed |
| CM-8 Component Inventory | 🟢 | AWS/Azure inventory | Auto-generated asset inventory |

### IA — Identification and Authentication (11 controls)

| Control | Automation | Connector | Notes |
|---|---|---|---|
| IA-2 User Auth | 🟢 | Okta, Entra | All users authenticated, MFA status |
| IA-2(1) Network access - privileged | 🟢 | Okta MFA report | MFA for all privileged accounts |
| IA-2(2) Network access - non-privileged | 🟢 | Okta MFA report | MFA for all accounts |
| IA-4 Identifier Management | 🟢 | Okta | 90-day inactive account check |
| IA-5 Authenticator Management | 🟢 | Okta | Password policy, credential rotation |

### IR — Incident Response (7 controls)

| Control | Automation | Connector | Notes |
|---|---|---|---|
| IR-4 Handling | 🔵 | — | Incident records in Prvis, US-CERT notification within 1 hour of major incidents |
| IR-6 Reporting | 🔵 | — | US-CERT notification records |
| IR-8 Plan | 🟡 | — | AI-generated IRP, annual test records |

### SC — System Communications Protection (14 controls)

| Control | Automation | Connector | Notes |
|---|---|---|---|
| SC-7 Boundary Protection | 🟢 | AWS VPC, security groups | Network boundary configuration |
| SC-8 Transmission Confidentiality | 🟢 | AWS ACM, TLS config | Encryption in transit, FIPS validated |
| SC-28 Protection at Rest | 🟢 | AWS KMS, encryption config | FIPS 140-2/3 validated encryption |

## FedRAMP-specific requirements not covered by other frameworks

- **3PAO engagement:** Required — accredited third-party assessment organisation. Prvis generates the SSP, SAP inputs, and CRM. The 3PAO conducts the independent assessment.
- **FIPS 140-2/3 cryptography:** All cryptographic modules must be FIPS validated. Prvis verifies AWS/Azure crypto configurations against FIPS requirements.
- **US-CERT notification:** Major incidents must be reported to US-CERT within 1 hour. Prvis generates the notification template prepopulated from the incident record.
- **Continuous monitoring (ConMon):** Monthly vulnerability scans, annual penetration test, monthly POA&M updates. Prvis automates monthly scan evidence collection and generates POA&M updates.

## Implementation status

| Phase | Status |
|---|---|
| Control data model with 325 Moderate controls | 📋 Not started |
| FIPS validation verification | 📋 Not started |
| US-CERT notification workflow | 📋 Not started |
| SSP generation | 📋 Not started |
| ConMon automation | 📋 Not started |

---

# HIPAA Security Rule Framework Specification

## What it is and who needs it

The HIPAA Security Rule (45 CFR Part 164) establishes national standards for protecting electronic Protected Health Information (ePHI). It applies to covered entities (healthcare providers, health plans, healthcare clearinghouses) and their business associates (any company handling ePHI on behalf of a covered entity).

**Who needs it:** Any technology company providing services to US healthcare organisations where those services involve ePHI. This includes EHR vendors, health analytics platforms, patient communication tools, and any company storing or processing health data of US individuals.

**Business Associate Agreement (BAA):** Before handling ePHI, a Business Associate Agreement must be signed between the covered entity and the business associate. Prvis generates BAA templates from context and tracks execution status.

---

## Control decomposition

HIPAA Security Rule uses three safeguard categories: Administrative, Physical, and Technical. Each specification is either Required (must implement) or Addressable (implement if reasonable and appropriate, or document why not).

### Administrative Safeguards

| Specification | Req/Addr | Automation | Notes |
|---|---|---|---|
| Security Management — Risk Analysis | Required | 🟡 | AI risk assessment from context (ePHI systems, access patterns) |
| Security Management — Risk Management | Required | 🟡 | AI risk treatment plan |
| Security Management — Sanction Policy | Required | 🟡 | AI-generated sanction policy |
| Security Management — Activity Review | Required | 🟢 | CloudTrail / audit log review evidence |
| Assigned Security Responsibility | Required | 🔵 | Security officer designated, documented |
| Workforce Security — Authorisation | Addressable | 🟢 | Access authorisation records from IdP |
| Workforce Security — Termination | Addressable | 🟢 | Offboarding checklist, access revocation records |
| Information Access — Access Authorisation | Addressable | 🟢 | Access control records |
| Security Awareness Training | Addressable | 🔴 | Training completion records (KnowBe4 future) |
| Security Incident Response | Required | 🔵 | Incident records in Prvis |
| Contingency — Data Backup | Required | 🟢 | Backup configuration and test records |
| Contingency — DR Plan | Required | 🟡 | AI-generated DRP |
| Contingency — Emergency Mode | Required | 🟡 | AI-generated emergency operations procedure |
| Evaluation | Required | 🟢 | Continuous monitoring evidence from Prvis |
| Business Associate Contracts | Required | 🟡 | AI-generated BAA templates, execution tracking |

### Physical Safeguards

| Specification | Req/Addr | Automation | Notes |
|---|---|---|---|
| Facility Access — Contingency Operations | Addressable | 🔴 | Manual attestation or physical security integration (future) |
| Facility Access — Security Plan | Addressable | 🟡 | AI-generated facility security plan |
| Facility Access — Access Control | Addressable | 🔴 | Badge reader records — manual |
| Workstation Use | Required | 🟡 | AI-generated workstation use policy |
| Workstation Security | Required | 🟢 | MDM/Jamf — screen lock, encryption |
| Device/Media Disposal | Required | 🔴 | Disposal records — manual |
| Device/Media Re-use | Required | 🔴 | Sanitisation records — manual |

### Technical Safeguards

| Specification | Req/Addr | Automation | Notes |
|---|---|---|---|
| Access Control — Unique User ID | Required | 🟢 | Okta/Entra — unique account per user confirmed |
| Access Control — Emergency Access | Required | 🟡 | AI-generated break-glass procedure |
| Access Control — Automatic Logoff | Addressable | 🟢 | Session timeout configuration evidence |
| Access Control — Encryption/Decryption | Addressable | 🟢 | AWS KMS, encryption configuration |
| Audit Controls | Required | 🟢 | CloudTrail, application audit logs |
| Integrity Controls | Required | 🟢 | Data integrity monitoring configuration |
| Authentication | Required | 🟢 | Okta MFA, authentication policy |
| Transmission Security — Encryption | Addressable | 🟢 | TLS configuration, certificate management |

## HIPAA-specific automation consideration

**Breach risk assessment:** HIPAA breach analysis requires applying a four-factor test to determine if notification is required. Prvis guides the analyst through the four-factor test for each potential breach, captures the analysis, and generates the determination record.

**ePHI discovery:** Future — automated scan of connected systems to identify where ePHI may be stored (structured and unstructured). This is a significant capability gap across all compliance tools currently.

## Implementation status

All phases: 📋 Not started

---

# NIS2 Directive Framework Specification

## What it is and who needs it

The NIS2 Directive (Directive 2022/2555) replaces NIS1 and establishes cybersecurity requirements for essential and important entities in the EU. Transposed into national law by EU member states by October 2024.

**Who needs it:** Organisations operating in sectors designated as essential (energy, transport, banking, financial market infrastructure, health, drinking water, wastewater, digital infrastructure, ICT service management, public administration, space) or important (postal and courier, waste management, manufacturing of critical products, food, chemicals, digital providers). Also applies to managed service providers and cloud computing service providers above size thresholds.

**Key NIS2 requirements (Article 21):**
1. Risk analysis and information system security policies
2. Incident handling
3. Business continuity — backups, DR, crisis management
4. Supply chain security
5. Security in network and information systems acquisition, development, maintenance
6. Policies and procedures to assess effectiveness of cybersecurity risk management
7. Cyber hygiene and cybersecurity training
8. Policies on use of cryptography and encryption
9. Human resources security, access control, asset management
10. Multi-factor authentication

**Significant incident reporting (Article 23):** Early warning to national authority within 24 hours, notification within 72 hours, final report within 1 month.

---

## Control decomposition

### Article 21 — 10 Minimum Measures

| Measure | Automation | Connector | Notes |
|---|---|---|---|
| 21.1 Risk analysis and security policies | 🟡 | All connectors | AI risk analysis from context, policy generation |
| 21.2 Incident handling | 🔵 | — | Incident workflow in Prvis, 24h/72h notification records |
| 21.3 Business continuity | 🟡 | AWS/Azure Backup | AI-generated BCP, backup evidence, DR test records |
| 21.4 Supply chain security | 🟢 | Prvis vendor assessments | Supplier security assessment records |
| 21.5 Security in acquisition and development | 🟢 | GitHub | Secure development evidence, SAST results |
| 21.6 Policy effectiveness assessment | 🟢 | Prvis continuous monitoring | Monitoring reports, KPI trends |
| 21.7 Cyber hygiene and training | 🔴 | KnowBe4 (future) | Training completion records |
| 21.8 Cryptography | 🟢 | AWS KMS, TLS configs | Cryptography configuration evidence |
| 21.9 HR security, access control, asset management | 🟢 | Okta, AWS IAM, asset inventory | Access records, asset inventory |
| 21.10 Multi-factor authentication | 🟢 | Okta, Entra | MFA status — all accounts |

### Article 23 — Incident Notification Workflow

This is one of the most operationally critical requirements in NIS2. The notification timeline is strict:

- **24 hours:** Early warning to national CSIRT/competent authority — was it a significant incident? Was it caused by a cyberattack?
- **72 hours:** Initial notification — impact assessment, initial severity, indicators of compromise
- **1 month:** Final report — detailed description, type, root cause, remediation measures taken

Prvis generates notification templates prepopulated from the incident record at each stage. Tracks notification status and deadlines. Stores notification records as evidence.

**What constitutes a significant incident under NIS2:**
- Major disruption of services
- Financial loss above threshold
- Affected other natural or legal persons by causing considerable material or non-material damage

Prvis applies the significance criteria to each incident record and generates an assessment. Analyst reviews and confirms.

## Implementation status

All phases: 📋 Not started

---

# GDPR / UK GDPR Framework Specification

## What it is and who needs it

The General Data Protection Regulation (GDPR, Regulation 2016/679) governs processing of personal data of EU individuals. The UK GDPR is the retained EU law version applying post-Brexit. Both are enforced by supervisory authorities (ICO in UK, national DPAs in EU member states).

**Who needs it:** Any organisation that:
- Processes personal data of individuals in the EU or UK
- Offers goods or services to EU/UK individuals
- Monitors behaviour of EU/UK individuals

This is effectively every commercial organisation with any EU or UK presence, customers, or employees.

**Key obligations:**
- Lawful basis for every processing activity
- Article 30 Records of Processing Activities (RoPA)
- Data subject rights (access, rectification, erasure, portability, objection)
- Data breach notification within 72 hours
- Data Protection Impact Assessments (DPIA) for high-risk processing
- Data Protection Officer (DPO) if required
- Cross-border transfer mechanisms

---

## Control decomposition

### Lawfulness and Transparency

| Obligation | Automation | Notes |
|---|---|---|
| Identify lawful basis for each processing activity | 🟡 | AI populates initial basis from context, DPO reviews |
| Privacy notice accurate and current | 🟡 | AI generates privacy notice from context (data types, purposes, retention) |
| Consent management | 🔴 | Consent platform integration future — manual evidence currently |
| Children's consent (under 13/16 depending on member state) | 🟡 | AI flags processing that may involve children, generates age verification procedure |

### Article 30 — Records of Processing Activities (RoPA)

| Obligation | Automation | Notes |
|---|---|---|
| Maintain RoPA for each processing activity | 🟡 | AI generates initial RoPA from context, data types, connected systems inventory |
| RoPA reviewed and updated | 🔵 | Review workflow in Prvis, annual review prompt |
| RoPA available to supervisory authority on request | 🟢 | Prvis generates RoPA export on demand |

### Data Subject Rights

| Right | Automation | Notes |
|---|---|---|
| Right of access (Article 15) — respond within 1 month | 🔵 | DSAR workflow in Prvis — tracks receipt, deadline, response |
| Right to rectification (Article 16) | 🔵 | Rectification request workflow, correction evidence |
| Right to erasure (Article 17) | 🔵 | Erasure request workflow — multi-system deletion checklist generated from connected systems |
| Right to data portability (Article 20) | 🟡 | AI generates data export from connected systems (where technically feasible) |
| Right to object (Article 21) | 🔵 | Objection workflow, processing cessation evidence |
| Withdraw consent (Article 7.3) | 🔵 | Consent withdrawal workflow |

**Note on erasure:** The right to erasure is operationally complex. Prvis generates a checklist of all systems (from connected system inventory) where the data subject's data may exist. Operator confirms deletion from each system. This cannot be fully automated until all systems have API-accessible deletion endpoints.

### Data Breach — Article 33/34

| Obligation | Automation | Notes |
|---|---|---|
| Detect breach | 🟢 | Security monitoring from connectors |
| 72-hour notification to supervisory authority | 🔵 | Prvis generates notification template from incident record, tracks deadline |
| Notification to individuals if high risk | 🟡 | AI assesses risk, generates notification draft |
| Maintain breach register | 🟢 | All breach records in Prvis with timestamps |

### DPIA — Data Protection Impact Assessment

Required for high-risk processing: new technologies, large-scale processing of special category data, systematic monitoring of public areas.

| Obligation | Automation | Notes |
|---|---|---|
| Identify when DPIA required | 🟡 | AI flags new processing activities that may require DPIA from context |
| Conduct DPIA | 🟡 | AI generates DPIA framework from processing description, DPO completes |
| Consult supervisory authority if residual risk remains high | 🔵 | Consultation workflow with documentation |

## Implementation status

All phases: 📋 Not started

---

# PCI DSS v4.0 Framework Specification

## What it is and who needs it

PCI DSS (Payment Card Industry Data Security Standard) v4.0 is the mandatory standard for organisations that store, process, or transmit payment card data. Published by the PCI Security Standards Council, it is enforced by card brands (Visa, Mastercard, Amex, Discover) through acquiring banks.

**Who needs it:** Any merchant or service provider that:
- Accepts, transmits, or stores cardholder data
- Any service provider that handles cardholder data on behalf of merchants

Compliance is validated annually, either through a Qualified Security Assessor (QSA) for larger merchants/service providers or through a Self-Assessment Questionnaire (SAQ) for smaller organisations.

**v4.0 changes from v3.2.1 (effective March 2024):**
- MFA required for ALL access to the CDE (expanded from privileged only)
- Targeted risk analysis — customised approach allows organisations to justify alternative controls
- New requirements for phishing-resistant authentication
- Enhanced e-commerce security requirements
- Updated password requirements (12 characters minimum)

---

## Control decomposition — 12 requirements

### Requirements 1–4 — Secure Network

| Requirement | Sub-control | Automation | Connector | Notes |
|---|---|---|---|---|
| 1.1–1.5 Network security controls | Firewall rules, DMZ, network diagram | 🟢 | AWS VPC, security groups | Network configuration evidence |
| 2.1–2.3 Secure configurations | Hardening, default credentials, unnecessary functions | 🟢 | AWS Config, CrowdStrike | Configuration benchmark evidence |
| 3.1–3.6 Protect stored account data | Retention, SAD not stored, PAN protection, key management | 🟡 | AWS KMS | Data retention policy, encryption evidence |
| 4.1–4.3 Protect data in transit | TLS, certificate management | 🟢 | AWS ACM, TLS scans | TLS configuration, certificate validity |

### Requirements 5–8 — Protect and Monitor

| Requirement | Sub-control | Automation | Connector | Notes |
|---|---|---|---|---|
| 5.1–5.4 Malware protection | AV deployment, updates, phishing protection | 🟢 | CrowdStrike, Jamf | Deployment and update evidence |
| 6.1–6.5 Secure development | Vulnerability management, secure SDLC, WAF | 🟢 | GitHub, AWS WAF | Patch records, SAST evidence, WAF configuration |
| 7.1–7.3 Access restriction | Need-to-know, access model, access review | 🟢 | Okta, AWS IAM | Access control evidence, 6-month review records |
| 8.1–8.7 User authentication | Unique IDs, MFA for all CDE access, password policy | 🟢 | Okta, Entra | MFA status, password policy evidence |

### Requirements 9–12 — Maintain and Monitor

| Requirement | Sub-control | Automation | Connector | Notes |
|---|---|---|---|---|
| 9.1–9.5 Physical security | CDE access control, visitor management, POI device protection | 🔴 | Physical security systems (future) | Manual evidence currently |
| 10.1–10.7 Logging | Audit logs, log protection, daily review, 12-month retention | 🟢 | CloudTrail, SIEM | Log configuration and retention evidence |
| 11.1–11.6 Security testing | Wireless scanning, vulnerability scans, penetration testing, IDS/IPS, change detection | 🟢/🔴 | AWS Inspector, external scanner | Automated scan evidence; pen test manual upload |
| 12.1–12.10 Security policies | Policy, risk assessment, awareness, incident response, targeted risk analysis | 🟡 | — | AI-generated policy suite and risk analysis |

## PCI DSS targeted risk analysis (v4.0)

PCI DSS v4.0 introduced the "customised approach" allowing organisations to meet the intent of a requirement using alternative controls if they can demonstrate equivalent effectiveness through a targeted risk analysis. Prvis guides this process:

1. Identify requirements where customised approach is being used
2. AI generates the risk analysis framework for each customised approach
3. Human completes the analysis with specific evidence
4. QSA reviews and validates

## Implementation status

All phases: 📋 Not started

---

# Cyber Essentials Plus Framework Specification

## What it is and who needs it

Cyber Essentials is a UK government-backed certification scheme operated by IASME on behalf of the NCSC (National Cyber Security Centre). It covers five technical controls. Cyber Essentials Plus adds hands-on verification by a certifying body.

**Who needs it:**
- UK government suppliers — required for contracts involving handling personal information or providing certain technical products/services
- NHS suppliers — required for many NHS Digital contracts
- Any UK organisation seeking a baseline security certification
- Companies where customers require security evidence but cannot justify ISO 27001 yet

**Annual renewal required.** The scheme requirements are updated periodically — currently on the January 2025 version.

---

## Control decomposition — 5 technical controls

### 1. Firewalls

| Control | Automation | Connector | Notes |
|---|---|---|---|
| Boundary firewall at network perimeter | 🟢 | AWS security groups, Azure NSG | Network boundary configuration |
| Default admin credentials changed | 🟢 | AWS Config | No default credential evidence |
| Unnecessary accounts removed | 🟢 | Okta, Entra | Account review evidence |
| Inbound connections blocked by default | 🟢 | AWS security groups | Inbound rule review — deny by default |
| Software firewall on all devices | 🟢 | Jamf, CrowdStrike | Host firewall status on all endpoints |
| Home worker device coverage | 🟢 | MDM/Jamf | Device compliance, VPN or ZTNA evidence |

### 2. Secure Configuration

| Control | Automation | Connector | Notes |
|---|---|---|---|
| Unnecessary software removed | 🟢 | Jamf, CrowdStrike | Software inventory, unnecessary apps |
| Default passwords changed | 🟢 | Okta, AWS Config | Default credential scan |
| Administrative accounts limited | 🟢 | Okta, Entra | Admin account count and justification |
| Admin accounts not used for email/browsing | 🟡 | — | Procedural control — policy and awareness evidence |
| Known compromised passwords blocked | 🟢 | Okta Policies | Breached password check enabled |

### 3. Security Update Management

| Control | Automation | Connector | Notes |
|---|---|---|---|
| Critical/high patches within 14 days | 🟢 | GitHub Dependabot, AWS Inspector, Jamf | Patch status, age of unpatched CVEs |
| Unsupported software removed | 🟢 | Jamf, AWS Config | Software version inventory, EOL detection |
| Auto-update where available | 🟢 | Jamf | Auto-update configuration |

**This is the control most commonly failed.** Prvis monitors patch status continuously. If any critical CVE is older than 14 days on any in-scope device, the control fails immediately and an alert fires.

### 4. User Access Control

| Control | Automation | Connector | Notes |
|---|---|---|---|
| User accounts require authentication | 🟢 | Okta, Entra | All accounts authenticated |
| Standard user privileges by default | 🟢 | Okta, AWS IAM | Default role assignment |
| MFA for cloud services accessible from internet | 🟢 | Okta MFA report | MFA status — all cloud service accounts |
| MFA for administrative access | 🟢 | Okta, Entra | MFA for all admin accounts |
| Privileged accounts not used for email/browsing | 🟡 | — | Procedural — policy and awareness |

### 5. Malware Protection

| Control | Automation | Connector | Notes |
|---|---|---|---|
| Anti-malware on all in-scope devices | 🟢 | CrowdStrike, Jamf | Deployment status on all devices |
| Daily signature updates | 🟢 | CrowdStrike | Update timestamp evidence |
| Real-time scanning | 🟢 | CrowdStrike | Real-time scan configuration |
| Sandboxing in browser | 🟢 | Jamf, Chrome policy | Browser sandbox configuration |

## CE Plus verification scope

The certifying body will conduct:
- External vulnerability scan from the internet
- Internal vulnerability scan from within the network
- Authenticated scan of in-scope devices
- MFA verification
- Patch level review on sample devices
- User account configuration review

Prvis generates the scope document for the certifying body and prepares the evidence pack.

## Implementation status

All phases: 📋 Not started

---

# ISO 42001:2023 AI Management System Specification

## What it is and who needs it

ISO/IEC 42001:2023 is the first international standard for AI Management Systems (AIMS). It follows the same high-level structure as ISO 27001 and other ISO management system standards. Certification is by accredited certification bodies.

**Who needs it:**
- Any organisation developing, deploying, or using AI systems in a significant way
- Organisations selling AI products to regulated industries (healthcare, finance, public sector)
- Companies where customers are requiring AI governance assurance
- Companies subject to EU AI Act requirements (which will reference ISO 42001 as a means of conformity)
- UK organisations where the UK AI Safety Institute has engaged

**EU AI Act relevance:** The EU AI Act (applicable from August 2024 in phases) requires providers of high-risk AI systems to implement risk management systems, ensure data governance, maintain technical documentation, and enable human oversight. ISO 42001 certification is expected to be one of the primary routes to demonstrating conformity with AI Act requirements for in-scope organisations.

---

## Control decomposition

### Organisational context and governance

| Control | Automation | Notes |
|---|---|---|
| AI policy established and communicated | 🟡 | AI-generated policy from context — what AI systems are in use, purpose, ethical principles |
| AI system inventory maintained | 🟢 | Connected system scan identifies AI/ML components. Manual review required for completeness |
| AI governance roles assigned | 🟡 | RACI generated from context |
| Stakeholder requirements for AI documented | 🟡 | AI generates stakeholder analysis from context (customers, regulators, employees) |

### Risk management

| Control | Automation | Notes |
|---|---|---|
| AI risk assessment conducted | 🟡 | AI generates initial risk assessment from AI system inventory and context |
| High-risk AI systems classified | 🟡 | AI applies EU AI Act and ISO 42001 risk classification to each AI system |
| Human rights impact assessed | 🟡 | AI generates impact assessment framework, human completes for each system |
| Bias testing performed | 🔴 | Requires access to training data and model outputs — manual or third-party testing |

### Transparency and explainability

| Control | Automation | Notes |
|---|---|---|
| Technical documentation maintained | 🟡 | AI generates documentation template for each AI system |
| Disclosure to individuals when subject to AI decisions | 🟡 | AI generates disclosure notices from context |
| Explainability appropriate to risk level | 🔴 | Requires model-level analysis — manual or third-party assessment |

### Lifecycle controls

| Control | Automation | Notes |
|---|---|---|
| Development methodology documented | 🟡 | AI generates AI development policy from context |
| Data quality requirements enforced | 🔴 | Data quality validation — requires access to training pipeline |
| Model performance monitored | 🟢 | Integration with ML monitoring platforms (future: MLflow, Weights & Biases) |
| Model drift detected | 🟡 | Performance monitoring configuration, drift threshold documentation |

## Future automation capabilities for ISO 42001

| Capability | Controls unlocked | Priority |
|---|---|---|
| ML model monitoring integration (MLflow, W&B) | Lifecycle controls — performance monitoring | High |
| Training data provenance tracking | Data governance controls | Medium |
| Automated bias detection integration | Risk management — bias testing | Medium |
| EU AI Act compliance overlay | Cross-regulation mapping | High |

## Implementation status

All phases: 📋 Not started

---

# DPDP Act 2023 Framework Specification

## What it is and who needs it

The Digital Personal Data Protection Act 2023 (DPDP Act) is India's comprehensive data protection legislation. It received Presidential assent on 11 August 2023. The Act applies to processing of digital personal data within India and to processing of personal data outside India where it relates to offering goods or services to individuals in India.

**Who needs it:**
- Any company processing personal data of Indian individuals
- Any company offering goods or services in India
- Technology companies with development teams in India (their employee data falls in scope)
- Companies with outsourcing or BPO operations in India

**Key distinction from GDPR:** The DPDP Act is consent-centric — almost all processing requires consent unless it falls under the specific "legitimate uses" exceptions. There is no equivalent of GDPR's legitimate interests basis.

---

## Control decomposition

### Data Fiduciary obligations

| Obligation | Automation | Notes |
|---|---|---|
| Determine fiduciary vs processor status | 🟡 | AI classifies based on context — who determines purposes and means |
| Significant Data Fiduciary (SDF) assessment | 🟡 | AI applies SDF criteria from context — volume of data, sensitivity, risk to rights |
| Consent notice — plain language, translated | 🟡 | AI generates consent notice in English and required Indian languages from context |
| Consent records maintained with timestamp | 🔴 | Consent management platform integration required |
| Purpose limitation enforcement | 🟡 | AI documents purposes, human confirms technical controls |
| Data minimisation | 🟡 | AI reviews data inventory against stated purposes |

### Consent management

| Obligation | Automation | Notes |
|---|---|---|
| Affirmative action consent mechanism | 🔴 | Requires front-end implementation — manual evidence |
| Separate consent per purpose | 🟡 | Consent architecture review |
| Consent withdrawal mechanism | 🔴 | Technical implementation — manual evidence |
| Records of consent — what, when, version of notice | 🔴 | Consent platform integration future |

### Data Principal rights

| Right | Automation | Notes |
|---|---|---|
| Right to information — data held | 🔵 | Request workflow in Prvis, response within prescribed timeline |
| Right to correction | 🔵 | Correction request workflow |
| Right to erasure | 🔵 | Multi-system erasure checklist |
| Right to grievance redressal | 🔵 | Grievance Officer contact published, 30-day resolution tracking |
| Right to nominate | 🟡 | Nomination mechanism procedure |

### Cross-border transfers

The DPDP Act restricts transfers to countries/territories notified by the Central Government as permissible. The whitelist has not yet been published as of the date of this specification.

| Obligation | Automation | Notes |
|---|---|---|
| Transfer destination assessment | 🟡 | AI maps data flows from context to destination countries |
| Whitelist compliance | 🟢 | Once whitelist published, automated check against connected system data flows |
| Transfer safeguards where required | 🟡 | AI generates transfer impact assessment |

### Significant Data Fiduciary additional requirements

For organisations classified as SDFs:
| Obligation | Automation | Notes |
|---|---|---|
| DPIA for each processing activity | 🟡 | AI generates DPIA framework |
| Data Auditor appointment | 🔵 | Auditor selection and engagement records |
| Algorithmic accountability | 🟡 | AI generates algorithmic transparency documentation |
| Data localisation compliance | 🟢 | Regional storage configuration from Prvis infrastructure |

## DPDP vs GDPR — key differences for organisations subject to both

| Topic | GDPR | DPDP Act |
|---|---|---|
| Lawful bases | 6 lawful bases | Consent + specific legitimate uses only |
| Legitimate interests | Available | Not available |
| DPO requirement | Risk-based | Not currently required (may change with rules) |
| Cookie consent | Required | Governed by consent requirements |
| Data retention | Policy-based | Until purpose fulfilled or consent withdrawn |
| Breach notification | 72 hours to DPA | To Data Protection Board — timeline in rules |
| Cross-border transfers | SCCs, adequacy, BCRs | Government whitelist |
| Penalties | 4% global turnover | Up to INR 250 crore (approx. $30M) per breach |

## Implementation status

All phases: 📋 Not started

---

# Summary — Future Automation Capabilities Required Across All Frameworks

The following capabilities appear across multiple framework specifications. Building these capabilities unlocks evidence automation across the majority of currently-manual controls.

| Capability | Frameworks unlocked | Estimated effort | Priority |
|---|---|---|---|
| Meeting transcription pipeline (recording + Whisper + diarisation + ingestion) | ISO 27001 (9.3), SOC 2 (CC1.4, CC9.1), NIS2 management | 3-4 weeks once infrastructure exists | High |
| HR system integration (Workday, BambooHR, HiBob) | ISO 27001 (6.1, 6.5), HIPAA (workforce security), SOC 2 (CC6.5) | 2-3 weeks per platform | High |
| Security awareness platform (KnowBe4, Proofpoint) | ISO 27001 (6.3), NIS2 (21.7), PCI DSS (12), CE Plus | 2-3 weeks per platform | High |
| Consent management platform integration | GDPR, DPDP Act, SOC 2 Privacy | 3-4 weeks | High |
| Physical security system APIs (Brivo, badge readers) | ISO 27001 Theme 7, HIPAA Physical, CE Plus | 4-6 weeks per platform | Medium |
| Penetration test platform integration (HackerOne, Cobalt) | ISO 27001, SOC 2, FedRAMP, PCI DSS | 3-4 weeks per platform | Medium |
| ML model monitoring integration (MLflow, W&B) | ISO 42001 lifecycle controls | 3-4 weeks | Medium |
| DLP tool integration | ISO 27001 (8.12), SOC 2 Confidentiality | 3-4 weeks per platform | Medium |
| Calendar integration for meeting context | All frameworks requiring management reviews | 1-2 weeks | Medium |
| DocuSign/e-sign integration (policy acknowledgements, NDAs) | ISO 27001, HIPAA, SOC 2 | 1-2 weeks | Medium |
| EU AI Act compliance overlay | ISO 42001, AI governance | 4-6 weeks once Act fully applicable | Low |
| ePHI discovery scan | HIPAA | 6-8 weeks | Low |
| DPDP transfer whitelist monitoring | DPDP Act | 1 week once whitelist published | Low |
