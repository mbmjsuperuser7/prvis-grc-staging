/**
 * Framework — a compliance standard (SOC 2, ISO 27001, FedRAMP etc.)
 * Stored in the GRC database, shared across all orgs
 */
export type FrameworkStatus = 'active' | 'deprecated' | 'draft'
export type AutomationTier  = 'auto' | 'ai_gen' | 'structured' | 'manual'

export type FrameworkControl = {
  id:               string      // e.g. "cc6.3", "annex-a-8.5", "ac-2"
  familyId:         string      // e.g. "cc6", "theme-8", "ac"
  familyName:       string      // e.g. "Logical and Physical Access"
  name:             string      // short name e.g. "Access credentials managed"
  requirement:      string      // full requirement text
  testProcedure:    string      // what an auditor checks
  evidenceRequired: string[]    // list of evidence types required
  automationTier:   AutomationTier
  connectors:       string[]    // which connectors can collect evidence e.g. ['okta','aws']
  evidenceExpiry?:  number      // days — how long evidence is valid. null = until next audit
  guidance:         string      // implementation guidance specific to common tech stacks
  required:         boolean     // false = addressable (HIPAA) or optional (e.g. if N/A justified)
  crossMappings:    { frameworkId: string; controlId: string }[]  // same control in other frameworks
}

export type Framework = {
  id:           string    // e.g. "soc2", "iso27001", "fedramp-moderate"
  name:         string    // e.g. "SOC 2 Type II"
  version:      string    // e.g. "2017", "2022", "Rev5"
  category:     string    // e.g. "US Compliance", "International", "UK Compliance"
  description:  string
  status:       FrameworkStatus
  controls:     FrameworkControl[]
  families:     { id: string; name: string; order: number }[]
  certifyingBody?: string  // e.g. "AICPA", "UKAS", "ANAB"
  auditPeriod?: string     // e.g. "12 months", "Point in time"
  tags:         string[]
  createdAt:    string
  updatedAt:    string
}

export const FRAMEWORK_IDS = [
  'soc2', 'iso27001', 'fedramp-moderate', 'hipaa', 'nis2',
  'gdpr', 'pci-dss-v4', 'cyber-essentials-plus', 'iso42001', 'dpdp'
] as const

export type FrameworkId = typeof FRAMEWORK_IDS[number]
