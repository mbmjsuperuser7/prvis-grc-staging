import type { Framework } from '@prvis/db/collections/grc'

export const SOC2_FRAMEWORK: Framework = {
  id:          'soc2',
  name:        'SOC 2 Type II',
  version:     '2017',
  category:    'US Compliance',
  description: 'AICPA Trust Services Criteria for security, availability, processing integrity, confidentiality, and privacy.',
  status:      'active',
  certifyingBody: 'AICPA',
  auditPeriod: '6-12 months',
  tags:        ['SOC2', 'AICPA', 'SaaS', 'US', 'trust services'],
  createdAt:   '2026-06-01T00:00:00Z',
  updatedAt:   '2026-06-01T00:00:00Z',
  families: [
    { id:'cc1', name:'Control Environment',                     order:1  },
    { id:'cc2', name:'Communication and Information',           order:2  },
    { id:'cc3', name:'Risk Assessment',                         order:3  },
    { id:'cc4', name:'Monitoring Activities',                   order:4  },
    { id:'cc5', name:'Control Activities',                      order:5  },
    { id:'cc6', name:'Logical and Physical Access Controls',    order:6  },
    { id:'cc7', name:'System Operations',                       order:7  },
    { id:'cc8', name:'Change Management',                       order:8  },
    { id:'cc9', name:'Risk Mitigation',                         order:9  },
    { id:'a1',  name:'Availability',                            order:10 },
    { id:'c1',  name:'Confidentiality',                         order:11 },
    { id:'p1',  name:'Privacy',                                 order:12 },
  ],
  controls: [
    // ── CC1 Control Environment ────────────────────────────────────────────
    {
      id:'cc1.1', familyId:'cc1', familyName:'Control Environment',
      name:'Commitment to integrity and ethical values',
      requirement:'The entity demonstrates a commitment to integrity and ethical values.',
      testProcedure:'Review code of conduct, ethics policy, and evidence of communication to staff. Inspect board/management meeting records for discussion of ethical matters.',
      evidenceRequired:['Code of conduct', 'Ethics policy', 'Distribution records', 'Management meeting minutes'],
      automationTier:'structured',
      connectors:[], evidenceExpiry:365, required:true,
      guidance:'Generate code of conduct from your company context. Distribute via email and track acknowledgements. Board/management review records captured in Prvis.',
      crossMappings:[{frameworkId:'iso27001',controlId:'5.1'},{frameworkId:'nis2',controlId:'21.1'}]
    },
    {
      id:'cc1.2', familyId:'cc1', familyName:'Control Environment',
      name:'Organisational structure and reporting lines',
      requirement:'The entity establishes organisational structures, reporting lines, and appropriate authorities and responsibilities in the pursuit of objectives.',
      testProcedure:'Obtain and review organisational chart. Confirm reporting lines for security function. Review job descriptions for key roles.',
      evidenceRequired:['Org chart', 'Job descriptions for CISO/security roles', 'Reporting line documentation'],
      automationTier:'ai_gen',
      connectors:['okta','entra'], evidenceExpiry:365, required:true,
      guidance:'Org chart can be derived from your IdP directory structure. Prvis generates draft from Okta/Entra groups and reporting relationships.',
      crossMappings:[{frameworkId:'iso27001',controlId:'5.3'}]
    },
    {
      id:'cc1.3', familyId:'cc1', familyName:'Control Environment',
      name:'Competence and accountability',
      requirement:'The entity demonstrates a commitment to attract, develop, and retain competent individuals in alignment with objectives.',
      testProcedure:'Review HR policies, job descriptions, performance review process. Confirm training and competence assessment for key roles.',
      evidenceRequired:['HR policy', 'Competence requirements for security roles', 'Training records'],
      automationTier:'ai_gen',
      connectors:[], evidenceExpiry:365, required:true,
      guidance:'Prvis generates competence framework for security roles from your context. Training completion records integrated when KnowBe4/Proofpoint connected.',
      crossMappings:[{frameworkId:'iso27001',controlId:'7.2'}]
    },
    // ── CC3 Risk Assessment ──────────────────────────────────────────────
    {
      id:'cc3.1', familyId:'cc3', familyName:'Risk Assessment',
      name:'Risk assessment objectives',
      requirement:'The entity specifies objectives with sufficient clarity to enable the identification and assessment of risks relating to objectives.',
      testProcedure:'Review risk assessment methodology document. Confirm objectives are documented and risk assessment criteria are defined.',
      evidenceRequired:['Risk assessment methodology', 'Defined objectives', 'Risk criteria'],
      automationTier:'ai_gen',
      connectors:[], evidenceExpiry:365, required:true,
      guidance:'Prvis generates risk assessment methodology from your context — industry, data types, customer obligations. Human reviews and approves.',
      crossMappings:[{frameworkId:'iso27001',controlId:'6.1.1'},{frameworkId:'nis2',controlId:'21.1'}]
    },
    {
      id:'cc3.2', familyId:'cc3', familyName:'Risk Assessment',
      name:'Risk identification and analysis',
      requirement:'The entity identifies risks to the achievement of its objectives across the entity and analyses risks as a basis for determining how the risks should be managed.',
      testProcedure:'Review risk register. Confirm risks are identified across people, process, technology, and environment. Confirm analysis includes likelihood and impact.',
      evidenceRequired:['Risk register with likelihood/impact ratings', 'Risk treatment decisions'],
      automationTier:'ai_gen',
      connectors:['aws','azure','gcp','github','okta','entra','crowdstrike'],
      evidenceExpiry:365, required:true,
      guidance:'Prvis generates initial risk register from connector data and organisation context. Pre-populated with identified risks specific to your technology stack and data. Human risk owner reviews and adjusts ratings.',
      crossMappings:[{frameworkId:'iso27001',controlId:'6.1.2'}]
    },
    // ── CC6 Logical and Physical Access ────────────────────────────────────
    {
      id:'cc6.1', familyId:'cc6', familyName:'Logical and Physical Access Controls',
      name:'Logical access security architecture',
      requirement:'The entity implements logical access security software, infrastructure, and architectures over protected information assets to protect them from security events.',
      testProcedure:'Review network architecture diagram. Inspect security group/firewall rules. Confirm separation between production and non-production. Review access control model.',
      evidenceRequired:['Network architecture diagram', 'Security group/firewall configuration', 'Access control model documentation'],
      automationTier:'auto',
      connectors:['aws','azure','gcp'], evidenceExpiry:90, required:true,
      guidance:'Auto-collected from AWS VPC/security groups, Azure NSG, GCP firewall rules. Network diagram generated from infrastructure topology.',
      crossMappings:[{frameworkId:'iso27001',controlId:'8.20'},{frameworkId:'fedramp-moderate',controlId:'sc-7'}]
    },
    {
      id:'cc6.3', familyId:'cc6', familyName:'Logical and Physical Access Controls',
      name:'Access credentials managed',
      requirement:'The entity authorises, modifies, or removes access to data, software, functions, and other protected information assets based on roles, responsibilities, or the system design and changes, giving consideration to the concepts of least privilege and segregation of duties, to meet the entity\'s objectives.',
      testProcedure:'Inspect user account list from IdP. Confirm MFA is enabled for all users. Review access provisioning and de-provisioning procedures. Sample access reviews.',
      evidenceRequired:['User account list with MFA status', 'Access provisioning records', 'Access review records (min 6-monthly)'],
      automationTier:'auto',
      connectors:['okta','entra','github'], evidenceExpiry:7, required:true,
      guidance:'MFA status collected hourly from Okta/Entra. ANY user without MFA fails this control immediately. Access reviews tracked in Prvis.',
      crossMappings:[{frameworkId:'iso27001',controlId:'8.5'},{frameworkId:'fedramp-moderate',controlId:'ia-2'},{frameworkId:'cyber-essentials-plus',controlId:'uc-mfa'}]
    },
    {
      id:'cc6.5', familyId:'cc6', familyName:'Logical and Physical Access Controls',
      name:'Access removed on termination',
      requirement:'The entity discontinues logical and physical protections over physical assets only after the ability to use the protection is no longer required.',
      testProcedure:'Select sample of terminated employees from past 6 months. Confirm all system access was revoked within defined SLA. Review offboarding checklist.',
      evidenceRequired:['Offboarding checklist completion records', 'Access revocation timestamps', 'Termination date vs access removal date comparison'],
      automationTier:'auto',
      connectors:['okta','entra'], evidenceExpiry:90, required:true,
      guidance:'Okta/Entra track account deactivation timestamps. Prvis compares against offboarding records. Any active account for a terminated user fails this control.',
      crossMappings:[{frameworkId:'iso27001',controlId:'6.5'},{frameworkId:'hipaa',controlId:'workforce-termination'}]
    },
    {
      id:'cc6.7', familyId:'cc6', familyName:'Logical and Physical Access Controls',
      name:'Transmission security',
      requirement:'The entity restricts the transmission, movement, and removal of information to authorised internal and external users and processes, and protects it during transmission, movement, or removal to meet the entity\'s objectives.',
      testProcedure:'Inspect TLS configuration for all external endpoints. Confirm minimum TLS 1.2 enforced. Review certificate management. Confirm HTTPS enforcement.',
      evidenceRequired:['TLS configuration evidence', 'SSL certificate list with expiry dates', 'HTTPS enforcement configuration'],
      automationTier:'auto',
      connectors:['aws','azure','gcp'], evidenceExpiry:30, required:true,
      guidance:'Certificate expiry tracked automatically. Alert fires 30 days before expiry. TLS configuration collected from load balancer/CDN settings.',
      crossMappings:[{frameworkId:'iso27001',controlId:'8.24'},{frameworkId:'fedramp-moderate',controlId:'sc-8'}]
    },
    // ── CC7 System Operations ──────────────────────────────────────────────
    {
      id:'cc7.1', familyId:'cc7', familyName:'System Operations',
      name:'Vulnerability management',
      requirement:'To meet its objectives, the entity uses detection and monitoring procedures to identify changes to configurations that result in the introduction of new vulnerabilities, and susceptibilities to newly discovered vulnerabilities due to vendor updates, patches, and other developments.',
      testProcedure:'Review vulnerability scanning configuration and frequency. Inspect open vulnerability list. Confirm remediation SLAs are defined and being met. Review patch management evidence.',
      evidenceRequired:['Vulnerability scan results', 'Patch status by severity', 'Remediation timeline records', 'SLA definition for critical/high/medium'],
      automationTier:'auto',
      connectors:['github','aws','crowdstrike'], evidenceExpiry:7, required:true,
      guidance:'GitHub Dependabot alerts, AWS Inspector findings, CrowdStrike vulnerabilities all collected automatically. Control fails if any Critical CVE is unpatched beyond SLA. SLA: Critical 24h, High 7d, Medium 30d.',
      crossMappings:[{frameworkId:'iso27001',controlId:'8.8'},{frameworkId:'nis2',controlId:'21.5'},{frameworkId:'cyber-essentials-plus',controlId:'patch-14day'}]
    },
    // ── CC8 Change Management ──────────────────────────────────────────────
    {
      id:'cc8.1', familyId:'cc8', familyName:'Change Management',
      name:'Changes authorised and tested',
      requirement:'The entity authorises, designs, develops or acquires, configures, documents, tests, approves, and implements changes to infrastructure, data, software, and procedures to meet its objectives.',
      testProcedure:'Review change management policy. Inspect sample of recent changes for: authorisation, testing evidence, approval before deployment. Inspect branch protection configuration.',
      evidenceRequired:['Change management policy', 'Branch protection configuration', 'Sample of approved PRs with reviews', 'Deployment records'],
      automationTier:'auto',
      connectors:['github','jira'], evidenceExpiry:90, required:true,
      guidance:'GitHub branch protection settings collected directly. Required reviewers, required status checks, dismiss stale reviews. Control fails if production branch has no required approvals.',
      crossMappings:[{frameworkId:'iso27001',controlId:'8.32'},{frameworkId:'pci-dss-v4',controlId:'6.5'}]
    },
    // ── CC9 Risk Mitigation ────────────────────────────────────────────────
    {
      id:'cc9.2', familyId:'cc9', familyName:'Risk Mitigation',
      name:'Vendor risk management',
      requirement:'The entity assesses and manages risks associated with vendors and business partners.',
      testProcedure:'Review vendor management policy. Inspect vendor risk assessment records. Confirm critical vendors have been assessed. Review vendor contracts for security clauses.',
      evidenceRequired:['Vendor management policy', 'Vendor risk assessment records', 'Critical vendor list', 'Security assessment questionnaires'],
      automationTier:'auto',
      connectors:[], evidenceExpiry:365, required:true,
      guidance:'Vendor assessments managed in Prvis GRC questionnaire module. All completed assessments are auto-linked as evidence for this control.',
      crossMappings:[{frameworkId:'iso27001',controlId:'5.19'},{frameworkId:'nis2',controlId:'21.4'}]
    },
  ]
}

export function getSOC2Controls(familyId?: string) {
  if (familyId) return SOC2_FRAMEWORK.controls.filter(c => c.familyId === familyId)
  return SOC2_FRAMEWORK.controls
}
