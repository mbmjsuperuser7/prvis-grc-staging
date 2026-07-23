'use client'
import { useEffect, useState, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import { useRouter } from 'next/navigation'
export const dynamic = 'force-dynamic'
import Nav from '@/components/Nav'
import Link from 'next/link'
import {
  VENDOR_TYPE_LABELS, RISK_LEVEL_LABELS,
  filterQuestions, groupBySection,
  VendorType, RiskLevel, Question
} from '@/lib/questionnaire-data'
import { PolicyGate } from '@prvis/pbac'
import { useEntitlements } from '@/hooks/useEntitlements'
type Step = 'list' | 'config' | 'questions' | 'complete'
type Answers = Record<string, string | string[]>

function QuestionnairePageInner() {
  const [session, setSession] = useState<any>(null)
  const [status, setStatus] = useState('loading')
  useEffect(() => {
    fetch('https://login.prvis.com/api/auth/session', { credentials: 'include' })
      .then(r => r.json())
      .then(d => { setSession(d); setStatus(d?.user ? 'authenticated' : 'unauthenticated') })
      .catch(() => setStatus('unauthenticated'))
  }, [])
  const router = useRouter()
  const [step, setStep] = useState<Step>('list')
  const [questionnaires, setQuestionnaires] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  // Config state
  const params     = useSearchParams()
  const [vendorName, setVendorName]   = useState('')
  const [prefillVendorId, setPrefillVendorId] = useState<string|null>(null)
  const [vendorType, setVendorType]   = useState<VendorType>('saas')
  const [riskLevel, setRiskLevel]     = useState<RiskLevel>('medium')
  const [engagementId, setEngagementId] = useState('')

  // Question state
  const [answers, setAnswers]         = useState<Answers>({})
  const [sections, setSections]       = useState<Record<string, Question[]>>({})
  const [activeSection, setActiveSection] = useState('')
  const [saving, setSaving]           = useState(false)
  const [savedId, setSavedId]         = useState<string | null>(null)
  const [savedRisk, setSavedRisk]     = useState<any>(null)

  // Share state
  const [showShare, setShowShare]     = useState(false)
  const [shareEmail, setShareEmail]   = useState('')
  const [shareLink, setShareLink]     = useState('')
  const [shareSaving, setShareSaving] = useState(false)
  const { can: canFeature } = useEntitlements()

  useEffect(() => {
    if (status === 'unauthenticated') router.push(process.env.NEXT_PUBLIC_LOGIN_URL || 'https://login.prvis.com/login')
  }, [status, router])

  useEffect(() => {
    if (session) {
      fetch('/api/questionnaire').then(r => r.json()).then(d => {
        setQuestionnaires(d.questionnaires || [])
        setLoading(false)
      }).catch(() => setLoading(false))
    }
  }, [session])

  if (status === 'loading') return <LoadingScreen />
  if (!session) return (
    <div style={{ minHeight:'100vh', background:'var(--bg)', display:'flex',
      alignItems:'center', justifyContent:'center' }}>
      <span className="spinner" />
    </div>
  )

  const startQuestionnaire = () => {
    if (!vendorName.trim()) return alert('Please enter the vendor name.')
    const qs = filterQuestions(vendorType, riskLevel)
    setSections(groupBySection(qs))
    setActiveSection(Object.keys(groupBySection(qs))[0])
    setStep('questions')
  }

  const handleAnswer = (id: string, val: string | string[]) => setAnswers(p => ({ ...p, [id]: val }))
  const toggleMulti = (id: string, opt: string) => {
    const cur = (answers[id] as string[]) || []
    handleAnswer(id, cur.includes(opt) ? cur.filter(v => v !== opt) : [...cur, opt])
  }

  const allQs = Object.values(sections).flat()
  const progress = allQs.length > 0 ? Math.round((Object.keys(answers).length / allQs.length) * 100) : 0
  const sectionNames = Object.keys(sections)

  const submit = async () => {
    setSaving(true)
    try {
      const res = await fetch('/api/questionnaire', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ vendorName, vendorType, riskLevel, responses: answers, engagementId, vendorId: prefillVendorId }),
      })
      const data = await res.json()
      setSavedId(data.questionnaireId)
      setSavedRisk(data.riskScore)
      setStep('complete')
    } catch { alert('Failed to submit. Please try again.') }
    finally { setSaving(false) }
  }

  const shareWithVendor = async () => {
    if (!shareEmail || !savedId) return
    setShareSaving(true)
    try {
      const res = await fetch('/api/vendor-token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ questionnaireId: savedId, vendorEmail: shareEmail, validDays: 14 }),
      })
      const data = await res.json()
      setShareLink(data.shareUrl)
    } catch { alert('Failed to generate share link.') }
    finally { setShareSaving(false) }
  }

  // ── LIST VIEW ────────────────────────────────────────────────────────────
  if (step === 'list') return (
    <div className="layout">
      <Nav />
      <div className="main-area">
        <div className="page-content">
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 36, flexWrap: 'wrap', gap: 16 }}>
            <div>
              <div className="page-label">Vendor Assessments</div>
              <h1 className="page-title">Questionnaires</h1>
              <p className="page-sub">Adaptive vendor security assessments — filtered by vendor type and risk level.</p>
            </div>
            <button className="btn btn-primary" onClick={() => setStep('config')}>+ New Assessment</button>
          </div>

          {loading ? <LoadingScreen inline /> : questionnaires.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: '56px 24px' }}>
              <div style={{ fontSize: 36, marginBottom: 16 }}>🔍</div>
              <div style={{ fontSize: 16, fontWeight: 600, color: '#fff', marginBottom: 8 }}>No assessments yet</div>
              <p className="page-sub" style={{ marginBottom: 24 }}>Create your first vendor security assessment.</p>
              <button className="btn btn-primary" onClick={() => setStep('config')}>Start first assessment →</button>
            </div>
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Vendor</th><th>Type</th><th>Risk level</th><th>Risk score</th><th>Status</th><th>Created</th><th></th>
                  </tr>
                </thead>
                <tbody>
                  {questionnaires.map((q: any) => (
                    <tr key={q._id}>
                      <td style={{ fontWeight: 600 }}>{q.vendorName}</td>
                      <td style={{ color: 'var(--muted)', fontSize: 13 }}>{VENDOR_TYPE_LABELS[q.vendorType as VendorType] || q.vendorType}</td>
                      <td><RiskLevelBadge level={q.riskLevel} /></td>
                      <td>{q.riskScore ? <RiskScoreBadge score={q.riskScore} /> : <span style={{ color: 'var(--dim)', fontSize: 12 }}>—</span>}</td>
                      <td><StatusBadge status={q.status} /></td>
                      <td style={{ color: 'var(--muted)', fontSize: 13 }}>{new Date(q.createdAt).toLocaleDateString('en-GB')}</td>
                      <td><Link href={`/questionnaire/${q._id}`} className="btn btn-sm btn-outline">Open →</Link></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )

  // ── CONFIG STEP ──────────────────────────────────────────────────────────
  if (step === 'config') return (
    <div className="layout">
      <Nav />
      <div style={{ minHeight: '100vh', background: 'var(--bg)', paddingTop: 64 }}>
        <div style={{ maxWidth: 580, margin: '0 auto', padding: '48px 2rem' }}>
          <button className="btn btn-outline btn-sm" onClick={() => setStep('list')} style={{ marginBottom: 24 }}>← Back</button>
          <div className="page-label">New Vendor Assessment</div>
          <h1 className="page-title">Configure assessment</h1>
          <p className="page-sub" style={{ marginBottom: 32 }}>The questionnaire adapts to the vendor type and risk level you select.</p>

          <div className="card">
            <div className="form-group">
              <label className="form-label">Vendor / Organisation name *</label>
              <input placeholder="Acme Software Ltd" value={vendorName} onChange={e => setVendorName(e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Engagement reference <span style={{ color: 'var(--muted)', fontWeight: 300 }}>(optional)</span></label>
              <input placeholder="ISO-2026-Q1" value={engagementId} onChange={e => setEngagementId(e.target.value)} />
              <span className="form-hint">Links this assessment to a compliance engagement for access control purposes.</span>
            </div>
            <div className="form-group">
              <label className="form-label">Vendor type</label>
              <select value={vendorType} onChange={e => setVendorType(e.target.value as VendorType)}>
                {Object.entries(VENDOR_TYPE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Risk profile</label>
              <select value={riskLevel} onChange={e => setRiskLevel(e.target.value as RiskLevel)}>
                {Object.entries(RISK_LEVEL_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
              <span className="form-hint">Higher risk = more controls assessed. Extreme includes OT/ICS and critical infrastructure.</span>
            </div>
            <div style={{ background: 'rgba(0,200,150,0.08)', border: '1px solid rgba(0,200,150,0.2)', borderRadius: 8, padding: '10px 14px', fontSize: 13, color: 'var(--accent)', marginBottom: 20 }}>
              {filterQuestions(vendorType, riskLevel).length} questions will be presented for this combination
            </div>
            <button className="btn btn-primary" onClick={startQuestionnaire} style={{ width: '100%', justifyContent: 'center' }}>
              Start assessment →
            </button>
          </div>
        </div>
      </div>
    </div>
  )

  // ── QUESTIONS STEP ───────────────────────────────────────────────────────
  if (step === 'questions') return (
    <div className="layout">
      <Nav />
      <div style={{ minHeight: '100vh', background: 'var(--bg)', paddingTop: 64 }}>
        <div style={{ maxWidth: 1080, margin: '0 auto', padding: '32px 2rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
            <div>
              <h1 className="page-title">{vendorName}</h1>
              <p className="page-sub">{VENDOR_TYPE_LABELS[vendorType]} · {RISK_LEVEL_LABELS[riskLevel]}</p>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--accent)', marginBottom: 6 }}>{progress}%</div>
              <div style={{ width: 180, height: 5, background: 'var(--border)', borderRadius: 3 }}>
                <div style={{ width: `${progress}%`, height: '100%', background: 'var(--accent)', borderRadius: 3, transition: 'width .3s' }} />
              </div>
              <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 4 }}>{Object.keys(answers).length} / {allQs.length} answered</div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '200px 1fr', gap: 20 }}>
            {/* Section nav */}
            <div className="card" style={{ padding: 0, alignSelf: 'start', position: 'sticky', top: 80 }}>
              {sectionNames.map(sec => {
                const secQs = sections[sec]
                const answered = secQs.filter(q => answers[q.id] !== undefined).length
                const done = answered === secQs.length
                return (
                  <button key={sec} onClick={() => setActiveSection(sec)} style={{
                    display: 'block', width: '100%', textAlign: 'left',
                    padding: '10px 14px', fontSize: 12, cursor: 'pointer',
                    background: activeSection === sec ? 'rgba(0,200,150,0.1)' : 'transparent',
                    color: activeSection === sec ? 'var(--accent)' : 'var(--muted)',
                    border: 'none', borderBottom: '1px solid var(--border)',
                    fontWeight: activeSection === sec ? 600 : 400,
                    fontFamily: 'inherit',
                  }}>
                    {sec}
                    <span style={{ float: 'right', fontSize: 10, color: done ? 'var(--accent)' : 'var(--dim)' }}>
                      {answered}/{secQs.length}
                    </span>
                  </button>
                )
              })}
            </div>

            {/* Questions */}
            <div>
              <div style={{ fontFamily: 'var(--mono)', fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: 16 }}>{activeSection}</div>
              {sections[activeSection]?.map(q => (
                <div key={q.id} className="question-block">
                  <div className="question-text">
                    {q.required && <span style={{ color: 'var(--red)', marginRight: 4 }}>*</span>}
                    {q.text}
                  </div>
                  {q.guidance && <div className="question-guidance">💡 {q.guidance}</div>}

                  {q.type === 'yes_no' && (
                    <div className="radio-group">
                      {['Yes', 'No', 'In progress', 'Not applicable'].map(opt => (
                        <label key={opt} className="radio-option">
                          <input type="radio" name={q.id} value={opt} checked={answers[q.id] === opt} onChange={() => handleAnswer(q.id, opt)} />
                          {opt}
                        </label>
                      ))}
                    </div>
                  )}
                  {q.type === 'select' && q.options && (
                    <select value={(answers[q.id] as string) || ''} onChange={e => handleAnswer(q.id, e.target.value)}>
                      <option value="">Select an option…</option>
                      {q.options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                    </select>
                  )}
                  {q.type === 'multi' && q.options && (
                    <div className="checkbox-group">
                      {q.options.map(opt => (
                        <label key={opt} className="checkbox-option">
                          <input type="checkbox" checked={((answers[q.id] as string[]) || []).includes(opt)} onChange={() => toggleMulti(q.id, opt)} />
                          {opt}
                        </label>
                      ))}
                    </div>
                  )}
                  {(q.type === 'text' || q.type === 'number' || q.type === 'date') && (
                    <textarea rows={3} placeholder="Enter your response…" value={(answers[q.id] as string) || ''} onChange={e => handleAnswer(q.id, e.target.value)} />
                  )}
                </div>
              ))}

              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 20, gap: 10 }}>
                <div style={{ display: 'flex', gap: 10 }}>
                  {sectionNames.indexOf(activeSection) > 0 && (
                    <button className="btn btn-outline" onClick={() => setActiveSection(sectionNames[sectionNames.indexOf(activeSection) - 1])}>← Previous</button>
                  )}
                  {sectionNames.indexOf(activeSection) < sectionNames.length - 1 && (
                    <button className="btn btn-primary" onClick={() => setActiveSection(sectionNames[sectionNames.indexOf(activeSection) + 1])}>Next →</button>
                  )}
                </div>
                {sectionNames.indexOf(activeSection) === sectionNames.length - 1 && (
                  <button className="btn btn-primary" onClick={submit} disabled={saving}>
                    {saving ? <><span className="spinner" style={{ width: 14, height: 14 }} /> Saving…</> : '✓ Submit assessment'}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )

  // ── COMPLETE ─────────────────────────────────────────────────────────────
  return (
    <div className="layout">
      <Nav />
      <div style={{ minHeight: '100vh', background: 'var(--bg)', paddingTop: 64 }}>
        <div style={{ maxWidth: 600, margin: '0 auto', padding: '80px 2rem', textAlign: 'center' }}>
          <div style={{ fontSize: 48, marginBottom: 20 }}>✅</div>
          <h1 className="page-title" style={{ marginBottom: 12 }}>Assessment saved</h1>
          <p className="page-sub" style={{ marginBottom: 8 }}>
            Vendor: <strong style={{ color: '#fff' }}>{vendorName}</strong>
          </p>
          {savedRisk && (
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10, background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10, padding: '12px 20px', margin: '16px 0' }}>
              <span style={{ fontSize: 13, color: 'var(--muted)' }}>Risk score</span>
              <RiskScoreBadge score={savedRisk} />
              <span style={{ fontSize: 12, color: 'var(--dim)' }}>({savedRisk.methodology})</span>
            </div>
          )}

          {/* Share with vendor */}
          <PolicyGate allowed={canFeature('vendor_sharing')} feature="Vendor response collection" reason="paid">
            <div className="card" style={{ marginTop: 28, textAlign: 'left' }}>
              <div style={{ fontWeight: 600, color: '#fff', marginBottom: 4 }}>Share with vendor for response collection</div>
              <p style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 16 }}>Generate a secure link — the vendor can fill in responses without needing a Prvis account.</p>
              {shareLink ? (
                <div>
                  <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 6, padding: '10px 14px', fontSize: 12, fontFamily: 'var(--mono)', color: 'var(--accent)', wordBreak: 'break-all', marginBottom: 12 }}>
                    {shareLink}
                  </div>
                  <button className="btn btn-outline btn-sm" onClick={() => navigator.clipboard?.writeText(shareLink)}>Copy link</button>
                </div>
              ) : (
                <div style={{ display: 'flex', gap: 10 }}>
                  <input placeholder="vendor@company.com" value={shareEmail} onChange={e => setShareEmail(e.target.value)} style={{ flex: 1 }} />
                  <button className="btn btn-primary" onClick={shareWithVendor} disabled={shareSaving || !shareEmail}>
                    {shareSaving ? 'Generating…' : 'Generate link'}
                  </button>
                </div>
              )}
            </div>
          </PolicyGate>

          <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginTop: 24 }}>
            <button className="btn btn-outline" onClick={() => { setStep('config'); setAnswers({}); setVendorName(''); setSavedId(null); setShareLink(''); setShareEmail('') }}>New assessment</button>
            <Link href="/documents" className="btn btn-primary">View documents →</Link>
          </div>
        </div>
      </div>
    </div>
  )
}

function RiskLevelBadge({ level }: { level: string }) {
  const map: Record<string, string> = { low: 'badge-low', medium: 'badge-medium', high: 'badge-high', critical: 'badge-critical', extreme: 'badge-critical' }
  return <span className={`badge ${map[level] || 'badge-draft'}`}>{level}</span>
}

function RiskScoreBadge({ score }: { score: any }) {
  if (!score) return null
  const map: Record<string, string> = { Low: 'badge-low', Medium: 'badge-medium', High: 'badge-high', Critical: 'badge-critical' }
  return <span className={`badge ${map[score.rating] || 'badge-draft'}`}>{score.rating} ({score.score})</span>
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = { draft: 'badge-draft', sent: 'badge-pending', submitted: 'badge-live', reviewed: 'badge-live' }
  return <span className={`badge ${map[status] || 'badge-draft'}`}>{status}</span>
}

function LoadingScreen({ inline }: { inline?: boolean }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: inline ? 200 : '100vh' }}>
      <span className="spinner" />
    </div>
  )
}

export default function QuestionnairePage() {
  return (
    <Suspense fallback={<div style={{ minHeight:'100vh', background:'var(--bg)' }} />}>
      <QuestionnairePageInner />
    </Suspense>
  )
}
