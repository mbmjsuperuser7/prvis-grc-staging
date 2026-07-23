'use client'
import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Nav from '@/components/Nav'
import Link from 'next/link'

const ARTEFACTS = [
  { id:'risk_assessment',            icon:'ti-chart-bar',         color:'#F87171', label:'Risk Assessment',
    desc:'Context-aware risk register with likelihood/impact ratings specific to your organisation.' },
  { id:'threat_model',               icon:'ti-shield-search',     color:'#FB923C', label:'Threat Model',
    desc:'STRIDE threat model generated from your actual technology stack and data types.' },
  { id:'policy_information_security',icon:'ti-lock',              color:'#38BDF8', label:'Information Security Policy',
    desc:'IS policy that reflects your actual systems and controls — not a template.' },
  { id:'policy_acceptable_use',      icon:'ti-device-laptop',     color:'#38BDF8', label:'Acceptable Use Policy',
    desc:'AUP covering your actual devices, cloud services, and remote working setup.' },
  { id:'policy_incident_response',   icon:'ti-alert-triangle',    color:'#FDE68A', label:'Incident Response Plan',
    desc:'IRP with notification timelines specific to your regulatory obligations.' },
  { id:'policy_access_control',      icon:'ti-key',               color:'#86EFAC', label:'Access Control Policy',
    desc:'Access control policy built around your IdP, MFA configuration, and cloud setup.' },
  { id:'policy_change_management',   icon:'ti-git-merge',         color:'#86EFAC', label:'Change Management Policy',
    desc:'Change policy that references your actual GitHub workflow and deployment pipeline.' },
  { id:'policy_vendor_management',   icon:'ti-users',             color:'#C4B5FD', label:'Vendor Management Policy',
    desc:'Vendor policy covering your critical suppliers and data sharing arrangements.' },
  { id:'tabletop_scenario',          icon:'ti-device-gamepad-2',  color:'#FDE68A', label:'Tabletop Exercise',
    desc:'Realistic incident scenario based on your actual infrastructure and obligations.' },
  { id:'isms_review_agenda',         icon:'ti-calendar',          color:'#38BDF8', label:'ISMS Review Agenda',
    desc:'Management review agenda per ISO 27001 clause 9.3 with current control status.' },
  { id:'bcp_dr_plan',                icon:'ti-refresh-alert',     color:'#FB923C', label:'BCP / DR Plan',
    desc:'Business continuity and DR plan with recovery procedures for your cloud setup.' },
]

export default function GeneratePage() {
  const { frameworkId } = useParams<{ frameworkId: string }>()
  const [orgId,     setOrgId]     = useState('')
  const [selected,  setSelected]  = useState<string|null>(null)
  const [loading,   setLoading]   = useState(true)
  const [generating,setGenerating]= useState(false)
  const [result,    setResult]    = useState<string|null>(null)
  const [error,     setError]     = useState('')
  const [saved,     setSaved]     = useState(false)
  const router = useRouter()

  useEffect(() => {
    fetch('https://login.prvis.com/api/auth/session', { credentials:'include' })
      .then(r => r.json())
      .then(d => {
        if (!d?.user) { router.push('https://login.prvis.com/login'); return }
        setOrgId(d.user.orgId || d.user.activeOrgId || d.user.orgs?.[0]?.orgId || d.user.sub)
        setLoading(false)
      })
  }, [])

  const generate = async () => {
    if (!selected) return
    setGenerating(true); setError(''); setResult(null); setSaved(false)
    try {
      const res  = await fetch('/api/compliance/generate', {
        method:'POST', headers:{'Content-Type':'application/json'},
        body: JSON.stringify({ orgId, frameworkId, generationType: selected })
      })
      const data = await res.json()
      if (!res.ok) { setError(data.error || 'Generation failed'); return }
      setResult(data.content)
    } catch { setError('Something went wrong') }
    setGenerating(false)
  }

  const saveAsEvidence = async () => {
    if (!result || !selected) return
    const artefact = ARTEFACTS.find(a => a.id === selected)
    // Determine which controls this artefact satisfies
    const controlMappings: Record<string,{frameworkId:string;controlId:string}[]> = {
      risk_assessment:            [{frameworkId,controlId:'cc3.2'}],
      policy_information_security:[{frameworkId,controlId:'cc5.3'}],
      policy_incident_response:   [{frameworkId,controlId:'cc7.3'},{frameworkId,controlId:'cc7.4'}],
      policy_access_control:      [{frameworkId,controlId:'cc6.1'},{frameworkId,controlId:'cc6.3'}],
      policy_change_management:   [{frameworkId,controlId:'cc8.1'}],
      policy_vendor_management:   [{frameworkId,controlId:'cc9.2'}],
    }
    const controlIds = controlMappings[selected] || []
    if (controlIds.length === 0) { setError('Manual control mapping needed for this artefact type'); return }

    await fetch('/api/compliance/evidence', {
      method:'POST', headers:{'Content-Type':'application/json'},
      body: JSON.stringify({
        orgId, controlIds,
        type:        'ai_generated',
        title:       `${artefact?.label} — AI generated`,
        description: `Generated by Prvis AI from organisation context`,
        content:     result,
      })
    })
    setSaved(true)
  }

  if (loading) return <div style={{ minHeight:'100vh', background:'var(--bg)', display:'flex', alignItems:'center', justifyContent:'center' }}><span className="spinner" /></div>

  return (
    <div className="layout">
      <Nav />
      <div className="main-area">
        <div className="topbar">
          <div style={{ display:'flex', alignItems:'center', gap:10 }}>
            <Link href={`/compliance/${frameworkId}`} className="btn btn-outline btn-sm">← Framework</Link>
            <span className="topbar-title">Generate compliance artefacts</span>
          </div>
        </div>
        <div className="page-content">

          <div style={{ display:'grid', gridTemplateColumns: result ? '1fr 1fr' : '1fr', gap:20 }}>
            {/* Left — artefact picker */}
            <div>
              <p style={{ fontSize:13, color:'var(--muted)', marginBottom:16, lineHeight:1.65 }}>
                Select an artefact. Prvis generates it from your organisation context — specific to your technology, data types, and regulatory obligations. Review and approve before it becomes audit evidence.
              </p>

              {error && <div className="alert alert-error" style={{ marginBottom:14 }}>{error}</div>}

              <div style={{ display:'flex', flexDirection:'column', gap:6, marginBottom:16 }}>
                {ARTEFACTS.map(a => (
                  <div key={a.id} onClick={() => { setSelected(a.id); setResult(null) }}
                    style={{ padding:'12px 14px', borderRadius:8, cursor:'pointer',
                      background: selected===a.id ? 'rgba(56,189,248,0.08)' : 'var(--surface)',
                      border:`1px solid ${selected===a.id ? '#38BDF8' : 'var(--border)'}`,
                      display:'flex', alignItems:'center', gap:12 }}>
                    <i className={`ti ${a.icon}`} style={{ fontSize:18, color:a.color, flexShrink:0 }} />
                    <div>
                      <div style={{ fontSize:13, fontWeight:600, color:'var(--text)', marginBottom:2 }}>{a.label}</div>
                      <div style={{ fontSize:11, color:'var(--muted)' }}>{a.desc}</div>
                    </div>
                  </div>
                ))}
              </div>

              <button onClick={generate} disabled={!selected || generating} className="btn btn-primary" style={{ width:'100%', justifyContent:'center' }}>
                {generating
                  ? <><span className="spinner" style={{ width:14, height:14 }} /> Generating…</>
                  : <><i className="ti ti-sparkles" style={{ fontSize:14 }} /> Generate {selected ? ARTEFACTS.find(a=>a.id===selected)?.label : 'artefact'}</>}
              </button>
            </div>

            {/* Right — generated content */}
            {result && (
              <div>
                <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:12 }}>
                  <div style={{ fontSize:13, fontWeight:600, color:'var(--text)' }}>Generated artefact</div>
                  <div style={{ display:'flex', gap:8 }}>
                    {saved
                      ? <span style={{ fontSize:12, color:'#86EFAC' }}>✓ Saved as evidence</span>
                      : <button onClick={saveAsEvidence} className="btn btn-primary btn-sm">
                          Save as evidence
                        </button>
                    }
                    <button onClick={() => navigator.clipboard.writeText(result)} className="btn btn-outline btn-sm">
                      Copy
                    </button>
                  </div>
                </div>
                <div className="alert alert-info" style={{ marginBottom:12, fontSize:12 }}>
                  <i className="ti ti-info-circle" style={{ marginRight:6 }} />
                  Review this document before saving as evidence. Approve any changes needed to reflect your exact situation.
                </div>
                <div style={{ background:'var(--surface)', border:'1px solid var(--border)', borderRadius:8,
                  padding:16, maxHeight:600, overflow:'auto' }}>
                  <pre style={{ fontSize:12, color:'var(--text)', lineHeight:1.7, margin:0,
                    whiteSpace:'pre-wrap', fontFamily:'var(--sans)' }}>
                    {result}
                  </pre>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
