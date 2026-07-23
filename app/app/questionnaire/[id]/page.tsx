'use client'
import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Nav from '@/components/Nav'
import Link from 'next/link'

export default function QuestionnaireDetailPage() {
  const { id }       = useParams<{ id: string }>()
  const [q,    setQ]    = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [saving,  setSaving]  = useState(false)
  const [note,    setNote]    = useState('')
  const router = useRouter()

  useEffect(() => {
    fetch(`/api/questionnaire/${id}`, { credentials:'include' })
      .then(r => r.json())
      .then(d => { setQ(d.questionnaire); setLoading(false) })
      .catch(() => router.push('/questionnaire'))
  }, [id])

  const markReviewed = async () => {
    setSaving(true)
    await fetch(`/api/questionnaire/${id}`, {
      method:'PATCH', headers:{'Content-Type':'application/json'}, credentials:'include',
      body: JSON.stringify({ status:'reviewed', reviewNote: note, reviewedAt: new Date().toISOString() })
    })
    setQ((prev: any) => ({ ...prev, status:'reviewed' }))
    setSaving(false)
  }

  const RISK_COLORS: Record<string,string> = {
    Low:'#86EFAC', Medium:'#FDE68A', High:'#FB923C', Critical:'#F87171', Extreme:'#F87171'
  }

  if (loading) return (
    <div style={{ minHeight:'100vh', background:'var(--bg)', display:'flex', alignItems:'center', justifyContent:'center' }}>
      <span className="spinner" />
    </div>
  )
  if (!q) return null

  return (
    <div className="layout">
      <Nav />
      <div className="main-area">
        <div className="topbar">
          <div style={{ display:'flex', alignItems:'center', gap:10 }}>
            <Link href="/questionnaire" className="btn btn-outline btn-sm">← Back</Link>
            <span className="topbar-title">{q.vendorName}</span>
          </div>
          <div className="topbar-right">
            <span className={`badge badge-${q.status==='reviewed'?'live':q.status==='submitted'?'pending':'draft'}`}>
              {q.status}
            </span>
            {q.status === 'submitted' && (
              <button onClick={markReviewed} disabled={saving} className="btn btn-primary btn-sm">
                {saving ? 'Saving…' : '✓ Mark reviewed'}
              </button>
            )}
            <a href={`/api/questionnaire/${id}/export`} className="btn btn-outline btn-sm">
              <i className="ti ti-download" style={{ fontSize:13 }} /> Export
            </a>
          </div>
        </div>

        <div className="page-content">
          <div style={{ display:'grid', gridTemplateColumns:'2fr 1fr', gap:20, marginBottom:24 }}>

            {/* Main info */}
            <div>
              <div style={{ background:'var(--surface)', border:'1px solid var(--border)', borderRadius:10, padding:'18px 20px', marginBottom:12 }}>
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16, fontSize:13 }}>
                  {[
                    { label:'Vendor',      value: q.vendorName },
                    { label:'Type',        value: q.vendorType },
                    { label:'Risk level',  value: q.riskLevel  },
                    { label:'Reference',   value: q.engagementRef || '—' },
                    { label:'Created',     value: new Date(q.createdAt).toLocaleDateString('en-GB') },
                    { label:'Submitted',   value: q.submittedAt ? new Date(q.submittedAt).toLocaleDateString('en-GB') : '—' },
                  ].map(({ label, value }) => (
                    <div key={label}>
                      <div style={{ fontSize:10, color:'var(--muted)', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.06em', marginBottom:3 }}>{label}</div>
                      <div style={{ color:'var(--text)' }}>{value}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Review note */}
              {q.status === 'submitted' && (
                <div style={{ background:'var(--surface)', border:'1px solid var(--border)', borderRadius:10, padding:'16px 20px' }}>
                  <div style={{ fontSize:12, fontWeight:600, color:'var(--muted)', marginBottom:8 }}>Review notes (internal)</div>
                  <textarea value={note} onChange={e => setNote(e.target.value)}
                    placeholder="Add notes for your records — not visible to vendor"
                    style={{ minHeight:80, marginBottom:0 }} />
                </div>
              )}
            </div>

            {/* Risk score */}
            <div style={{ background:'var(--surface)', border:'1px solid var(--border)', borderRadius:10, padding:'18px 20px' }}>
              <div style={{ fontSize:11, fontWeight:600, color:'var(--muted)', textTransform:'uppercase', letterSpacing:'0.06em', marginBottom:12 }}>Risk score</div>
              {q.riskScore ? (
                <>
                  <div style={{ fontSize:48, fontWeight:700, color: RISK_COLORS[q.riskScore.rating] || 'var(--text)', lineHeight:1 }}>
                    {q.riskScore.score}
                  </div>
                  <div style={{ fontSize:14, fontWeight:600, color: RISK_COLORS[q.riskScore.rating], marginTop:6 }}>
                    {q.riskScore.rating}
                  </div>
                  {q.riskScore.breakdown && (
                    <div style={{ marginTop:16 }}>
                      {Object.entries(q.riskScore.breakdown).map(([cat, score]: any) => (
                        <div key={cat} style={{ display:'flex', justifyContent:'space-between', padding:'4px 0',
                          borderBottom:'1px solid var(--border)', fontSize:11 }}>
                          <span style={{ color:'var(--muted)' }}>{cat}</span>
                          <span style={{ color:'var(--text)', fontWeight:600 }}>{score}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <div style={{ color:'var(--muted)', fontSize:13 }}>
                  {q.status === 'submitted' ? 'Calculating…' : 'Awaiting vendor response'}
                </div>
              )}
            </div>
          </div>

          {/* AI Analysis */}
          {q.aiAnalysis && (
            <div style={{ background:'var(--surface)', border:'1px solid rgba(56,189,248,0.2)',
              borderRadius:10, padding:'18px 20px', marginBottom:20 }}>
              <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:12 }}>
                <i className="ti ti-sparkles" style={{ color:'var(--sky)', fontSize:15 }} />
                <span style={{ fontSize:13, fontWeight:600, color:'var(--text)' }}>AI Security Analysis</span>
                {q.analysedAt && <span style={{ fontSize:11, color:'var(--muted)' }}>
                  {new Date(q.analysedAt).toLocaleDateString('en-GB')}
                </span>}
              </div>
              <pre style={{ fontSize:12, color:'var(--text)', lineHeight:1.8, whiteSpace:'pre-wrap',
                fontFamily:'var(--sans)', margin:0 }}>
                {q.aiAnalysis}
              </pre>
            </div>
          )}

          {/* Questions + responses */}
          {q.responses && q.responses.length > 0 ? (
            <div>
              <div style={{ fontSize:12, fontWeight:600, color:'var(--muted)', marginBottom:12 }}>
                Responses ({q.responses.length})
              </div>
              <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
                {q.responses.map((r: any, i: number) => (
                  <div key={i} style={{ background:'var(--surface)', border:'1px solid var(--border)',
                    borderRadius:8, padding:'14px 16px' }}>
                    <div style={{ fontSize:12, fontWeight:600, color:'var(--text)', marginBottom:4 }}>
                      {i+1}. {r.question}
                    </div>
                    {r.guidance && (
                      <div style={{ fontSize:11, color:'var(--sky)', background:'rgba(56,189,248,0.06)',
                        borderLeft:'2px solid var(--sky)', padding:'5px 10px', marginBottom:8,
                        borderRadius:'0 4px 4px 0' }}>
                        {r.guidance}
                      </div>
                    )}
                    <div style={{ fontSize:13, color:'var(--muted)', lineHeight:1.6 }}>
                      {r.answer || <em style={{ color:'var(--dim)' }}>No response</em>}
                    </div>
                    {r.evidence && r.evidence.length > 0 && (
                      <div style={{ marginTop:8 }}>
                        {r.evidence.map((e: string, j: number) => (
                          <span key={j} style={{ fontSize:11, color:'var(--sky)',
                            background:'rgba(56,189,248,0.08)', padding:'2px 8px',
                            borderRadius:4, marginRight:6 }}>
                            <i className="ti ti-paperclip" style={{ marginRight:4, fontSize:10 }} />{e}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div style={{ background:'var(--surface)', border:'1px solid var(--border)',
              borderRadius:10, padding:'32px', textAlign:'center' }}>
              <i className="ti ti-clock" style={{ fontSize:28, color:'var(--muted)', marginBottom:12, display:'block' }} />
              <div style={{ fontSize:13, color:'var(--muted)' }}>
                {q.status === 'draft' ? 'Share the vendor link to collect responses.' : 'Awaiting vendor submission.'}
              </div>
              {q.shareUrl && (
                <div style={{ marginTop:16 }}>
                  <div style={{ fontSize:11, color:'var(--muted)', marginBottom:6 }}>Vendor link</div>
                  <code style={{ fontSize:11, color:'var(--sky)', background:'rgba(56,189,248,0.06)',
                    padding:'6px 12px', borderRadius:6, display:'inline-block' }}>
                    {q.shareUrl}
                  </code>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
