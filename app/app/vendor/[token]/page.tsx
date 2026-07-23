'use client'
import { useParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import {
  filterQuestions, groupBySection,
  VENDOR_TYPE_LABELS, RISK_LEVEL_LABELS,
  VendorType, RiskLevel, Question
} from '@/lib/questionnaire-data'

type Answers = Record<string, string | string[]>

export default function VendorFillPage() {
  const { token } = useParams<{ token: string }>()
  const [meta, setMeta]     = useState<any>(null)
  const [error, setError]   = useState('')
  const [loading, setLoading] = useState(true)
  const [step, setStep]     = useState<'intro' | 'questions' | 'done'>('intro')
  const [vendorName, setVendorName] = useState('')
  const [vendorContact, setVendorContact] = useState('')
  const [answers, setAnswers] = useState<Answers>({})
  const [sections, setSections] = useState<Record<string, Question[]>>({})
  const [activeSection, setActiveSection] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    fetch(`/api/vendor-token/${token}`).then(r => r.json()).then(d => {
      if (d.error) setError(d.error)
      else setMeta(d)
      setLoading(false)
    }).catch(() => { setError('Invalid or expired link.'); setLoading(false) })
  }, [token])

  if (loading) return <FullScreen><span className="spinner" /></FullScreen>
  if (error) return (
    <FullScreen>
      <div style={{ textAlign: 'center', maxWidth: 400 }}>
        <div style={{ fontSize: 40, marginBottom: 16 }}>🔒</div>
        <h2 style={{ color: '#fff', marginBottom: 8 }}>Access denied</h2>
        <p style={{ color: '#7a93b4' }}>{error}</p>
      </div>
    </FullScreen>
  )

  const start = () => {
    if (!vendorName.trim()) return alert('Please enter your organisation name.')
    const qs = filterQuestions(meta.vendorType as VendorType, meta.riskLevel as RiskLevel)
    const grouped = groupBySection(qs)
    setSections(grouped)
    setActiveSection(Object.keys(grouped)[0])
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
    setSubmitting(true)
    try {
      const res = await fetch(`/api/vendor-token/${token}/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ vendorName, vendorContact, answers }),
      })
      if (!res.ok) throw new Error('Submission failed')
      setStep('done')
    } catch { alert('Failed to submit. Please try again.') }
    finally { setSubmitting(false) }
  }

  if (step === 'intro') return (
    <FullScreen>
      <div style={{ maxWidth: 520, width: '100%', padding: '0 1.5rem' }}>
        <div style={{ fontFamily: 'monospace', fontSize: 16, letterSpacing: '0.22em', textTransform: 'uppercase', color: '#e2eaf6', marginBottom: 28 }}>
          PRV<span style={{ color: '#00c896' }}>IS</span>
        </div>
        <h1 style={{ fontSize: 'clamp(24px,4vw,36px)', fontWeight: 700, color: '#fff', marginBottom: 12, letterSpacing: '-0.02em' }}>
          Security questionnaire
        </h1>
        <p style={{ fontSize: 15, color: '#7a93b4', marginBottom: 8, fontWeight: 300 }}>
          {meta.requestingOrg} has requested you complete a vendor security assessment.
        </p>
        <p style={{ fontSize: 14, color: '#3d5a7a', marginBottom: 32 }}>
          Vendor type: {VENDOR_TYPE_LABELS[meta.vendorType as VendorType]} · Risk level: {RISK_LEVEL_LABELS[meta.riskLevel as RiskLevel]}
        </p>
        <div style={{ background: '#0f1e33', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 12, padding: '28px' }}>
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: '#e2eaf6', marginBottom: 8 }}>Your organisation name *</label>
            <input value={vendorName} onChange={e => setVendorName(e.target.value)} placeholder="Acme Corp" />
          </div>
          <div style={{ marginBottom: 24 }}>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: '#e2eaf6', marginBottom: 8 }}>Your name and role</label>
            <input value={vendorContact} onChange={e => setVendorContact(e.target.value)} placeholder="Jane Smith, CISO" />
          </div>
          <button onClick={start} style={{
            width: '100%', padding: 14, fontSize: 14, fontWeight: 600,
            background: '#00c896', color: '#060d18', border: 'none',
            borderRadius: 10, cursor: 'pointer', fontFamily: 'inherit'
          }}>
            Begin assessment →
          </button>
          <p style={{ fontSize: 11, color: '#3d5a7a', marginTop: 16, textAlign: 'center', lineHeight: 1.6 }}>
            Your responses are recorded and presented to {meta.requestingOrg} with a full audit trail.
            This link expires {new Date(meta.validUntil).toLocaleDateString('en-GB')}.
          </p>
        </div>
      </div>
    </FullScreen>
  )

  if (step === 'done') return (
    <FullScreen>
      <div style={{ textAlign: 'center', maxWidth: 480, padding: '0 1.5rem' }}>
        <div style={{ fontSize: 48, marginBottom: 20 }}>✅</div>
        <h1 style={{ fontSize: 28, fontWeight: 700, color: '#fff', marginBottom: 12 }}>Assessment submitted</h1>
        <p style={{ color: '#7a93b4', lineHeight: 1.7, fontWeight: 300 }}>
          Your responses have been recorded and sent to {meta.requestingOrg}. No further action is required unless they contact you for clarification.
        </p>
      </div>
    </FullScreen>
  )

  return (
    <div style={{ minHeight: '100vh', background: '#060d18', fontFamily: "'Sora', sans-serif" }}>
      {/* Minimal header */}
      <div style={{ height: 60, background: 'rgba(6,13,24,0.9)', backdropFilter: 'blur(12px)', borderBottom: '1px solid rgba(255,255,255,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 2rem' }}>
        <div style={{ fontFamily: 'monospace', fontSize: 14, letterSpacing: '0.2em', textTransform: 'uppercase', color: '#e2eaf6' }}>
          PRV<span style={{ color: '#00c896' }}>IS</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 140, height: 4, background: 'rgba(255,255,255,0.08)', borderRadius: 2 }}>
            <div style={{ width: `${progress}%`, height: '100%', background: '#00c896', borderRadius: 2, transition: 'width .3s' }} />
          </div>
          <span style={{ fontSize: 12, color: '#7a93b4' }}>{progress}%</span>
        </div>
      </div>

      <div style={{ maxWidth: 860, margin: '0 auto', padding: '32px 2rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '180px 1fr', gap: 20 }}>
          {/* Section nav */}
          <div style={{ background: '#0f1e33', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 10, overflow: 'hidden', alignSelf: 'start', position: 'sticky', top: 72 }}>
            {sectionNames.map(sec => {
              const answered = sections[sec].filter(q => answers[q.id] !== undefined).length
              return (
                <button key={sec} onClick={() => setActiveSection(sec)} style={{
                  display: 'block', width: '100%', textAlign: 'left',
                  padding: '10px 14px', fontSize: 11, cursor: 'pointer',
                  background: activeSection === sec ? 'rgba(0,200,150,0.1)' : 'transparent',
                  color: activeSection === sec ? '#00c896' : '#7a93b4',
                  border: 'none', borderBottom: '1px solid rgba(255,255,255,0.06)',
                  fontWeight: activeSection === sec ? 600 : 400, fontFamily: 'inherit',
                }}>
                  {sec}
                  <span style={{ float: 'right', fontSize: 10, color: answered === sections[sec].length ? '#00c896' : '#3d5a7a' }}>
                    {answered}/{sections[sec].length}
                  </span>
                </button>
              )
            })}
          </div>

          {/* Questions */}
          <div>
            {sections[activeSection]?.map(q => (
              <div key={q.id} style={{ background: '#0f1e33', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 8, padding: '18px', marginBottom: 10 }}>
                <div style={{ fontSize: 14, fontWeight: 500, color: '#e2eaf6', marginBottom: 10, lineHeight: 1.6 }}>
                  {q.required && <span style={{ color: '#ef4444', marginRight: 4 }}>*</span>}{q.text}
                </div>
                {q.guidance && <div style={{ fontSize: 12, color: '#7a93b4', background: 'rgba(0,200,150,0.06)', borderRadius: 6, padding: '8px 12px', marginBottom: 10 }}>💡 {q.guidance}</div>}
                {q.type === 'yes_no' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {['Yes', 'No', 'In progress', 'Not applicable'].map(opt => (
                      <label key={opt} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, color: '#e2eaf6', cursor: 'pointer', padding: '8px 12px', borderRadius: 6, border: `1px solid ${answers[q.id] === opt ? '#00c896' : 'rgba(255,255,255,0.08)'}`, background: answers[q.id] === opt ? 'rgba(0,200,150,0.08)' : '#0a1525' }}>
                        <input type="radio" name={q.id} value={opt} checked={answers[q.id] === opt} onChange={() => handleAnswer(q.id, opt)} style={{ accentColor: '#00c896' }} />
                        {opt}
                      </label>
                    ))}
                  </div>
                )}
                {q.type === 'select' && q.options && (
                  <select value={(answers[q.id] as string) || ''} onChange={e => handleAnswer(q.id, e.target.value)} style={{ background: '#0a1525', border: '1px solid rgba(255,255,255,0.14)', color: '#e2eaf6', padding: '10px 14px', borderRadius: 6, width: '100%', fontFamily: 'inherit', fontSize: 14 }}>
                    <option value="">Select…</option>
                    {q.options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                  </select>
                )}
                {q.type === 'multi' && q.options && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {q.options.map(opt => (
                      <label key={opt} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, color: '#e2eaf6', cursor: 'pointer', padding: '8px 12px', borderRadius: 6, border: `1px solid ${((answers[q.id] as string[]) || []).includes(opt) ? '#00c896' : 'rgba(255,255,255,0.08)'}`, background: ((answers[q.id] as string[]) || []).includes(opt) ? 'rgba(0,200,150,0.08)' : '#0a1525' }}>
                        <input type="checkbox" checked={((answers[q.id] as string[]) || []).includes(opt)} onChange={() => toggleMulti(q.id, opt)} style={{ accentColor: '#00c896' }} />
                        {opt}
                      </label>
                    ))}
                  </div>
                )}
                {(q.type === 'text' || q.type === 'number' || q.type === 'date') && (
                  <textarea rows={3} placeholder="Your response…" value={(answers[q.id] as string) || ''} onChange={e => handleAnswer(q.id, e.target.value)} style={{ background: '#0a1525', border: '1px solid rgba(255,255,255,0.14)', color: '#e2eaf6', padding: '10px 14px', borderRadius: 6, width: '100%', fontFamily: 'inherit', fontSize: 13, resize: 'vertical' }} />
                )}
              </div>
            ))}

            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 20, gap: 10 }}>
              <div style={{ display: 'flex', gap: 10 }}>
                {sectionNames.indexOf(activeSection) > 0 && (
                  <button onClick={() => setActiveSection(sectionNames[sectionNames.indexOf(activeSection) - 1])} style={{ padding: '10px 20px', background: 'transparent', border: '1px solid rgba(255,255,255,0.14)', color: '#e2eaf6', borderRadius: 8, cursor: 'pointer', fontFamily: 'inherit', fontSize: 13 }}>
                    ← Previous
                  </button>
                )}
                {sectionNames.indexOf(activeSection) < sectionNames.length - 1 && (
                  <button onClick={() => setActiveSection(sectionNames[sectionNames.indexOf(activeSection) + 1])} style={{ padding: '10px 20px', background: '#00c896', border: 'none', color: '#060d18', borderRadius: 8, cursor: 'pointer', fontFamily: 'inherit', fontSize: 13, fontWeight: 600 }}>
                    Next →
                  </button>
                )}
              </div>
              {sectionNames.indexOf(activeSection) === sectionNames.length - 1 && (
                <button onClick={submit} disabled={submitting} style={{ padding: '10px 24px', background: submitting ? '#1a4a38' : '#00c896', border: 'none', color: '#060d18', borderRadius: 8, cursor: submitting ? 'not-allowed' : 'pointer', fontFamily: 'inherit', fontSize: 13, fontWeight: 600 }}>
                  {submitting ? 'Submitting…' : '✓ Submit assessment'}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function FullScreen({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ minHeight: '100vh', background: '#060d18', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: "'Sora', sans-serif" }}>
      {children}
    </div>
  )
}
