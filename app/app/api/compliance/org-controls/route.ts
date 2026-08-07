/**
 * /api/compliance/org-controls
 * Tenant-scoped. orgId enforced at every level.
 * Uses PCF framework map — framework requirements → PCF controls → org status
 */
export const dynamic = 'force-dynamic'
import { NextRequest, NextResponse } from 'next/server'
import { getSessionClaims }          from '@/lib/session'
import { getOrgCollection, getSystemCollection } from '@prvis/db'
import { getOrgRegion } from '@/lib/org-region'
import { PCF_CONTROLS }              from '@/lib/pcf/controls'
import { PCF_FRAMEWORK_MAP }         from '@/lib/pcf/framework-map'
import { hasFeature }                from '@prvis/entitlements'
import { can }                       from '@prvis/pbac'

// GET /api/compliance/org-controls?frameworkId=soc2
export async function GET(req: NextRequest) {
  const claims = await getSessionClaims(req)
  if (!claims) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })

  const orgId      = claims.orgId
  const region     = await getOrgRegion(orgId)  // FIXED: was the logged-in user's own region
  const frameworkId = req.nextUrl.searchParams.get('frameworkId')
  if (!orgId)       return NextResponse.json({ error: 'No org context' }, { status: 400 })
  if (!frameworkId) return NextResponse.json({ error: 'frameworkId required' }, { status: 400 })

  // ── GATE 1: ENTITLEMENT — does the ORG even have this framework at all? ─────
  // This is precisely, physically, THE line. Not a diagram. If customX bought
  // iso27001 but not gdpr, this is what blocks the gdpr request outright --
  // before ANY database is touched, before ANY user-level check even runs.
  const entitled = await hasFeature(orgId, 'grc', frameworkId).catch(() => false)
  if (!entitled) {
    return NextResponse.json({ error: `Org not entitled to ${frameworkId}` }, { status: 403 })
  }

  // ── GATE 2: PBAC — given the org HAS it, can THIS SPECIFIC USER see it? ──────
  // This is where Vikas-vs-Claude, iso27001-vs-gdpr actually gets enforced.
  // frameworkId (already known, from the URL, right here) becomes the
  // resourceId -- this is the "already have the real data in hand" moment,
  // no separate lookup needed, because frameworkId already IS the thing.
  const authorized = await can(claims.sub, orgId, 'grc', 'read', 'methodology', frameworkId)
  if (!authorized) {
    return NextResponse.json({ error: `Not authorized for ${frameworkId}` }, { status: 403 })
  }

  // Get framework requirements — try system DB first, fall back to in-memory catalogue
  let requirements: any[] = []
  try {
    const reqCol = await getSystemCollection('framework_requirements')
    requirements = await reqCol.find({ frameworkId }).sort({ domain: 1, requirementId: 1 }).toArray()
  } catch { /* system DB not seeded yet — use in-memory fallback */ }

  // Fallback: build requirements from in-memory framework catalogues
  if (requirements.length === 0) {
    const { getAllFrameworkRequirements } = await import('@/lib/pcf/requirements-fallback')
    requirements = getAllFrameworkRequirements(frameworkId)
  }

  if (requirements.length === 0) {
    return NextResponse.json({ error: `Framework '${frameworkId}' not found` }, { status: 404 })
  }

  // Get org's control statuses from tenant DB (orgId enforced)
  const orgCtrlCol = await getOrgCollection(region, 'controls', orgId)
  const orgControls = await orgCtrlCol.find({ frameworkId }).toArray()

  // Build status map: pcfControlId → org status
  const statusMap = new Map(orgControls.map((c: any) => [c.pcfControlId, c]))

  // Build response: requirements with mapped PCF controls and org status
  const result = requirements.map((req: any) => {
    const reqKey = `${frameworkId}:${req.requirementId}`
    const mappings = PCF_FRAMEWORK_MAP[reqKey] || []

    const controls = mappings.flatMap(m =>
      m.pcfControlIds.map(pcfId => {
        const pcf    = PCF_CONTROLS.find(c => c._id === pcfId)
        const status = statusMap.get(pcfId)
        return {
          pcfControlId:  pcfId,
          title:         pcf?.title || pcfId,
          statement:     pcf?.statement || '',
          domain:        pcf?.domain || '',
          mapping:       m.mapping,
          status:        status?.status || 'not_started',
          ownerId:       status?.ownerId || null,
          ownerEmail:    status?.ownerEmail || null,
          dueDate:       status?.dueDate || null,
          evidenceCount: status?.evidenceCount || 0,
          openTasks:     status?.openTasks || 0,
          lastTestedAt:  status?.lastTestedAt || null,
          automatedStatus: status?.automatedStatus || 'not_configured',
        }
      })
    )

    return {
      requirementId:    req.requirementId,
      domain:           req.domain,
      title:            req.title,
      text:             req.text,
      evidenceRequired: req.evidenceRequired || [],
      controls,
      // Aggregate status: passing if all full-mapping controls pass
      status: controls.length === 0 ? 'not_configured' :
              controls.every(c => c.status === 'passing')   ? 'passing' :
              controls.some(c => c.status === 'failing')    ? 'failing' :
              controls.some(c => c.status === 'in_progress')? 'in_progress' : 'not_started',
    }
  })

  // Group by domain
  const byDomain = result.reduce((acc: any, r: any) => {
    if (!acc[r.domain]) acc[r.domain] = []
    acc[r.domain].push(r)
    return acc
  }, {})

  // Score
  const total   = result.length
  const passing = result.filter(r => r.status === 'passing').length
  const failing = result.filter(r => r.status === 'failing').length
  const score   = total > 0 ? Math.round((passing / total) * 100) : 0

  // Build flat controls array for backward compatibility with compliance page
  const controls = result.flatMap((req: any) =>
    req.controls.map((ctrl: any) => ({
      ...ctrl,
      requirementId:    req.requirementId,
      familyId:         req.domain.toLowerCase().replace(/\s+/g, '-'),
      familyName:       req.domain,
      requirementText:  req.text,
      requirementTitle: req.title,
      evidenceRequired: req.evidenceRequired,
    }))
  )

  return NextResponse.json({ byDomain, controls, score, total, passing, failing, frameworkId,
    stats: { score, total, passing, failing } })
}

// PATCH /api/compliance/org-controls — update a control's status/owner
export async function PATCH(req: NextRequest) {
  const claims = await getSessionClaims(req)
  if (!claims) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })

  const orgId  = claims.orgId
  const region = await getOrgRegion(orgId)  // FIXED: was the logged-in user's own region
  if (!orgId) return NextResponse.json({ error: 'No org context' }, { status: 400 })

  const { pcfControlId, frameworkId, status, ownerId, ownerEmail, dueDate, notes, inScope, soaJustification } = await req.json()
  if (!pcfControlId || !frameworkId) return NextResponse.json({ error: 'pcfControlId and frameworkId required' }, { status: 400 })

  const orgCtrlCol = await getOrgCollection(region, 'controls', orgId)
  const now = new Date().toISOString()

  const update: any = { updatedAt: now }
  if (status         !== undefined) { update.status = status; update[`last${status.charAt(0).toUpperCase()+status.slice(1)}At`] = now }
  if (ownerId        !== undefined) update.ownerId = ownerId
  if (ownerEmail     !== undefined) update.ownerEmail = ownerEmail
  if (dueDate        !== undefined) update.dueDate = dueDate
  if (notes          !== undefined) update.notes = notes
  if (inScope        !== undefined) update.inScope = inScope
  if (soaJustification !== undefined) update.soaJustification = soaJustification

  await orgCtrlCol.updateOne(
    { pcfControlId, frameworkId },
    { $set: update, $setOnInsert: { pcfControlId, frameworkId, createdAt: now, evidenceCount: 0, openTasks: 0 } },
    { upsert: true }
  )

  return NextResponse.json({ ok: true })
}
