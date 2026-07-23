'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Nav from '@/components/Nav'
import Link from 'next/link'

const TIER_COLORS: Record<string, string> = {
  auto:       '#86EFAC',
  ai_gen:     '#38BDF8',
  structured: '#FDE68A',
  manual:     '#C4B5FD',
}

const STATUS_COLORS: Record<string, string> = {
  passing:        '#86EFAC',
  failing:        '#F87171',
  in_progress:    '#FDE68A',
  not_started:    'rgba(255,255,255,0.3)',
  not_applicable: 'rgba(255,255,255,0.2)',
  needs_review:   '#FB923C',
}

export default function ComplianceDashboard() {
  const [session,    setSession]    = useState<any>(null)
  const [frameworks, setFrameworks] = useState<any[]>([])
  const [activeOrg,  setActiveOrg]  = useState<string>('')
  const [loading,    setLoading]    = useState(true)
  const router = useRouter()

  useEffect(() => {
    fetch('https://login.prvis.com/api/auth/session', { credentials:'include' })
      .then(r => r.json())
      .then(d => {
        if (!d?.user) { router.push('https://login.prvis.com/login'); return }
        setSession(d)
        const orgId = d.user.orgs?.[0]?.orgId || ''
        setActiveOrg(orgId)
        setLoading(false)
        fetch('/api/compliance/frameworks').then(r=>r.json()).then(d=>setFrameworks(d.frameworks||[]))
      })
  }, [])

  if (loading) return <div style={{ minHeight:'100vh', background:'var(--bg)', display:'flex', alignItems:'center', justifyContent:'center' }}><span className="spinner" /></div>

  return (
    <div className="layout">
      <Nav />
      <div className="main-area">
        <div className="topbar">
          <span className="topbar-title">Compliance</span>
          <div className="topbar-right">
            <Link href="/compliance/context" className="btn btn-outline btn-sm">
              <i className="ti ti-settings" style={{ fontSize:13 }} /> Organisation context
            </Link>
          </div>
        </div>

        <div className="page-content">
          {/* Intro */}
          <div style={{ background:'var(--surface)', border:'1px solid rgba(56,189,248,0.2)',
            borderRadius:10, padding:'16px 20px', marginBottom:24 }}>
            <div style={{ fontSize:13, fontWeight:600, color:'var(--text)', marginBottom:4 }}>
              Context-aware compliance — powered by Prvis AI
            </div>
            <p style={{ fontSize:12, color:'var(--muted)', lineHeight:1.65, marginBottom:0 }}>
              Select a framework to begin. Prvis uses your organisation context to generate specific risk assessments, policies, and remediation steps — not generic templates. Connect your systems to automate evidence collection.
            </p>
          </div>

          {/* Automation tier legend */}
          <div style={{ display:'flex', gap:16, marginBottom:20, flexWrap:'wrap' }}>
            {[
              { tier:'auto',       label:'Auto-collected from connectors' },
              { tier:'ai_gen',     label:'AI-generated, human approves'   },
              { tier:'structured', label:'Human-led, Prvis structures'    },
              { tier:'manual',     label:'Manual evidence required'       },
            ].map(({ tier, label }) => (
              <div key={tier} style={{ display:'flex', alignItems:'center', gap:6 }}>
                <div style={{ width:10, height:10, borderRadius:'50%', background:TIER_COLORS[tier] }} />
                <span style={{ fontSize:11, color:'var(--muted)' }}>{label}</span>
              </div>
            ))}
          </div>

          {/* Framework cards */}
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(280px,1fr))', gap:10 }}>
            {frameworks.map((f: any) => (
              <div key={f.id} style={{ background:'var(--surface)', border:'1px solid var(--border)',
                borderRadius:10, padding:'18px 20px', position:'relative', overflow:'hidden',
                opacity: f.available ? 1 : 0.5 }}>
                {f.available && (
                  <div style={{ position:'absolute', top:0, left:0, right:0, height:2,
                    background:'linear-gradient(90deg,#38BDF8,#86EFAC)' }} />
                )}
                <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', marginBottom:8 }}>
                  <div>
                    <div style={{ fontSize:14, fontWeight:600, color:'var(--text)', marginBottom:2 }}>{f.name}</div>
                    <div style={{ fontSize:10, color:'var(--muted)', letterSpacing:'0.06em', textTransform:'uppercase' }}>{f.category}</div>
                  </div>
                  {f.available
                    ? <span className="badge badge-live">Active</span>
                    : <span className="badge badge-pending">Coming soon</span>}
                </div>
                <div style={{ fontSize:12, color:'var(--muted)', marginBottom:14 }}>
                  {f.controls} controls
                </div>
                {f.available ? (
                  <Link href={`/compliance/${f.id}`} className="btn btn-primary btn-sm">
                    Open framework →
                  </Link>
                ) : (
                  <span style={{ fontSize:11, color:'var(--dim)' }}>In development</span>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
