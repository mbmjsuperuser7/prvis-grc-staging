/**
 * PCF Framework Mapping
 * Maps each framework requirement to the PCF controls that satisfy it.
 * This is the "define once, satisfy many" layer.
 * Format: frameworkId:requirementId → pcfControlId[]
 */

export const PCF_FRAMEWORK_MAP: Record<string, { pcfControlIds: string[]; mapping: 'full'|'partial' }[]> = {

  // ── SOC 2 ──────────────────────────────────────────────────────────────────
  'soc2:CC6.1': [
    { pcfControlIds: ['pcf:ac:mfa-privileged'],       mapping: 'full' },
    { pcfControlIds: ['pcf:ac:least-privilege'],       mapping: 'partial' },
    { pcfControlIds: ['pcf:dp:encryption-at-rest'],    mapping: 'partial' },
    { pcfControlIds: ['pcf:dp:encryption-in-transit'], mapping: 'partial' },
  ],
  'soc2:CC6.2': [
    { pcfControlIds: ['pcf:ac:joiner-mover-leaver'],   mapping: 'full' },
    { pcfControlIds: ['pcf:ac:least-privilege'],        mapping: 'partial' },
  ],
  'soc2:CC6.3': [
    { pcfControlIds: ['pcf:ac:mfa-privileged'],        mapping: 'full' },
    { pcfControlIds: ['pcf:ac:least-privilege'],       mapping: 'full' },
  ],
  'soc2:CC7.1': [
    { pcfControlIds: ['pcf:vm:vuln-scanning'],         mapping: 'full' },
    { pcfControlIds: ['pcf:ml:audit-logging'],         mapping: 'partial' },
  ],
  'soc2:CC7.2': [
    { pcfControlIds: ['pcf:ml:audit-logging'],         mapping: 'full' },
  ],
  'soc2:CC8.1': [
    { pcfControlIds: ['pcf:cm:code-review'],           mapping: 'full' },
    { pcfControlIds: ['pcf:cm:separate-environments'], mapping: 'partial' },
  ],
  'soc2:CC9.1': [
    { pcfControlIds: ['pcf:rm:risk-assessment'],       mapping: 'full' },
  ],
  'soc2:CC9.2': [
    { pcfControlIds: ['pcf:vm:vendor-assessment'],     mapping: 'full' },
  ],
  'soc2:A1.2': [
    { pcfControlIds: ['pcf:bc:backup-recovery'],       mapping: 'full' },
  ],

  // ── ISO 27001 ──────────────────────────────────────────────────────────────
  'iso27001:A.5.1':  [{ pcfControlIds: ['pcf:rm:risk-assessment'],       mapping: 'partial' }],
  'iso27001:A.5.15': [{ pcfControlIds: ['pcf:ac:least-privilege'],        mapping: 'full' }, { pcfControlIds: ['pcf:ac:mfa-privileged'], mapping: 'partial' }],
  'iso27001:A.6.1':  [{ pcfControlIds: ['pcf:ps:security-training'],      mapping: 'partial' }],
  'iso27001:A.6.3':  [{ pcfControlIds: ['pcf:ps:security-training'],      mapping: 'full' }],
  'iso27001:A.6.5':  [{ pcfControlIds: ['pcf:ac:joiner-mover-leaver'],    mapping: 'full' }],
  'iso27001:A.8.2':  [{ pcfControlIds: ['pcf:ac:mfa-privileged'],         mapping: 'full' }],
  'iso27001:A.8.3':  [{ pcfControlIds: ['pcf:ac:least-privilege'],        mapping: 'full' }],
  'iso27001:A.8.5':  [{ pcfControlIds: ['pcf:ac:mfa-privileged'],         mapping: 'full' }],
  'iso27001:A.8.8':  [{ pcfControlIds: ['pcf:vm:vuln-scanning'],          mapping: 'full' }],
  'iso27001:A.8.15': [{ pcfControlIds: ['pcf:ml:audit-logging'],          mapping: 'full' }],
  'iso27001:A.8.24': [{ pcfControlIds: ['pcf:dp:encryption-at-rest'], mapping: 'partial' }, { pcfControlIds: ['pcf:dp:encryption-in-transit'], mapping: 'partial' }],
  'iso27001:A.8.28': [{ pcfControlIds: ['pcf:cm:code-review'],            mapping: 'full' }],
  'iso27001:6.1':    [{ pcfControlIds: ['pcf:rm:risk-assessment'],        mapping: 'full' }],
  'iso27001:8.2':    [{ pcfControlIds: ['pcf:rm:risk-assessment'],        mapping: 'full' }],

  // ── HIPAA ──────────────────────────────────────────────────────────────────
  'hipaa:164.308.a.1': [{ pcfControlIds: ['pcf:rm:risk-assessment'],     mapping: 'full' }],
  'hipaa:164.308.a.3': [{ pcfControlIds: ['pcf:ac:joiner-mover-leaver'], mapping: 'full' }],
  'hipaa:164.308.a.4': [{ pcfControlIds: ['pcf:ac:least-privilege'],     mapping: 'full' }],
  'hipaa:164.308.a.5': [{ pcfControlIds: ['pcf:ps:security-training'],   mapping: 'full' }],
  'hipaa:164.308.a.6': [{ pcfControlIds: ['pcf:ir:ir-plan'],             mapping: 'full' }],
  'hipaa:164.308.a.7': [{ pcfControlIds: ['pcf:bc:backup-recovery'],     mapping: 'full' }],
  'hipaa:164.312.a.1': [{ pcfControlIds: ['pcf:ac:mfa-privileged'],      mapping: 'partial' }, { pcfControlIds: ['pcf:ac:least-privilege'], mapping: 'partial' }],
  'hipaa:164.312.b':   [{ pcfControlIds: ['pcf:ml:audit-logging'],       mapping: 'full' }],
  'hipaa:164.312.d':   [{ pcfControlIds: ['pcf:ac:mfa-privileged'],      mapping: 'full' }],
  'hipaa:164.312.e.1': [{ pcfControlIds: ['pcf:dp:encryption-in-transit'], mapping: 'full' }],
  'hipaa:164.310.d.1': [{ pcfControlIds: ['pcf:dp:encryption-at-rest'],  mapping: 'partial' }],

  // ── GDPR ───────────────────────────────────────────────────────────────────
  'gdpr:32': [
    { pcfControlIds: ['pcf:dp:encryption-at-rest'],    mapping: 'partial' },
    { pcfControlIds: ['pcf:dp:encryption-in-transit'], mapping: 'partial' },
    { pcfControlIds: ['pcf:ac:mfa-privileged'],        mapping: 'partial' },
    { pcfControlIds: ['pcf:ac:least-privilege'],       mapping: 'partial' },
    { pcfControlIds: ['pcf:vm:vuln-scanning'],         mapping: 'partial' },
  ],
  'gdpr:33': [{ pcfControlIds: ['pcf:ir:ir-plan'],              mapping: 'partial' }],
  'gdpr:28': [{ pcfControlIds: ['pcf:vm:vendor-assessment'],    mapping: 'full' }],

  // ── PCI DSS v4 ─────────────────────────────────────────────────────────────
  'pci-dss-v4:pci.6': [{ pcfControlIds: ['pcf:vm:vuln-scanning'],         mapping: 'full' }, { pcfControlIds: ['pcf:cm:code-review'], mapping: 'partial' }],
  'pci-dss-v4:pci.7': [{ pcfControlIds: ['pcf:ac:least-privilege'],       mapping: 'full' }],
  'pci-dss-v4:pci.8': [{ pcfControlIds: ['pcf:ac:mfa-privileged'],        mapping: 'full' }],
  'pci-dss-v4:pci.10':[{ pcfControlIds: ['pcf:ml:audit-logging'],         mapping: 'full' }],
  'pci-dss-v4:pci.11':[{ pcfControlIds: ['pcf:vm:vuln-scanning'],         mapping: 'full' }],
  'pci-dss-v4:pci.3': [{ pcfControlIds: ['pcf:dp:encryption-at-rest'],    mapping: 'full' }],
  'pci-dss-v4:pci.4': [{ pcfControlIds: ['pcf:dp:encryption-in-transit'], mapping: 'full' }],

  // ── NIS2 ───────────────────────────────────────────────────────────────────
  'nis2:nis2.21.2.a': [{ pcfControlIds: ['pcf:rm:risk-assessment'],       mapping: 'full' }],
  'nis2:nis2.21.2.b': [{ pcfControlIds: ['pcf:ir:ir-plan'],               mapping: 'full' }],
  'nis2:nis2.21.2.c': [{ pcfControlIds: ['pcf:bc:backup-recovery'],       mapping: 'full' }],
  'nis2:nis2.21.2.d': [{ pcfControlIds: ['pcf:vm:vendor-assessment'],     mapping: 'full' }],
  'nis2:nis2.21.2.e': [{ pcfControlIds: ['pcf:vm:vuln-scanning'],         mapping: 'partial' }, { pcfControlIds: ['pcf:ac:least-privilege'], mapping: 'partial' }],
  'nis2:nis2.21.2.f': [{ pcfControlIds: ['pcf:ac:least-privilege'],       mapping: 'full' }, { pcfControlIds: ['pcf:ac:mfa-privileged'], mapping: 'partial' }],
  'nis2:nis2.21.2.i': [{ pcfControlIds: ['pcf:ac:mfa-privileged'],        mapping: 'full' }],
  'nis2:nis2.21.2.h': [{ pcfControlIds: ['pcf:ps:security-training'],     mapping: 'full' }],

  // ── FedRAMP Moderate ────────────────────────────────────────────────────────
  'fedramp-moderate:ac-2':  [{ pcfControlIds: ['pcf:ac:joiner-mover-leaver'],  mapping: 'full' }],
  'fedramp-moderate:ac-3':  [{ pcfControlIds: ['pcf:ac:least-privilege'],       mapping: 'full' }],
  'fedramp-moderate:ia-2':  [{ pcfControlIds: ['pcf:ac:mfa-privileged'],        mapping: 'full' }],
  'fedramp-moderate:au-12': [{ pcfControlIds: ['pcf:ml:audit-logging'],         mapping: 'full' }],
  'fedramp-moderate:ca-7':  [{ pcfControlIds: ['pcf:vm:vuln-scanning'],         mapping: 'partial' }],
  'fedramp-moderate:ir-4':  [{ pcfControlIds: ['pcf:ir:ir-plan'],               mapping: 'full' }],
  'fedramp-moderate:ra-5':  [{ pcfControlIds: ['pcf:vm:vuln-scanning'],         mapping: 'full' }],
  'fedramp-moderate:sc-8':  [{ pcfControlIds: ['pcf:dp:encryption-in-transit'], mapping: 'full' }],
  'fedramp-moderate:si-2':  [{ pcfControlIds: ['pcf:vm:vuln-scanning'],         mapping: 'partial' }],

  // ── Cyber Essentials Plus ───────────────────────────────────────────────────
  'cyber-essentials-plus:ce.ac':  [{ pcfControlIds: ['pcf:ac:least-privilege'],        mapping: 'full' }, { pcfControlIds: ['pcf:ac:mfa-privileged'], mapping: 'partial' }],
  'cyber-essentials-plus:ce.pm':  [{ pcfControlIds: ['pcf:vm:vuln-scanning'],          mapping: 'full' }],
  'cyber-essentials-plus:ce.mfa': [{ pcfControlIds: ['pcf:ac:mfa-privileged'],         mapping: 'full' }],

  // ── ISO 42001 ───────────────────────────────────────────────────────────────
  'iso42001:42001.6':   [{ pcfControlIds: ['pcf:rm:risk-assessment'],     mapping: 'partial' }],
  'iso42001:42001.7':   [{ pcfControlIds: ['pcf:ps:security-training'],   mapping: 'partial' }],
  'iso42001:42001.8.5': [{ pcfControlIds: ['pcf:ai:ai-usage-policy'],     mapping: 'partial' }],

  // ── DPDP Act ────────────────────────────────────────────────────────────────
  'dpdp:dpdp.8':   [{ pcfControlIds: ['pcf:dp:encryption-at-rest'],       mapping: 'partial' }, { pcfControlIds: ['pcf:vm:vuln-scanning'], mapping: 'partial' }],
  'dpdp:dpdp.8.6': [{ pcfControlIds: ['pcf:ir:ir-plan'],                  mapping: 'partial' }],
  'dpdp:dpdp.16':  [{ pcfControlIds: ['pcf:vm:vendor-assessment'],        mapping: 'partial' }],
}
