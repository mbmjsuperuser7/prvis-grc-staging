/**
 * requirements-fallback.ts
 * In-memory fallback when prvis_system DB is not seeded.
 * Builds framework requirements from the existing framework catalogues.
 * Remove this file once system DB is seeded on all environments.
 */

import { SOC2_FRAMEWORK }             from '@/lib/frameworks/soc2'
import { ISO27001_FRAMEWORK }         from '@/lib/frameworks/iso27001'
import { HIPAA_FRAMEWORK }            from '@/lib/frameworks/hipaa'
import { NIS2_FRAMEWORK }             from '@/lib/frameworks/nis2'
import { GDPR_FRAMEWORK }             from '@/lib/frameworks/gdpr'
import { PCI_DSS_FRAMEWORK }          from '@/lib/frameworks/pci-dss-v4'
import { CYBER_ESSENTIALS_FRAMEWORK } from '@/lib/frameworks/cyber-essentials-plus'
import { ISO42001_FRAMEWORK }         from '@/lib/frameworks/iso42001'
import { DPDP_FRAMEWORK }             from '@/lib/frameworks/dpdp'
import { FEDRAMP_MODERATE_FRAMEWORK } from '@/lib/frameworks/fedramp-moderate'

const CATALOGUE: Record<string, any> = {
  soc2:                  SOC2_FRAMEWORK,
  iso27001:              ISO27001_FRAMEWORK,
  hipaa:                 HIPAA_FRAMEWORK,
  nis2:                  NIS2_FRAMEWORK,
  gdpr:                  GDPR_FRAMEWORK,
  'pci-dss-v4':          PCI_DSS_FRAMEWORK,
  'cyber-essentials-plus': CYBER_ESSENTIALS_FRAMEWORK,
  iso42001:              ISO42001_FRAMEWORK,
  dpdp:                  DPDP_FRAMEWORK,
  'fedramp-moderate':    FEDRAMP_MODERATE_FRAMEWORK,
}

export function getAllFrameworkRequirements(frameworkId: string): any[] {
  const fw = CATALOGUE[frameworkId]
  if (!fw) return []
  return fw.controls.map((c: any) => ({
    _id:              `${frameworkId}:${c.id}`,
    frameworkId,
    requirementId:    c.id,
    domain:           c.family,
    title:            c.title,
    text:             c.requirement,
    evidenceRequired: c.evidenceRequired || [],
  }))
}
