'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Nav from '@/components/Nav'
import Link from 'next/link'

export default function Dashboard() {
  const [session, setSession] = useState<any>(null)
  const [status,  setStatus]  = useState('loading')
  const [questionnaires, setQuestionnaires] = useState<any[]>([])
  const [docs,  setDocs]  = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    fetch('https://login.prvis.com/api/auth/session', { credentials:'include' })
      .then(r => r.json())
      .then(d => { setSession(d); setStatus(d?.user ? 'authenticated' : 'unauthenticated') })
      .catch(() => setStatus('unauthenticated'))
  }, [])

  useEffect(() => {
    if (status === 'unauthenticated') router.push('https://login.prvis.com/login')
  }, [status, router])

  useEffect(() => {
    if (!session) return
    Promise.all([
      fetch('/api/questionnaire').then(r => r.json()),
      fetch('/api/documents').then(r => r.json()),
    ]).then(([q, d]) => {
      setQuestionnaires(q.questionnaires || [])
      setDocs(d.documents || [])
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [session])

  if (status === 'loading' || loading) return (
    <div style={{ minHeight:'100vh', background:'var(--bg)', display:'flex', alignItems:'center', justifyContent:'center' }}>
      <span className="spinner" />
    </div>
  )
  if (!session) return (
    <div style={{ minHeight:'100vh', background:'var(--bg)', display:'flex',
      alignItems:'center', justifyContent:'center' }}>
      <span className="spinner" />
    </div>
  )

  const user = session.user as any
  const isNew = questionnaires.length === 0 && docs.length === 0

  const stats = [
    { label:'Assessments', value: questionnaires.length, sub: isNew ? 'Start your first' : `${questionnaires.filter((q:any)=>q.status==='submitted').length} submitted`, cls:'sub-sky' },
    { label:'Completed',   value: questionnaires.filter((q:any)=>q.status==='reviewed').length, sub:'reviewed', cls:'sub-sage' },
    { label:'Open risks',  value: questionnaires.filter((q:any)=>q.riskScore?.rating==='High'||q.riskScore?.rating==='Critical').length, sub:'high or critical', cls:'sub-amber' },
    { label:'Documents',   value: docs.length, sub:'saved', cls:'sub-muted' },
  ]

  return (
    <div className="layout">
      <Nav />
      <div className="main-area">
        <div className="topbar">
          <span className="topbar-title">Dashboard</span>
          <div className="topbar-right">
            {user.staffRole && <span style={{ fontSize:10, color:'#38BDF8', background:'rgba(56,189,248,0.1)', padding:'3px 8px', borderRadius:4, fontWeight:600, textTransform:'uppercase', letterSpacing:'0.06em' }}>{user.staffRole}</span>}
            <span className="ctx-badge">{user.email?.split('@')[1] || 'Personal'}</span>
            <Link href="/questionnaire" className="btn btn-primary">
              <i className="ti ti-plus" style={{ fontSize:14 }} />
              New assessment
            </Link>
          </div>
        </div>

        <div className="page-content">
          {/* Welcome */}
          <div style={{ marginBottom:24 }}>
            {isNew ? (
              <>
                <div className="page-label">GRC Portal</div>
                <h1 className="page-title">Your compliance journey starts here.</h1>
                <p className="page-sub" style={{ maxWidth:520 }}>Start with a vendor security assessment, or browse templates for ISO 27001, NIS2, and more.</p>
              </>
            ) : (
              <>
                <h1 className="page-title">Welcome back, {user.name?.split(' ')[0] || 'there'}</h1>
                <p className="page-sub">{questionnaires.length} assessment{questionnaires.length!==1?'s':''} · {docs.length} document{docs.length!==1?'s':''}</p>
              </>
            )}
          </div>

          {/* Stats */}
          <div className="stats-grid">
            {stats.map((s,i) => (
              <div key={i} className="stat-card">
                <div className="stat-label">{s.label}</div>
                <div className="stat-value">{s.value}</div>
                <div className={`stat-sub ${s.cls}`}>{s.sub}</div>
              </div>
            ))}
          </div>

          {/* Quick actions */}
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(220px,1fr))', gap:1, background:'var(--border)', border:'1px solid var(--border)', borderRadius:10, overflow:'hidden', marginBottom:24 }}>
            {[
              { href:'/questionnaire', icon:'ti-search',          title:'New Vendor Assessment', sub:'Adaptive questionnaire by vendor type and risk profile', accent:true },
              { href:'/templates',     icon:'ti-file-description', title:'Templates',             sub:'ISO 27001, NIS2, AI governance, risk registers' },
              { href:'/documents',     icon:'ti-files',            title:'Documents',             sub:`${docs.length} saved document${docs.length!==1?'s':''}` },
              { href:'/settings/risk-methodology', icon:'ti-chart-bar', title:'Risk Methodology', sub:'Configure how risk scores are calculated' },
            ].map(({ href, icon, title, sub, accent }) => (
              <Link key={href} href={href} style={{ textDecoration:'none' }}>
                <div style={{ background:'var(--surface)', padding:'22px 20px', cursor:'pointer',
                  borderLeft:`2px solid ${accent?'#38BDF8':'transparent'}`, transition:'background 0.12s' }}
                  onMouseEnter={e=>(e.currentTarget as HTMLElement).style.background='#131416'}
                  onMouseLeave={e=>(e.currentTarget as HTMLElement).style.background='var(--surface)'}>
                  <i className={`ti ${icon}`} style={{ fontSize:22, color:accent?'#38BDF8':'var(--muted)', marginBottom:10, display:'block' }} />
                  <div style={{ fontSize:13, fontWeight:600, color:'var(--text)', marginBottom:5 }}>{title}</div>
                  <div style={{ fontSize:11, color:'var(--muted)', lineHeight:1.55 }}>{sub}</div>
                </div>
              </Link>
            ))}
          </div>

          {/* Recent assessments */}
          {questionnaires.length > 0 && (
            <div style={{ marginBottom:24 }}>
              <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:12 }}>
                <div style={{ fontSize:12, fontWeight:600, color:'var(--text)' }}>Recent assessments</div>
                <Link href="/questionnaire" style={{ fontSize:11, color:'#38BDF8' }}>View all →</Link>
              </div>
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr><th>Vendor</th><th>Type</th><th>Risk</th><th>Score</th><th>Status</th><th>Date</th><th></th></tr>
                  </thead>
                  <tbody>
                    {questionnaires.slice(0,5).map((q:any) => (
                      <tr key={q._id}>
                        <td style={{ fontWeight:600 }}>{q.vendorName}</td>
                        <td style={{ color:'var(--muted)', fontSize:12 }}>{q.vendorType}</td>
                        <td><RiskBadge level={q.riskLevel} /></td>
                        <td>{q.riskScore ? <ScoreBadge score={q.riskScore} /> : <span style={{ color:'var(--dim)' }}>—</span>}</td>
                        <td><StatusBadge status={q.status} /></td>
                        <td style={{ color:'var(--muted)', fontSize:11 }}>{new Date(q.createdAt).toLocaleDateString('en-GB')}</td>
                        <td><Link href={`/questionnaire/${q._id}`} className="btn btn-sm btn-outline">Open →</Link></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function RiskBadge({ level }: { level: string }) {
  const map: Record<string,string> = { low:'badge-low', medium:'badge-medium', high:'badge-high', critical:'badge-critical', extreme:'badge-critical' }
  return <span className={`badge ${map[level]||'badge-draft'}`}>{level}</span>
}
function ScoreBadge({ score }: { score: any }) {
  const map: Record<string,string> = { Low:'badge-low', Medium:'badge-medium', High:'badge-high', Critical:'badge-critical' }
  return <span className={`badge ${map[score.rating]||'badge-draft'}`}>{score.rating} ({score.score})</span>
}
function StatusBadge({ status }: { status: string }) {
  const map: Record<string,string> = { draft:'badge-draft', sent:'badge-pending', submitted:'badge-live', reviewed:'badge-lavender' }
  return <span className={`badge ${map[status]||'badge-draft'}`}>{status}</span>
}
