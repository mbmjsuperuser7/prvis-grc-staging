export type VendorType =
  | 'saas' | 'iaas_paas' | 'professional_services' | 'hardware'
  | 'data_processor' | 'financial' | 'logistics' | 'ot_ics' | 'telecoms' | 'other'

export type RiskLevel = 'low' | 'medium' | 'high' | 'critical' | 'extreme'

export interface Question {
  id: string
  section: string
  text: string
  type: 'yes_no' | 'text' | 'select' | 'multi' | 'number' | 'date'
  options?: string[]
  required: boolean
  vendorTypes: VendorType[] | 'all'
  minRisk: RiskLevel
  guidance?: string
}

export const RISK_WEIGHTS: Record<RiskLevel, number> = {
  low: 1, medium: 2, high: 3, critical: 4, extreme: 5
}

export const VENDOR_TYPE_LABELS: Record<VendorType, string> = {
  saas: 'SaaS / Software',
  iaas_paas: 'IaaS / PaaS / Cloud Infrastructure',
  professional_services: 'Professional Services / Consultancy',
  hardware: 'Hardware / Device Supplier',
  data_processor: 'Data Processor / Analytics',
  financial: 'Financial Services',
  logistics: 'Logistics / Supply Chain',
  ot_ics: 'OT / ICS / SCADA',
  telecoms: 'Telecommunications',
  other: 'Other'
}

export const RISK_LEVEL_LABELS: Record<RiskLevel, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
  critical: 'Critical',
  extreme: 'Extreme — National Infrastructure / Systemic Risk'
}

const riskOrder: RiskLevel[] = ['low', 'medium', 'high', 'critical', 'extreme']
export function meetsMinRisk(questionMin: RiskLevel, actual: RiskLevel): boolean {
  return riskOrder.indexOf(actual) >= riskOrder.indexOf(questionMin)
}

export const MASTER_QUESTIONS: Question[] = [
  // ── SECTION 1: ORGANISATIONAL SECURITY ──
  {
    id: 'org_01', section: 'Organisational Security',
    text: 'Does your organisation have a documented Information Security Policy?',
    type: 'yes_no', required: true, vendorTypes: 'all', minRisk: 'low',
    guidance: 'Policy should be reviewed annually and approved by senior management.'
  },
  {
    id: 'org_02', section: 'Organisational Security',
    text: 'Is there a named Information Security Officer or CISO?',
    type: 'yes_no', required: true, vendorTypes: 'all', minRisk: 'low'
  },
  {
    id: 'org_03', section: 'Organisational Security',
    text: 'Does your organisation hold any of the following certifications?',
    type: 'multi', required: false, vendorTypes: 'all', minRisk: 'low',
    options: ['ISO 27001', 'SOC 2 Type I', 'SOC 2 Type II', 'CSA STAR', 'PCI DSS', 'HIPAA', 'Cyber Essentials', 'None']
  },
  {
    id: 'org_04', section: 'Organisational Security',
    text: 'How frequently is security awareness training conducted for staff?',
    type: 'select', required: true, vendorTypes: 'all', minRisk: 'low',
    options: ['Never', 'Ad hoc', 'Annually', 'Bi-annually', 'Quarterly', 'Monthly or more']
  },
  {
    id: 'org_05', section: 'Organisational Security',
    text: 'Do you conduct background checks on employees with access to customer data?',
    type: 'yes_no', required: true, vendorTypes: 'all', minRisk: 'medium'
  },
  {
    id: 'org_06', section: 'Organisational Security',
    text: 'Describe your vendor/subprocessor management programme.',
    type: 'text', required: true, vendorTypes: 'all', minRisk: 'high'
  },

  // ── SECTION 2: ACCESS CONTROL ──
  {
    id: 'ac_01', section: 'Access Control',
    text: 'Is Multi-Factor Authentication (MFA) enforced for all staff accessing production systems?',
    type: 'yes_no', required: true, vendorTypes: 'all', minRisk: 'low'
  },
  {
    id: 'ac_02', section: 'Access Control',
    text: 'Is access granted on a least-privilege basis?',
    type: 'yes_no', required: true, vendorTypes: 'all', minRisk: 'low'
  },
  {
    id: 'ac_03', section: 'Access Control',
    text: 'How frequently are access rights reviewed?',
    type: 'select', required: true, vendorTypes: 'all', minRisk: 'medium',
    options: ['Never', 'Annually', 'Bi-annually', 'Quarterly', 'Monthly']
  },
  {
    id: 'ac_04', section: 'Access Control',
    text: 'Is privileged access management (PAM) in place for administrative accounts?',
    type: 'yes_no', required: true, vendorTypes: 'all', minRisk: 'high'
  },
  {
    id: 'ac_05', section: 'Access Control',
    text: 'Describe your identity and access management (IAM) architecture.',
    type: 'text', required: true, vendorTypes: 'all', minRisk: 'critical'
  },

  // ── SECTION 3: DATA PROTECTION ──
  {
    id: 'dp_01', section: 'Data Protection',
    text: 'Is customer data encrypted at rest?',
    type: 'yes_no', required: true, vendorTypes: 'all', minRisk: 'low'
  },
  {
    id: 'dp_02', section: 'Data Protection',
    text: 'Is customer data encrypted in transit (TLS 1.2+)?',
    type: 'yes_no', required: true, vendorTypes: 'all', minRisk: 'low'
  },
  {
    id: 'dp_03', section: 'Data Protection',
    text: 'In which geographic regions is customer data stored and processed?',
    type: 'text', required: true, vendorTypes: 'all', minRisk: 'low'
  },
  {
    id: 'dp_04', section: 'Data Protection',
    text: 'What is your data retention and deletion policy for customer data?',
    type: 'text', required: true, vendorTypes: 'all', minRisk: 'medium'
  },
  {
    id: 'dp_05', section: 'Data Protection',
    text: 'Are you able to comply with GDPR Right to Erasure requests within 30 days?',
    type: 'yes_no', required: true, vendorTypes: 'all', minRisk: 'medium'
  },
  {
    id: 'dp_06', section: 'Data Protection',
    text: 'Provide your Data Processing Agreement (DPA) reference or attachment.',
    type: 'text', required: true, vendorTypes: 'all', minRisk: 'high'
  },
  {
    id: 'dp_07', section: 'Data Protection',
    text: 'What encryption standard is used for data at rest?',
    type: 'select', required: true,
    vendorTypes: ['saas', 'iaas_paas', 'data_processor', 'financial'], minRisk: 'high',
    options: ['AES-128', 'AES-256', 'Other', 'Unknown']
  },

  // ── SECTION 4: VULNERABILITY & PATCH MANAGEMENT ──
  {
    id: 'vm_01', section: 'Vulnerability Management',
    text: 'Do you conduct regular vulnerability scans of your infrastructure?',
    type: 'yes_no', required: true, vendorTypes: 'all', minRisk: 'medium'
  },
  {
    id: 'vm_02', section: 'Vulnerability Management',
    text: 'How frequently are critical patches applied?',
    type: 'select', required: true, vendorTypes: 'all', minRisk: 'medium',
    options: ['No formal process', 'Within 90 days', 'Within 30 days', 'Within 14 days', 'Within 7 days', 'Within 24 hours']
  },
  {
    id: 'vm_03', section: 'Vulnerability Management',
    text: 'Do you conduct penetration testing? If yes, how frequently and by whom?',
    type: 'text', required: true, vendorTypes: 'all', minRisk: 'high'
  },
  {
    id: 'vm_04', section: 'Vulnerability Management',
    text: 'Do you have a responsible disclosure / bug bounty programme?',
    type: 'yes_no', required: false, vendorTypes: 'all', minRisk: 'high'
  },

  // ── SECTION 5: INCIDENT MANAGEMENT ──
  {
    id: 'ir_01', section: 'Incident Response',
    text: 'Do you have a documented Incident Response Plan?',
    type: 'yes_no', required: true, vendorTypes: 'all', minRisk: 'low'
  },
  {
    id: 'ir_02', section: 'Incident Response',
    text: 'What is your SLA for notifying customers of a data breach?',
    type: 'select', required: true, vendorTypes: 'all', minRisk: 'medium',
    options: ['No formal process', 'Within 72 hours (GDPR)', 'Within 24 hours', 'Within 4 hours', 'Immediate']
  },
  {
    id: 'ir_03', section: 'Incident Response',
    text: 'Have you experienced a data breach or security incident in the last 3 years? If yes, describe.',
    type: 'text', required: true, vendorTypes: 'all', minRisk: 'high'
  },
  {
    id: 'ir_04', section: 'Incident Response',
    text: 'Do you conduct post-incident reviews and maintain lessons learned documentation?',
    type: 'yes_no', required: true, vendorTypes: 'all', minRisk: 'high'
  },

  // ── SECTION 6: BUSINESS CONTINUITY ──
  {
    id: 'bc_01', section: 'Business Continuity',
    text: 'Do you have a Business Continuity Plan (BCP) and Disaster Recovery Plan (DRP)?',
    type: 'yes_no', required: true, vendorTypes: 'all', minRisk: 'medium'
  },
  {
    id: 'bc_02', section: 'Business Continuity',
    text: 'What is your Recovery Time Objective (RTO) for critical services?',
    type: 'select', required: true, vendorTypes: 'all', minRisk: 'medium',
    options: ['Not defined', '> 24 hours', '< 24 hours', '< 8 hours', '< 4 hours', '< 1 hour']
  },
  {
    id: 'bc_03', section: 'Business Continuity',
    text: 'How frequently are BCP/DR tests conducted?',
    type: 'select', required: true, vendorTypes: 'all', minRisk: 'high',
    options: ['Never', 'Ad hoc', 'Annually', 'Bi-annually', 'Quarterly']
  },

  // ── SECTION 7: CLOUD / SaaS SPECIFIC ──
  {
    id: 'cloud_01', section: 'Cloud Security',
    text: 'What cloud providers do you use (AWS, GCP, Azure, other)?',
    type: 'text', required: true,
    vendorTypes: ['saas', 'iaas_paas', 'data_processor'], minRisk: 'low'
  },
  {
    id: 'cloud_02', section: 'Cloud Security',
    text: 'Is your cloud environment CIS Benchmark hardened?',
    type: 'yes_no', required: true,
    vendorTypes: ['saas', 'iaas_paas'], minRisk: 'medium'
  },
  {
    id: 'cloud_03', section: 'Cloud Security',
    text: 'Do you use a Cloud Security Posture Management (CSPM) tool?',
    type: 'yes_no', required: false,
    vendorTypes: ['saas', 'iaas_paas', 'data_processor'], minRisk: 'high'
  },
  {
    id: 'cloud_04', section: 'Cloud Security',
    text: 'Describe your multi-tenancy isolation architecture.',
    type: 'text', required: true,
    vendorTypes: ['saas', 'iaas_paas'], minRisk: 'critical'
  },

  // ── SECTION 8: OT / ICS / SCADA SPECIFIC ──
  {
    id: 'ot_01', section: 'OT / ICS Security',
    text: 'Are your OT/ICS networks air-gapped or segmented from IT networks?',
    type: 'yes_no', required: true,
    vendorTypes: ['ot_ics'], minRisk: 'low'
  },
  {
    id: 'ot_02', section: 'OT / ICS Security',
    text: 'Do you follow IEC 62443 or NIST SP 800-82 for OT security?',
    type: 'yes_no', required: true,
    vendorTypes: ['ot_ics'], minRisk: 'low'
  },
  {
    id: 'ot_03', section: 'OT / ICS Security',
    text: 'How are remote access sessions to OT environments controlled and monitored?',
    type: 'text', required: true,
    vendorTypes: ['ot_ics'], minRisk: 'medium'
  },
  {
    id: 'ot_04', section: 'OT / ICS Security',
    text: 'What is your patch management approach for legacy OT/ICS systems that cannot be easily patched?',
    type: 'text', required: true,
    vendorTypes: ['ot_ics'], minRisk: 'high'
  },
  {
    id: 'ot_05', section: 'OT / ICS Security',
    text: 'Do you have an asset inventory of all OT/ICS devices including firmware versions?',
    type: 'yes_no', required: true,
    vendorTypes: ['ot_ics'], minRisk: 'medium'
  },
  {
    id: 'ot_06', section: 'OT / ICS Security',
    text: 'Describe your supply chain security controls for OT components.',
    type: 'text', required: true,
    vendorTypes: ['ot_ics'], minRisk: 'extreme'
  },

  // ── SECTION 9: FINANCIAL SERVICES SPECIFIC ──
  {
    id: 'fin_01', section: 'Financial Services Security',
    text: 'Are you regulated by a financial authority (FCA, BaFin, RBI, etc.)? Which one?',
    type: 'text', required: true,
    vendorTypes: ['financial'], minRisk: 'low'
  },
  {
    id: 'fin_02', section: 'Financial Services Security',
    text: 'Do you comply with PCI DSS? What level?',
    type: 'select', required: true,
    vendorTypes: ['financial'], minRisk: 'medium',
    options: ['Not applicable', 'Level 4', 'Level 3', 'Level 2', 'Level 1']
  },
  {
    id: 'fin_03', section: 'Financial Services Security',
    text: 'Describe your fraud detection and anti-money laundering controls.',
    type: 'text', required: true,
    vendorTypes: ['financial'], minRisk: 'high'
  },

  // ── SECTION 10: EXTREME RISK (NATIONAL INFRASTRUCTURE) ──
  {
    id: 'ex_01', section: 'Critical Infrastructure Controls',
    text: 'Is your organisation classified as Critical National Infrastructure (CNI) in any jurisdiction?',
    type: 'yes_no', required: true, vendorTypes: 'all', minRisk: 'extreme'
  },
  {
    id: 'ex_02', section: 'Critical Infrastructure Controls',
    text: 'Have you completed a NIS2 readiness assessment? Provide evidence.',
    type: 'text', required: true, vendorTypes: 'all', minRisk: 'extreme'
  },
  {
    id: 'ex_03', section: 'Critical Infrastructure Controls',
    text: 'Describe your nation-state threat modelling and advanced persistent threat (APT) defences.',
    type: 'text', required: true, vendorTypes: 'all', minRisk: 'extreme'
  },
  {
    id: 'ex_04', section: 'Critical Infrastructure Controls',
    text: 'Do you participate in sector-specific Information Sharing and Analysis Centres (ISACs)?',
    type: 'yes_no', required: true, vendorTypes: 'all', minRisk: 'extreme'
  },
  {
    id: 'ex_05', section: 'Critical Infrastructure Controls',
    text: 'Provide your latest independent third-party security assessment report reference.',
    type: 'text', required: true, vendorTypes: 'all', minRisk: 'extreme'
  },
]

export function filterQuestions(vendorType: VendorType, riskLevel: RiskLevel): Question[] {
  return MASTER_QUESTIONS.filter(q => {
    const typeMatch = q.vendorTypes === 'all' || q.vendorTypes.includes(vendorType)
    const riskMatch = meetsMinRisk(q.minRisk, riskLevel)
    return typeMatch && riskMatch
  })
}

export function groupBySection(questions: Question[]): Record<string, Question[]> {
  return questions.reduce((acc, q) => {
    if (!acc[q.section]) acc[q.section] = []
    acc[q.section].push(q)
    return acc
  }, {} as Record<string, Question[]>)
}
