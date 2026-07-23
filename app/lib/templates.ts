export interface TemplateSection {
  title: string
  content: string
}

export interface Template {
  id: string
  slug: string
  category: string
  title: string
  description: string
  languages: string[]
  sections: TemplateSection[]
  tags: string[]
  requiredPlan: 'free' | 'paid'
}

export const TEMPLATES: Template[] = [
  // ── VENDOR SECURITY DOCUMENTATION ──
  {
    id: 'vsq-001',
    slug: 'vendor-security-questionnaire',
    category: 'Vendor Security',
    title: 'Vendor Security Questionnaire — Standard',
    description: 'Comprehensive security questionnaire for third-party vendor assessment. Covers organisational, technical and operational controls.',
    languages: ['en', 'de', 'fr', 'nl', 'it', 'es', 'pl', 'sv', 'da', 'fi', 'no', 'pt', 'cs', 'ro', 'hu', 'zh'],
    requiredPlan: 'free',
    tags: ['vendor', 'third-party', 'assessment', 'ISO27001', 'GDPR'],
    sections: [
      {
        title: 'Instructions',
        content: `This questionnaire must be completed by an authorised representative of the vendor organisation. All responses are subject to verification and may be reviewed during audit. Incomplete questionnaires will result in assessment suspension.\n\nVendor Name: ___________________________\nDate Completed: ________________________\nCompleted By: __________________________\nRole/Title: ____________________________\nContact Email: _________________________`
      },
      {
        title: '1. Organisational Security',
        content: `1.1 Does your organisation have a documented Information Security Management System (ISMS)?\n☐ Yes  ☐ No  ☐ In progress\n\nIf yes, provide policy reference: _______________\n\n1.2 Is your ISMS certified to ISO 27001?\n☐ Yes — Certificate number: _______________  Expiry: _______________\n☐ No\n\n1.3 Named Information Security Officer:\nName: _______________  Email: _______________\n\n1.4 Security awareness training frequency:\n☐ Never  ☐ Annual  ☐ Bi-annual  ☐ Quarterly  ☐ Monthly\n\n1.5 Is background screening conducted for staff with access to our data?\n☐ Yes — describe scope: _______________\n☐ No`
      },
      {
        title: '2. Data Protection and Privacy',
        content: `2.1 In which countries is our data stored and processed?\n_______________________________________________\n\n2.2 Is data encrypted at rest?\n☐ Yes — Algorithm: _______________\n☐ No\n\n2.3 Is data encrypted in transit?\n☐ Yes — Protocol/version: _______________\n☐ No\n\n2.4 GDPR compliance:\n☐ Data Processing Agreement available\n☐ Right to erasure capability confirmed\n☐ Data breach notification within 72 hours confirmed\n\n2.5 Data retention period for our data: _______________\n\n2.6 Sub-processors used for our data (list all):\n_______________________________________________`
      },
      {
        title: '3. Access Control',
        content: `3.1 MFA enforced for production access?\n☐ Yes — Type: _______________\n☐ No\n\n3.2 Least-privilege access model implemented?\n☐ Yes  ☐ No  ☐ Partial\n\n3.3 Access reviews conducted:\n☐ Never  ☐ Annually  ☐ Quarterly  ☐ Monthly\n\n3.4 Privileged Access Management solution in use?\n☐ Yes — Product: _______________\n☐ No`
      },
      {
        title: '4. Incident Response',
        content: `4.1 Documented Incident Response Plan exists?\n☐ Yes — Last tested: _______________\n☐ No\n\n4.2 Customer notification SLA for data breach:\n☐ Within 72 hours  ☐ Within 24 hours  ☐ Other: _______________\n\n4.3 Security incidents in last 3 years involving customer data?\n☐ None\n☐ Yes — describe: _______________`
      },
      {
        title: '5. Declaration',
        content: `I declare that the information provided in this questionnaire is accurate and complete to the best of my knowledge. I understand that material misrepresentation may result in termination of the commercial relationship.\n\nSignature: ___________________________\nName: ___________________________\nTitle: ___________________________\nDate: ___________________________\nOrganisation: ___________________________`
      }
    ]
  },

  // ── RISK REGISTER ──
  {
    id: 'rr-001',
    slug: 'risk-register',
    category: 'Risk Management',
    title: 'Information Security Risk Register',
    description: 'Structured risk register template aligned to ISO 27005 and NIST RMF. Includes risk scoring methodology.',
    languages: ['en', 'de', 'fr', 'nl', 'it', 'es', 'zh'],
    requiredPlan: 'free',
    tags: ['risk', 'ISO27001', 'ISO27005', 'NIST'],
    sections: [
      {
        title: 'Risk Register — Instructions',
        content: `Organisation: ___________________________\nVersion: ___________________________\nOwner: ___________________________\nReview Date: ___________________________\n\nSCORING METHODOLOGY\n\nLikelihood: 1 (Rare) | 2 (Unlikely) | 3 (Possible) | 4 (Likely) | 5 (Almost Certain)\nImpact: 1 (Negligible) | 2 (Minor) | 3 (Moderate) | 4 (Major) | 5 (Catastrophic)\nRisk Score = Likelihood × Impact\n\nRisk Appetite:\n1–4: Acceptable (monitor)\n5–9: Moderate (treat within 90 days)\n10–16: High (treat within 30 days)\n17–25: Critical (treat immediately)`
      },
      {
        title: 'Risk Register Table',
        content: `ID | Risk Title | Description | Asset | Threat | Vulnerability | Likelihood | Impact | Score | Owner | Treatment | Residual Risk | Review Date\n\nRISK-001 | [Title] | [Description] | [Asset] | [Threat actor/event] | [Weakness exploited] | [1-5] | [1-5] | [L×I] | [Owner name] | Accept/Mitigate/Transfer/Avoid | [Post-treatment score] | [Date]\n\nRISK-002 | | | | | | | | | | | |\n\nRISK-003 | | | | | | | | | | | |\n\nSAMPLE ENTRIES:\n\nRISK-001 | Unauthorised access to customer data | Attacker gains access via compromised credentials | Customer database | External attacker | Weak password policy, no MFA | 4 | 5 | 20 | CISO | Implement MFA, enforce password policy | 8 | 2025-01-01\n\nRISK-002 | Ransomware infection | Ransomware encrypts production systems | All IT systems | Cybercriminal | Unpatched systems, email phishing | 3 | 5 | 15 | IT Manager | Patching SLA, email filtering, offline backups | 6 | 2025-01-01`
      },
      {
        title: 'Risk Treatment Plan',
        content: `For each risk rated High or Critical, complete a treatment plan:\n\nRisk ID: _______________\nTreatment Option: ☐ Accept  ☐ Mitigate  ☐ Transfer (insurance)  ☐ Avoid\nTreatment Actions:\n1. _______________\n2. _______________\n3. _______________\nResponsible Owner: _______________\nTarget Completion Date: _______________\nBudget Required: _______________\nApproved By: _______________\nApproval Date: _______________`
      }
    ]
  },

  // ── AI GOVERNANCE ──
  {
    id: 'ai-gov-001',
    slug: 'ai-governance-policy',
    category: 'AI Governance',
    title: 'AI Governance Policy and Framework',
    description: 'Comprehensive AI governance documentation covering acceptable use, risk assessment, bias management and regulatory alignment (EU AI Act).',
    languages: ['en', 'de', 'fr', 'zh'],
    requiredPlan: 'free',
    tags: ['AI', 'governance', 'EU-AI-Act', 'policy'],
    sections: [
      {
        title: '1. Purpose and Scope',
        content: `Organisation: ___________________________\nPolicy Owner: ___________________________\nVersion: 1.0\nEffective Date: _______________\n\nThis policy establishes the governance framework for the use, development and deployment of Artificial Intelligence (AI) and Machine Learning (ML) systems within [Organisation]. It applies to all staff, contractors and third parties who use, develop, procure or oversee AI systems on behalf of the organisation.\n\nThis policy aligns with:\n• EU Artificial Intelligence Act (AIA) 2024\n• ISO/IEC 42001 AI Management System\n• NIST AI Risk Management Framework (AI RMF 1.0)\n• GDPR requirements for automated decision-making (Article 22)`
      },
      {
        title: '2. AI Risk Classification',
        content: `All AI systems used by or on behalf of [Organisation] must be classified before deployment:\n\n🔴 UNACCEPTABLE RISK — PROHIBITED\nSystems that:\n• Use subliminal manipulation techniques\n• Exploit vulnerabilities of specific groups\n• Constitute social scoring by public authorities\n• Enable real-time biometric surveillance in public spaces\n→ Action: Immediate prohibition. Report to AI Governance Committee.\n\n🟠 HIGH RISK — REQUIRES CONFORMITY ASSESSMENT\nSystems used in:\n• Recruitment and employment decisions\n• Credit scoring and financial decisions\n• Law enforcement and border control\n• Critical infrastructure management\n→ Action: Full risk assessment, human oversight, registration required.\n\n🟡 LIMITED RISK — TRANSPARENCY OBLIGATIONS\nSystems including:\n• Chatbots and conversational AI\n• Deep fakes and synthetic media generation\n→ Action: Disclosure to users that they are interacting with AI.\n\n🟢 MINIMAL RISK — STANDARD CONTROLS\nAll other AI systems\n→ Action: Register in AI inventory, apply standard controls.`
      },
      {
        title: '3. AI Dos and Don\'ts for Internal Teams',
        content: `✅ DO:\n• Disclose AI use to affected individuals where required\n• Validate AI outputs before acting on them for high-stakes decisions\n• Report unexpected AI behaviour or outputs immediately\n• Maintain human oversight for decisions affecting individuals\n• Use approved AI tools from the authorised list only\n• Document AI use cases in the AI Asset Register\n• Ensure training data is lawfully obtained and appropriately licensed\n• Apply data minimisation — do not feed more data to AI than necessary\n• Test AI systems for bias before deployment\n\n❌ DON'T:\n• Input personal data, confidential information or trade secrets into public AI tools (ChatGPT, Gemini etc.) without approval\n• Use AI to make fully automated decisions affecting employment, credit or legal status without human review\n• Deploy AI systems that have not completed the risk classification process\n• Allow AI-generated content to be published externally without human review\n• Use AI to surveil or profile employees without explicit legal basis\n• Rely on AI outputs without understanding confidence levels and limitations\n• Ignore bias or fairness concerns raised by colleagues or affected individuals`
      },
      {
        title: '4. AI Asset Register',
        content: `All AI systems must be registered. Complete an entry for each system:\n\nSystem Name: _______________\nVendor/Provider: _______________\nPurpose/Use Case: _______________\nRisk Classification: ☐ Unacceptable  ☐ High  ☐ Limited  ☐ Minimal\nData Inputs: _______________\nDoes it process personal data? ☐ Yes  ☐ No\nHuman oversight mechanism: _______________\nOwner/Accountable person: _______________\nDeployment Date: _______________\nReview Date: _______________\nRisk Assessment completed: ☐ Yes  ☐ No\nConformity assessment required: ☐ Yes  ☐ No`
      },
      {
        title: '5. Incident Reporting',
        content: `AI incidents must be reported within 24 hours of discovery.\n\nAn AI incident includes:\n• Unexpected or harmful AI output\n• Bias or discriminatory outcome identified\n• Security or privacy breach involving an AI system\n• AI system behaving outside defined parameters\n\nReporting channel: _______________\nAI Governance Committee contact: _______________\n\nIncident record template:\nDate: _______________\nSystem affected: _______________\nDescription of incident: _______________\nImpact: _______________\nImmediate action taken: _______________\nReported by: _______________`
      }
    ]
  },

  // ── NIS2 READINESS ──
  {
    id: 'nis2-001',
    slug: 'nis2-readiness-checklist',
    category: 'NIS2 / Compliance',
    title: 'NIS2 Directive Readiness Checklist',
    description: 'Comprehensive NIS2 readiness assessment covering all Article 21 measures. Includes gap analysis and remediation tracking.',
    languages: ['en', 'de', 'fr', 'nl', 'it', 'es', 'pl', 'sv', 'da', 'fi'],
    requiredPlan: 'free',
    tags: ['NIS2', 'EU', 'compliance', 'critical-infrastructure'],
    sections: [
      {
        title: 'NIS2 Applicability Assessment',
        content: `Organisation: ___________________________\nSector: ___________________________\nAssessment Date: ___________________________\nAssessed By: ___________________________\n\nNIS2 APPLICABILITY CHECK\n\nEssential Entities (Article 3.1) — applies if you are:\n☐ Energy (electricity, oil, gas, hydrogen)\n☐ Transport (air, rail, water, road)\n☐ Banking and financial market infrastructure\n☐ Health (hospitals, labs, pharma manufacturing)\n☐ Drinking water and wastewater\n☐ Digital infrastructure (DNS, TLD, cloud, datacentres, CDN, Trust services)\n☐ Public administration (central/regional)\n☐ Space\n\nImportant Entities (Article 3.2) — applies if you are:\n☐ Postal and courier services\n☐ Waste management\n☐ Chemicals\n☐ Food production and distribution\n☐ Manufacturing (medical devices, electronics, machinery, motor vehicles)\n☐ Digital providers (online marketplaces, search engines, social networks)\n☐ Research organisations\n\nSize threshold (unless CNI sector):\n☐ 250+ employees OR €50M+ turnover: Essential Entity\n☐ 50+ employees OR €10M+ turnover: Important Entity`
      },
      {
        title: 'Article 21 — Security Measures Checklist',
        content: `For each measure, indicate: ✅ Implemented | 🔄 In Progress | ❌ Not Started | N/A\n\n1. POLICIES ON RISK ANALYSIS AND INFORMATION SYSTEM SECURITY\n☐ Risk assessment methodology documented and approved\n☐ Risk assessments conducted at least annually\n☐ Information security policies in place and reviewed\n☐ Risk treatment plans maintained\nStatus: ___  Owner: ___  Target date: ___\n\n2. INCIDENT HANDLING\n☐ Incident classification procedure defined\n☐ 24-hour early warning capability to national CSIRT\n☐ 72-hour incident notification procedure\n☐ Post-incident reporting capability (1 month)\n☐ Incident log maintained\nStatus: ___  Owner: ___  Target date: ___\n\n3. BUSINESS CONTINUITY INCLUDING BACKUP MANAGEMENT\n☐ Business Continuity Plan documented and tested\n☐ Disaster Recovery Plan documented and tested\n☐ Backup policy with off-site/offline copies\n☐ RTO and RPO defined and tested\n☐ Crisis management procedures defined\nStatus: ___  Owner: ___  Target date: ___\n\n4. SUPPLY CHAIN SECURITY\n☐ Critical supplier inventory maintained\n☐ Supplier security assessment process in place\n☐ Security requirements in supplier contracts\n☐ Ongoing supplier monitoring process\n☐ ICT supply chain risk policy documented\nStatus: ___  Owner: ___  Target date: ___\n\n5. SECURITY IN NETWORK AND INFORMATION SYSTEMS ACQUISITION\n☐ Secure development lifecycle policy\n☐ Vulnerability management programme\n☐ Penetration testing programme\n☐ Security requirements in procurement\nStatus: ___  Owner: ___  Target date: ___\n\n6. POLICIES AND PROCEDURES TO ASSESS EFFECTIVENESS\n☐ Security metrics defined and tracked\n☐ Internal audit programme for security\n☐ Management review of security performance\n☐ KPIs reported to senior management\nStatus: ___  Owner: ___  Target date: ___\n\n7. BASIC CYBER HYGIENE AND CYBERSECURITY TRAINING\n☐ Mandatory security awareness training for all staff\n☐ Role-based security training for technical staff\n☐ Training records maintained\n☐ Phishing simulation conducted\nStatus: ___  Owner: ___  Target date: ___\n\n8. POLICIES AND PROCEDURES FOR CRYPTOGRAPHY\n☐ Cryptography policy documented\n☐ Approved algorithm list maintained\n☐ Key management procedures in place\n☐ Encryption applied to data at rest and in transit\nStatus: ___  Owner: ___  Target date: ___\n\n9. HUMAN RESOURCES SECURITY, ACCESS CONTROL AND ASSET MANAGEMENT\n☐ Asset inventory maintained (hardware and software)\n☐ Background screening for relevant roles\n☐ Access control policy and procedures\n☐ MFA enforced for critical systems\n☐ Joiner/mover/leaver process documented\nStatus: ___  Owner: ___  Target date: ___\n\n10. USE OF MULTI-FACTOR AUTHENTICATION\n☐ MFA enforced for remote access\n☐ MFA enforced for privileged accounts\n☐ MFA enforced for cloud services\n☐ MFA enforcement exceptions documented and risk-accepted\nStatus: ___  Owner: ___  Target date: ___`
      },
      {
        title: 'Management Accountability (Article 20)',
        content: `NIS2 Article 20 requires management bodies to approve and oversee cybersecurity measures. Management members are personally liable.\n\n☐ Management body has formally approved the cybersecurity risk management approach\n☐ Management body receives cybersecurity reports at least quarterly\n☐ Designated management member is accountable for cybersecurity compliance\n☐ Management body members have completed cybersecurity awareness training\n\nDesignated Accountable Member: ___________________________\nTitle: ___________________________\nDate of Appointment: ___________________________\nNext Cybersecurity Review with Management: ___________________________`
      },
      {
        title: 'Gap Analysis and Remediation Plan',
        content: `For each gap identified in the checklist, complete the following:\n\nGap ID: _______________\nNIS2 Article/Measure: _______________\nCurrent State: _______________\nRequired State: _______________\nGap Description: _______________\nRisk if Not Remediated: ☐ Low  ☐ Medium  ☐ High  ☐ Critical\nRemediation Action: _______________\nOwner: _______________\nBudget Required: _______________\nTarget Completion: _______________\nStatus: ☐ Not started  ☐ In progress  ☐ Complete`
      }
    ]
  },

  // ── AUDIT EVIDENCE PACK ──
  {
    id: 'audit-001',
    slug: 'audit-evidence-pack',
    category: 'Audit & Compliance',
    title: 'ISO 27001 Audit Evidence Pack',
    description: 'Complete evidence collection template for ISO 27001 certification audits. Maps to all Annex A controls.',
    languages: ['en', 'de', 'fr'],
    requiredPlan: 'free',
    tags: ['ISO27001', 'audit', 'evidence', 'certification'],
    sections: [
      {
        title: 'Evidence Pack Index',
        content: `Organisation: ___________________________\nCertification Body: ___________________________\nAudit Type: ☐ Stage 1  ☐ Stage 2  ☐ Surveillance  ☐ Recertification\nAudit Date: ___________________________\nPrepared By: ___________________________\n\nThis pack provides evidence for ISO/IEC 27001:2022 certification. Evidence items are mapped to Annex A controls.\n\nSECTION INDEX:\n1. Organisational context and scope\n2. Leadership and management commitment\n3. Risk assessment and treatment\n4. Policies and procedures\n5. Operational security evidence\n6. Incident records\n7. Internal audit reports\n8. Management review minutes\n9. Training records\n10. Supplier evidence`
      },
      {
        title: 'Clause 4 — Context of the Organisation',
        content: `EVIDENCE REQUIRED:\n\n4.1 Understanding the organisation:\n☐ Documented internal/external issues analysis (SWOT/PESTLE)\nEvidence location: _______________\n\n4.2 Interested parties:\n☐ Stakeholder register with requirements documented\nEvidence location: _______________\n\n4.3 Scope:\n☐ ISMS scope statement, signed by management\n☐ Scope boundaries documented (networks, locations, services)\nEvidence location: _______________\n\nAUDITOR NOTES SPACE:\n_______________________________________________`
      },
      {
        title: 'Clause 6 — Risk Assessment Evidence',
        content: `EVIDENCE REQUIRED:\n\n6.1.2 Risk Assessment:\n☐ Risk assessment methodology document\n☐ Completed risk assessment (dated within 12 months)\n☐ Risk register with all identified risks\n☐ Risk scoring criteria documented\nEvidence location: _______________\n\n6.1.3 Risk Treatment:\n☐ Risk treatment plan\n☐ Statement of Applicability (SoA) — all 93 Annex A controls addressed\n☐ Justification for excluded controls\n☐ Management sign-off on risk treatment plan\nEvidence location: _______________\n\nKEY ITEM — Statement of Applicability must include:\n• All 93 controls from ISO 27001:2022 Annex A\n• Applicability: Yes/No for each control\n• If No: documented justification\n• If Yes: implementation status\n• Reference to evidence/policy\n\nSoA Location: _______________\nSoA Version: _______________\nSoA Approved By: _______________\nSoA Date: _______________`
      }
    ]
  },

  // ── SMS / COMMUNICATION TEMPLATES ──
  {
    id: 'sms-001',
    slug: 'vendor-security-sms-templates',
    category: 'Communication Templates',
    title: 'Vendor Security SMS & Email Templates',
    description: 'Ready-to-use communication templates for vendor security outreach, reminders and escalations.',
    languages: ['en', 'de', 'fr'],
    requiredPlan: 'free',
    tags: ['communication', 'vendor', 'SMS', 'email'],
    sections: [
      {
        title: 'SMS Templates',
        content: `SMS 1 — Initial request:\n"[Org] Security Team: Your annual security questionnaire is ready for completion. Due: [DATE]. Link: [URL] — Reply STOP to opt out of SMS notifications."\n\nSMS 2 — Reminder (7 days before due):\n"[Org] Reminder: Vendor security questionnaire due in 7 days. Incomplete responses may affect vendor status. Complete at: [URL]"\n\nSMS 3 — Final reminder (1 day before due):\n"[Org] URGENT: Vendor questionnaire due TOMORROW. Non-submission will trigger escalation review. Complete now: [URL]"\n\nSMS 4 — Escalation:\n"[Org]: Your security questionnaire is now overdue. Escalation to [CONTACT NAME] initiated. Contact security@[domain] immediately."`
      },
      {
        title: 'Email Templates',
        content: `EMAIL 1 — Initial request:\nSubject: Annual Vendor Security Assessment — Action Required by [DATE]\n\nDear [NAME],\n\nAs part of our third-party risk management programme, we require all vendors to complete our annual security questionnaire. This is a contractual requirement under clause [X] of our agreement.\n\nPlease complete the questionnaire by [DATE] at: [URL]\n\nThe questionnaire covers:\n• Organisational security controls\n• Data protection practices\n• Incident response capability\n• Business continuity\n\nIf you have questions, contact our security team at [EMAIL].\n\nRegards,\n[NAME]\n[TITLE]\n\n---\n\nEMAIL 2 — Escalation:\nSubject: ESCALATION: Outstanding Vendor Security Questionnaire — [VENDOR NAME]\n\nDear [EXECUTIVE NAME],\n\nWe have been unable to obtain completion of our vendor security questionnaire from [CONTACT NAME] at your organisation despite [N] reminders. The deadline was [DATE].\n\nThis matter is now escalated to you as our primary business contact. Non-completion within 5 business days will result in:\n1. Risk classification upgrade to HIGH RISK\n2. Suspension of data sharing under our agreement\n3. Formal breach of contract notice\n\nPlease ensure immediate completion at: [URL]\n\nRegards,\n[NAME] | [TITLE]\n[PHONE]`
      }
    ]
  }
]

export function getTemplate(slug: string): Template | undefined {
  return TEMPLATES.find(t => t.slug === slug)
}

export function getTemplatesByCategory(): Record<string, Template[]> {
  return TEMPLATES.reduce((acc, t) => {
    if (!acc[t.category]) acc[t.category] = []
    acc[t.category].push(t)
    return acc
  }, {} as Record<string, Template[]>)
}
