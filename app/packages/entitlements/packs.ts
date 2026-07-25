/**
 * Prvis standard entitlement packs
 *
 * IMPORTANT: Prvis Enterprise is entitlement-based — every feature is scoped and purchased.
 * A customer who buys 12 questionnaires/year gets exactly 12. Quantities are enforced.
 * These packs are starting points — admin always configures the exact entitlements per customer.
 * There is no "unlimited" — all quantities are explicit.
 */

export type PackFeature = {
  feature:  string
  quantity: number
  label:    string
  period:   'year' | 'quarter' | 'perpetual'
}

export type Pack = {
  id:           string
  product:      'personal' | 'enterprise'
  name:         string
  description:  string
  features:     PackFeature[]
  selfService:  boolean   // personal = true, enterprise = false (always admin-configured)
  stripeProductId?: string
}

export const STANDARD_PACKS: Pack[] = [

  // ── Prvis Personal (free, auto-provisioned on registration) ──────────────
  {
    id:          'prvis_personal',
    product:     'personal',
    name:        'Prvis Personal',
    description: 'Free for individuals. Self-service only, no Prvis support.',
    selfService: true,
    features: [
      { feature:'grc_questionnaire', quantity:2,   period:'quarter', label:'Vendor assessments per quarter' },
      { feature:'grc_templates',     quantity:999, period:'year',    label:'Standard templates (read-only)' },
    ],
  },

  // ── Prvis Enterprise — example starting packs (always admin-customised) ──
  // These are illustrative only. Admin sets exact quantities per customer.
  {
    id:          'enterprise_standard',
    product:     'enterprise',
    name:        'Enterprise Standard',
    description: 'Standard compliance programme. Quantities set per customer.',
    selfService: false,
    features: [
      { feature:'grc_questionnaire', quantity:12,  period:'year', label:'Vendor assessments per year' },
      { feature:'grc_documents',     quantity:50,  period:'year', label:'Documents per year' },
      { feature:'grc_templates',     quantity:999, period:'year', label:'All standard templates' },
      { feature:'grc_signing',       quantity:50,  period:'year', label:'Document signatures per year' },
      { feature:'connectors',        quantity:3,   period:'year', label:'Data connectors' },
    ],
  },
  {
    id:          'enterprise_growth',
    product:     'enterprise',
    name:        'Enterprise Growth',
    description: 'Larger compliance programme. Quantities set per customer.',
    selfService: false,
    features: [
      { feature:'grc_questionnaire', quantity:50,  period:'year', label:'Vendor assessments per year' },
      { feature:'grc_documents',     quantity:200, period:'year', label:'Documents per year' },
      { feature:'grc_templates',     quantity:999, period:'year', label:'All templates' },
      { feature:'grc_signing',       quantity:200, period:'year', label:'Document signatures per year' },
      { feature:'connectors',        quantity:9,   period:'year', label:'All data connectors' },
      { feature:'sso',               quantity:1,   period:'year', label:'Enterprise SSO' },
    ],
  },
]

export function getPack(id: string): Pack | undefined {
  return STANDARD_PACKS.find(p => p.id === id)
}

export function getPersonalPack(): Pack {
  return STANDARD_PACKS.find(p => p.id === 'prvis_personal')!
}
