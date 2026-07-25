/**
 * lib/risk/calculator.ts
 * Calculates risk score using the org's configured methodology.
 * Falls back to Prvis default if no custom methodology is set.
 */

import { getUserCollection, getIdentityCollection } from '@prvis/db'
import { evaluate } from 'mathjs'

export interface RiskScore {
  score:       number
  rating:      string   // Low | Medium | High | Critical
  methodology: string   // 'default' | 'custom'
  breakdown:   Record<string, number>
}

// ── Prvis default methodology ────────────────────────────────────────────────
const DEFAULT_METHODOLOGY = {
  formula:     'likelihood * impact',
  thresholds:  [
    { max: 4,  rating: 'Low'      },
    { max: 9,  rating: 'Medium'   },
    { max: 17, rating: 'High'     },
    { max: 25, rating: 'Critical' },
  ],
  likelihoodScale: { min: 1, max: 5 },
  impactScale:     { min: 1, max: 5 },
}

// ── Map questionnaire risk level to likelihood/impact defaults ───────────────
const RISK_LEVEL_TO_SCORE: Record<string, { likelihood: number; impact: number }> = {
  low:      { likelihood: 1, impact: 1 },
  medium:   { likelihood: 2, impact: 3 },
  high:     { likelihood: 3, impact: 4 },
  critical: { likelihood: 4, impact: 4 },
  extreme:  { likelihood: 5, impact: 5 },
}

// ── Derive control coverage % from responses ─────────────────────────────────
function controlCoverage(responses: Record<string, any>): number {
  if (!responses || Object.keys(responses).length === 0) return 0.5

  const values = Object.values(responses)
  const positive = values.filter(v =>
    v === 'Yes' || v === 'In progress' || (Array.isArray(v) && v.length > 0)
  ).length

  return positive / values.length
}

// ── Rate a score against thresholds ─────────────────────────────────────────
function rateScore(score: number, thresholds: typeof DEFAULT_METHODOLOGY.thresholds): string {
  for (const t of thresholds) {
    if (score <= t.max) return t.rating
  }
  return thresholds[thresholds.length - 1].rating
}

// ── Main calculator ──────────────────────────────────────────────────────────
export async function calculateRiskScore(params: {
  orgId:     string
  region:    string
  responses: Record<string, any>
  riskLevel: string
}): Promise<RiskScore> {
  const { orgId, region, responses, riskLevel } = params

  // Load org methodology
  let methodology = null
  try {
    const orgs = await getIdentityCollection('orgs')
    const org = await orgs.findOne({ _id: orgId as any })
    if (org?.settings?.riskMethodology === 'custom') {
      const methodCol = await getUserCollection(region, 'risk_methodologies')
      methodology = await methodCol.findOne({ orgId, active: true })
    }
  } catch {
    // Fall through to default
  }

  const base = RISK_LEVEL_TO_SCORE[riskLevel] || RISK_LEVEL_TO_SCORE.medium
  const coverage = controlCoverage(responses)

  if (methodology) {
    // ── Custom methodology ──────────────────────────────────────────────────
    try {
      const scope = {
        likelihood:           base.likelihood,
        impact:               base.impact,
        control_coverage_pct: coverage,
        asset_criticality:    methodology.assetCriticality || 3,
      }

      const score = Number(evaluate(methodology.formula, scope))
      const rating = rateScore(score, methodology.thresholds || DEFAULT_METHODOLOGY.thresholds)

      return {
        score:       Math.round(score * 10) / 10,
        rating,
        methodology: 'custom',
        breakdown:   { ...scope, rawScore: score },
      }
    } catch {
      // Formula evaluation failed — fall back to default
    }
  }

  // ── Default methodology: Risk = Likelihood × Impact ─────────────────────
  const score = base.likelihood * base.impact
  const rating = rateScore(score, DEFAULT_METHODOLOGY.thresholds)

  return {
    score,
    rating,
    methodology: 'default',
    breakdown: {
      likelihood:           base.likelihood,
      impact:               base.impact,
      control_coverage_pct: coverage,
    },
  }
}
