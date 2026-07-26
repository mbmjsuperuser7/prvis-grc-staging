/**
 * seed-grc-system.ts
 * Seeds the prvis_system DB with:
 *   - Framework definitions
 *   - Framework requirements (clauses/criteria/articles)
 *   - PCF controls
 *   - Control-requirement mappings
 *
 * Run: ts-node scripts/seed-grc-system.ts
 * Safe to run multiple times — uses upsert.
 *
 * Migrated from prvis's root scripts/ during the full GRC/prvis segregation --
 * this seeds GRC's own reference data (frameworks, PCF controls) into the shared
 * prvis_system database, so it belongs in this repo, not the platform monorepo.
 * Only getSystemCollection itself (packages/db) is genuinely shared/cross-product
 * and correctly stays vendored rather than moved.
 */

import { getSystemCollection } from '../app/packages/db/index'
import { PCF_CONTROLS }       from '../app/lib/pcf/controls'
import { PCF_FRAMEWORK_MAP }  from '../app/lib/pcf/framework-map'
import { SOC2_FRAMEWORK }             from '../app/lib/frameworks/soc2'
import { ISO27001_FRAMEWORK }         from '../app/lib/frameworks/iso27001'
import { HIPAA_FRAMEWORK }            from '../app/lib/frameworks/hipaa'
import { NIS2_FRAMEWORK }             from '../app/lib/frameworks/nis2'
import { GDPR_FRAMEWORK }             from '../app/lib/frameworks/gdpr'
import { PCI_DSS_FRAMEWORK }          from '../app/lib/frameworks/pci-dss-v4'
import { CYBER_ESSENTIALS_FRAMEWORK } from '../app/lib/frameworks/cyber-essentials-plus'
import { ISO42001_FRAMEWORK }         from '../app/lib/frameworks/iso42001'
import { DPDP_FRAMEWORK }             from '../app/lib/frameworks/dpdp'
import { FEDRAMP_MODERATE_FRAMEWORK } from '../app/lib/frameworks/fedramp-moderate'

const ALL_FRAMEWORKS = [
  SOC2_FRAMEWORK, ISO27001_FRAMEWORK, HIPAA_FRAMEWORK,
  NIS2_FRAMEWORK, GDPR_FRAMEWORK, PCI_DSS_FRAMEWORK,
  CYBER_ESSENTIALS_FRAMEWORK, ISO42001_FRAMEWORK,
  DPDP_FRAMEWORK, FEDRAMP_MODERATE_FRAMEWORK,
]

async function seed() {
  console.log('Seeding GRC system data...\n')

  const fwCol = await getSystemCollection('frameworks')
  for (const fw of ALL_FRAMEWORKS) {
    await fwCol.updateOne(
      { _id: fw.id },
      { $set: { _id: fw.id, name: fw.name, version: fw.version, updatedAt: new Date().toISOString() } },
      { upsert: true }
    )
    console.log(`  ✓ framework: ${fw.name}`)
  }

  const reqCol = await getSystemCollection('framework_requirements')
  for (const fw of ALL_FRAMEWORKS) {
    for (const ctrl of fw.controls) {
      const reqId = `${fw.id}:${ctrl.id}`
      await reqCol.updateOne(
        { _id: reqId },
        { $set: {
          _id:           reqId,
          frameworkId:   fw.id,
          requirementId: ctrl.id,
          domain:        ctrl.family,
          title:         ctrl.title,
          text:          ctrl.requirement,
          evidenceRequired: ctrl.evidenceRequired,
          updatedAt:     new Date().toISOString(),
        }},
        { upsert: true }
      )
    }
    console.log(`  ✓ requirements: ${fw.name} (${fw.controls.length} controls)`)
  }

  const pcfCol = await getSystemCollection('pcf_controls')
  for (const ctrl of PCF_CONTROLS) {
    await pcfCol.updateOne(
      { _id: ctrl._id },
      { $set: { ...ctrl, updatedAt: new Date().toISOString() } },
      { upsert: true }
    )
  }
  console.log(`  ✓ PCF controls: ${PCF_CONTROLS.length} controls`)

  const mapCol = await getSystemCollection('control_req_map')
  let mappingCount = 0
  for (const [reqId, mappings] of Object.entries(PCF_FRAMEWORK_MAP)) {
    for (const m of mappings) {
      for (const pcfControlId of m.pcfControlIds) {
        const mapId = `${reqId}::${pcfControlId}`
        const [frameworkId, requirementId] = reqId.split(':').reduce(
          (acc, part, i, arr) => i === 0 ? [part, arr.slice(1).join(':')] : acc,
          ['', ''] as [string, string]
        )
        await mapCol.updateOne(
          { _id: mapId },
          { $set: { _id: mapId, pcfControlId, frameworkId, requirementId, mapping: m.mapping, updatedAt: new Date().toISOString() } },
          { upsert: true }
        )
        mappingCount++
      }
    }
  }
  console.log(`  ✓ control-requirement mappings: ${mappingCount}`)

  console.log('\n✓ GRC system seed complete')
  process.exit(0)
}

seed().catch(e => { console.error(e); process.exit(1) })
