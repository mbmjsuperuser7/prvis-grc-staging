'use client'
import { useState, useEffect, useCallback } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Nav from '@/components/Nav'
import Link from 'next/link'

const STATUS_META: Record<string, { label:string; color:string; bg:string }> = {
  passing:        { label:'Passing',         color:'#86EFAC', bg:'rgba(134,239,172,0.1)' },
  failing:        { label:'Failing',          color:'#F87171', bg:'rgba(248,113,113,0.1)' },
  in_progress:    { label:'In progress',      color:'#FDE68A', bg:'rgba(253,230,138,0.1)' },
  not_started:    { label:'Not started',      color:'rgba(255,255,255,0.4)', bg:'transparent' },
  not_applicable: { label:'N/A',             color:'rgba(255,255,255,0.25)', bg:'transparent' },
  needs_review:   { label:'Needs review',     color:'#FB923C', bg:'rgba(251,146,60,0.1)' },
}

const TIER_META: Record<string, { label:string; color:string }> = {
  auto:       { label:'Auto', color:'#86EFAC' },
  ai_gen:     { label:'AI',   color:'#38BDF8' },
  structured: { label:'Led',  color:'#FDE68A' },
  manual:     { label:'Manual',color:'#C4B5FD' },
}

export default function FrameworkDetailPage() {
  const { frameworkId } = useParams<{ frameworkId: string }>()
  const [session,     setSession]     = useState<any>(null)
  const [controls,    setControls]    = useState<any[]>([])
  const [framework,   setFramework]   = useState<any>(null)
  const [stats,       setStats]       = useState<any>(null)
  const [families,    setFamilies]    = useState<string[]>([])
  const [activeFamily,setActiveFamily]= useState<string>('all')
  const [selected,    setSelected]    = useState<any>(null)
  const [loading,     setLoading]     = useState(true)
  const [orgId,       setOrgId]       = useState('')
  const router = useRouter()

  const loadControls = useCallback(async (oid: string) => {
    const res  = await fetch(`/api/compliance/org-controls?frameworkId=${frameworkId}&orgId=${oid}`)
    const data = await res.json()
    setControls(data.controls || [])
    setFramework(data.framework)
    setStats(data.stats)
    const fams = [...new Set((data.controls || []).map((c: any) => c.familyId))] as string[]
    setFamilies(fams)
    setLoading(false)
  }, [frameworkId])

  useEffect(() => {
    fetch('https://login.prvis.com/api/auth/session', { credentials:'include' })
      .then(r => r.json())
      .then(d => {
        if (!d?.user) { router.push('https://login.prvis.com/login'); return }
        setSession(d)
        const oid = d.user.orgId || d.user.activeOrgId || d.user.orgId || d.user.activeOrgId || d.user.orgs?.[0]?.orgId || d.user.sub
        setOrgId(oid)
        loadControls(oid)
      })
  }, [loadControls])

  const filtered = activeFamily === 'all'
    ? controls
    : controls.filter((c: any) => c.familyId === activeFamily)

  if (loading) return <div style={{ minHeight:'100vh', background:'var(--bg)', display:'flex', alignItems:'center', justifyContent:'center' }}><span className="spinner" /></div>

  return (
    <div className="layout">
      <Nav />
      <div className="main-area">
        <div className="topbar">
          <div style={{ display:'flex', alignItems:'center', gap:10 }}>
            <Link href="/compliance" className="btn btn-outline btn-sm">← Back</Link>
            <span className="topbar-title">{framework?.name}</span>
          </div>
          <div className="topbar-right">
            <Link href={`/compliance/${frameworkId}/generate`} className="btn btn-primary btn-sm">
              <i className="ti ti-sparkles" style={{ fontSize:13 }} /> Generate artefacts
            </Link>
          </div>
        </div>

        <div style={{ display:'flex', height:'calc(100vh - 56px)', overflow:'hidden' }}>

          {/* Left — control list */}
          <div style={{ width:400, minWidth:400, borderRight:'1px solid var(--border)', overflow:'auto', padding:'16px' }}>

            {/* Stats bar */}
            {stats && (
              <div style={{ marginBottom:16 }}>
                <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:6 }}>
                  <span style={{ fontSize:12, fontWeight:600, color:'var(--text)' }}>Readiness</span>
                  <span style={{ fontSize:20, fontWeight:700, color: stats.readiness >= 80 ? '#86EFAC' : stats.readiness >= 50 ? '#FDE68A' : '#F87171' }}>
                    {stats.readiness}%
                  </span>
                </div>
                <div style={{ height:6, background:'rgba(255,255,255,0.08)', borderRadius:3, overflow:'hidden' }}>
                  <div style={{ height:'100%', width:`${stats.readiness}%`,
                    background: stats.readiness >= 80 ? '#86EFAC' : stats.readiness >= 50 ? '#FDE68A' : '#F87171',
                    borderRadius:3, transition:'width 0.4s' }} />
                </div>
                <div style={{ display:'flex', gap:10, marginTop:8, flexWrap:'wrap' }}>
                  {[
                    { key:'passing', val:stats.passing, color:'#86EFAC' },
                    { key:'failing', val:stats.failing, color:'#F87171' },
                    { key:'in_progress', val:stats.inProgress, color:'#FDE68A' },
                    { key:'not_started', val:stats.notStarted, color:'rgba(255,255,255,0.3)' },
                  ].map(({ key, val, color }) => (
                    <div key={key} style={{ display:'flex', alignItems:'center', gap:4, fontSize:11 }}>
                      <div style={{ width:8, height:8, borderRadius:'50%', background:color }} />
                      <span style={{ color:'var(--muted)' }}>{STATUS_META[key]?.label}: {val}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Family filter */}
            <div style={{ display:'flex', gap:4, marginBottom:12, flexWrap:'wrap' }}>
              <button onClick={() => setActiveFamily('all')}
                style={{ padding:'3px 8px', borderRadius:4, border:'none', cursor:'pointer',
                  fontFamily:'var(--sans)', fontSize:10, fontWeight:600,
                  background: activeFamily==='all' ? '#38BDF8' : 'var(--surface)',
                  color: activeFamily==='all' ? '#08090A' : 'var(--muted)' }}>
                All
              </button>
              {families.map(f => (
                <button key={f} onClick={() => setActiveFamily(f)}
                  style={{ padding:'3px 8px', borderRadius:4, border:'none', cursor:'pointer',
                    fontFamily:'var(--sans)', fontSize:10, fontWeight:600,
                    background: activeFamily===f ? '#38BDF8' : 'var(--surface)',
                    color: activeFamily===f ? '#08090A' : 'var(--muted)' }}>
                  {f.toUpperCase()}
                </button>
              ))}
            </div>

            {/* Control list */}
            <div style={{ display:'flex', flexDirection:'column', gap:2 }}>
              {filtered.map((c: any) => {
                const sm = STATUS_META[c.status] || STATUS_META.not_started
                const tm = TIER_META[c.automationTier] || TIER_META.manual
                return (
                  <div key={c.id} onClick={() => setSelected(c)}
                    style={{ padding:'10px 12px', borderRadius:7, cursor:'pointer',
                      background: selected?.id===c.id ? 'rgba(56,189,248,0.1)' : 'transparent',
                      border:`1px solid ${selected?.id===c.id ? '#38BDF8' : 'transparent'}`,
                      transition:'all 0.1s' }}>
                    <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:3 }}>
                      <span style={{ fontSize:10, fontWeight:700, color:'var(--dim)', fontFamily:'var(--mono)' }}>
                        {c.id.toUpperCase()}
                      </span>
                      <div style={{ display:'flex', alignItems:'center', gap:5 }}>
                        <span style={{ fontSize:9, fontWeight:700, color:tm.color, letterSpacing:'0.04em' }}>
                          {tm.label}
                        </span>
                        <div style={{ width:7, height:7, borderRadius:'50%', background:sm.color }} />
                      </div>
                    </div>
                    <div style={{ fontSize:12, color:'var(--text)', lineHeight:1.3 }}>{c.name}</div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Right — control detail */}
          <div style={{ flex:1, overflow:'auto', padding:'20px 24px' }}>
            {!selected ? (
              <div style={{ display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center',
                height:'100%', color:'var(--muted)', textAlign:'center' }}>
                <i className="ti ti-shield-check" style={{ fontSize:36, marginBottom:12, opacity:0.3 }} />
                <div style={{ fontSize:14 }}>Select a control to view details</div>
              </div>
            ) : (
              <ControlDetail control={selected} orgId={orgId} frameworkId={frameworkId}
                onStatusChange={(status) => {
                  setControls(prev => prev.map(c => c.id === selected.id ? {...c, status} : c))
                  setSelected((prev: any) => ({...prev, status}))
                }} />
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function ControlDetail({ control, orgId, frameworkId, onStatusChange }: {
  control: any; orgId: string; frameworkId: string; onStatusChange: (s: string) => void
}) {
  const [updating, setUpdating] = useState(false)
  const [comment,  setComment]  = useState('')
  const [posting,  setPosting]  = useState(false)
  const sm = STATUS_META[control.status] || STATUS_META.not_started
  const tm = TIER_META[control.automationTier] || TIER_META.manual

  const uploadEvidence = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file || !control) return
    setUploading(true)
    const cid = control.pcfControlId || control.id || control.controlId
    const res = await fetch('/api/evidence', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ controlId: cid, filename: file.name,
        contentType: file.type, title: file.name, type: 'file' })
    }).then(r => r.json()).catch(() => ({}))

    if (res.uploadUrl) {
      await fetch(res.uploadUrl, { method: 'PUT', body: file,
        headers: { 'Content-Type': file.type } }).catch(() => {})
      await fetch(`/api/evidence/${res.evidenceId}`, {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'valid' })
      }).catch(() => {})
      setEvidence(p => [...p, { evidenceId: res.evidenceId, title: file.name,
        status: 'valid', type: 'file', collectedAt: new Date().toISOString() }])
    }
    setUploading(false)
    e.target.value = ''
  }

  const addTask = async () => {
    if (!taskTitle.trim() || !control) return
    const cid = control.pcfControlId || control.id || control.controlId
    const res = await fetch('/api/remediation', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pcfControlId: cid, frameworkId, title: taskTitle,
        priority: 'medium', source: 'manual' })
    }).then(r => r.json()).catch(() => ({}))
    if (res.task) { setTasks(p => [...p, res.task]); setTaskTitle(''); setAddingTask(false) }
  }

  const updateStatus = async (status: string) => {
    setUpdating(true)
    await fetch('/api/compliance/org-controls', {
      method:'PATCH', headers:{'Content-Type':'application/json'},
      body: JSON.stringify({ orgId, frameworkId, controlId:control.id, status })
    })
    onStatusChange(status)
    setUpdating(false)
  }

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom:20 }}>
        <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:8 }}>
          <span style={{ fontSize:11, fontWeight:700, color:'var(--dim)', fontFamily:'var(--mono)' }}>
            {control.id.toUpperCase()}
          </span>
          <span style={{ fontSize:10, fontWeight:700, color:tm.color, background:`rgba(255,255,255,0.05)`,
            padding:'2px 7px', borderRadius:3 }}>
            {tm.label} — {control.automationTier.replace('_',' ')}
          </span>
          <span style={{ fontSize:11, fontWeight:600, color:sm.color, background:sm.bg,
            padding:'2px 8px', borderRadius:4 }}>
            {sm.label}
          </span>
        </div>
        <h2 style={{ fontSize:16, fontWeight:600, color:'var(--text)', marginBottom:6 }}>{control.name}</h2>
        <div style={{ fontSize:12, color:'var(--muted)', lineHeight:1.5, fontStyle:'italic' }}>
          {control.familyName}
        </div>
      </div>

      {/* Status buttons */}
      <div style={{ display:'flex', gap:6, marginBottom:20, flexWrap:'wrap' }}>
        {Object.entries(STATUS_META).map(([s, meta]) => (
          <button key={s} onClick={() => updateStatus(s)} disabled={updating || control.status === s}
            style={{ padding:'5px 12px', borderRadius:6, border:`1px solid ${control.status===s ? meta.color : 'var(--border)'}`,
              background: control.status===s ? meta.bg : 'transparent',
              color: control.status===s ? meta.color : 'var(--muted)',
              cursor:'pointer', fontSize:11, fontWeight:600, fontFamily:'var(--sans)' }}>
            {meta.label}
          </button>
        ))}
      </div>

      {/* Requirement */}
      <div style={{ background:'var(--surface)', border:'1px solid var(--border)', borderRadius:8,
        padding:'14px 16px', marginBottom:12 }}>
        <div style={{ fontSize:10, fontWeight:600, color:'var(--muted)', letterSpacing:'0.08em',
          textTransform:'uppercase', marginBottom:7 }}>Requirement</div>
        <p style={{ fontSize:13, color:'var(--text)', lineHeight:1.7, margin:0 }}>{control.requirement}</p>
      </div>

      {/* Test procedure */}
      <div style={{ background:'var(--surface)', border:'1px solid var(--border)', borderRadius:8,
        padding:'14px 16px', marginBottom:12 }}>
        <div style={{ fontSize:10, fontWeight:600, color:'var(--muted)', letterSpacing:'0.08em',
          textTransform:'uppercase', marginBottom:7 }}>What an auditor checks</div>
        <p style={{ fontSize:12, color:'var(--muted)', lineHeight:1.7, margin:0 }}>{control.testProcedure}</p>
      </div>

      {/* Evidence required */}
      <div style={{ background:'var(--surface)', border:'1px solid var(--border)', borderRadius:8,
        padding:'14px 16px', marginBottom:12 }}>
        <div style={{ fontSize:10, fontWeight:600, color:'var(--muted)', letterSpacing:'0.08em',
          textTransform:'uppercase', marginBottom:7 }}>Evidence required</div>
        <ul style={{ margin:0, paddingLeft:16 }}>
          {(control.evidenceRequired || []).map((e: string, i: number) => (
            <li key={i} style={{ fontSize:12, color:'var(--muted)', lineHeight:1.7 }}>{e}</li>
          ))}
        </ul>
      </div>

      {/* Implementation guidance */}
      {control.guidance && (
        <div style={{ background:'rgba(56,189,248,0.06)', border:'1px solid rgba(56,189,248,0.15)',
          borderRadius:8, padding:'14px 16px', marginBottom:12 }}>
          <div style={{ fontSize:10, fontWeight:600, color:'#38BDF8', letterSpacing:'0.08em',
            textTransform:'uppercase', marginBottom:7 }}>Implementation guidance</div>
          <p style={{ fontSize:12, color:'rgba(255,255,255,0.65)', lineHeight:1.7, margin:0 }}>{control.guidance}</p>
        </div>
      )}

      {/* Connected connectors */}
      {control.connectors?.length > 0 && (
        <div style={{ marginBottom:12 }}>
          <div style={{ fontSize:10, fontWeight:600, color:'var(--muted)', letterSpacing:'0.08em',
            textTransform:'uppercase', marginBottom:7 }}>Auto-collects from</div>
          <div style={{ display:'flex', gap:6, flexWrap:'wrap' }}>
            {control.connectors.map((c: string) => (
              <span key={c} style={{ fontSize:11, color:'#86EFAC', background:'rgba(134,239,172,0.1)',
                padding:'3px 8px', borderRadius:4, fontWeight:600 }}>{c}</span>
            ))}
          </div>
        </div>
      )}

      {/* Owner assignment */}
      <div style={{ background:'var(--surface)', border:'1px solid var(--border)', borderRadius:8,
        padding:'14px 16px', marginBottom:12 }}>
        <div style={{ fontSize:10, fontWeight:600, color:'var(--muted)', letterSpacing:'0.08em',
          textTransform:'uppercase', marginBottom:8 }}>Owner</div>
        <input type="email" placeholder="owner@company.com"
          defaultValue={control.ownerEmail || ''}
          onBlur={async e => {
            const email = e.target.value.trim()
            if (!email) return
            await fetch('/api/compliance/org-controls', {
              method:'PATCH', headers:{'Content-Type':'application/json'},
              body: JSON.stringify({ pcfControlId: control.pcfControlId || control.id,
                frameworkId, ownerEmail: email })
            })
          }}
          style={{ width:'100%', background:'rgba(255,255,255,0.05)',
            border:'1px solid rgba(255,255,255,0.1)', borderRadius:6,
            padding:'7px 10px', color:'var(--text)', fontSize:12,
            fontFamily:'var(--sans)', boxSizing:'border-box' as const }} />
      </div>

      {/* Evidence */}
      <div style={{ background:'var(--surface)', border:'1px solid var(--border)', borderRadius:8,
        padding:'14px 16px', marginBottom:12 }}>
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:10 }}>
          <div style={{ fontSize:10, fontWeight:600, color:'var(--muted)', letterSpacing:'0.08em',
            textTransform:'uppercase' }}>Evidence ({evidence.length})</div>
          <label style={{ fontSize:11, color:'#38BDF8', cursor:'pointer', fontWeight:600 }}>
            {uploading ? 'Uploading…' : '+ Upload'}
            <input type="file" style={{ display:'none' }} onChange={uploadEvidence}
              accept=".pdf,.png,.jpg,.jpeg,.csv,.xlsx,.zip" />
          </label>
        </div>
        {evidence.length === 0 ? (
          <p style={{ fontSize:12, color:'var(--dim)', margin:0 }}>
            No evidence uploaded yet. Upload a file or add a link.
          </p>
        ) : (
          <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
            {evidence.map((ev: any) => (
              <div key={ev.evidenceId} style={{ display:'flex', alignItems:'center', gap:8,
                padding:'6px 10px', background:'rgba(255,255,255,0.03)', borderRadius:6 }}>
                <i className="ti ti-file" style={{ fontSize:14, color:'#86EFAC' }} />
                <span style={{ fontSize:12, color:'var(--text)', flex:1 }}>{ev.title}</span>
                <span style={{ fontSize:10, color: ev.status==='valid'?'#86EFAC':'#F87171',
                  fontWeight:600 }}>{ev.status}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Remediation tasks */}
      <div style={{ background:'var(--surface)', border:'1px solid var(--border)', borderRadius:8,
        padding:'14px 16px', marginBottom:12 }}>
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:10 }}>
          <div style={{ fontSize:10, fontWeight:600, color:'var(--muted)', letterSpacing:'0.08em',
            textTransform:'uppercase' }}>Remediation tasks ({tasks.filter((t:any)=>t.status!=='resolved').length} open)</div>
          <button onClick={() => setAddingTask(true)}
            style={{ fontSize:11, color:'#FDE68A', background:'transparent', border:'none',
              cursor:'pointer', fontFamily:'var(--sans)', fontWeight:600 }}>
            + Add task
          </button>
        </div>
        {addingTask && (
          <div style={{ marginBottom:10, display:'flex', gap:6 }}>
            <input value={taskTitle} onChange={e => setTaskTitle(e.target.value)}
              placeholder="Describe the remediation step…"
              onKeyDown={e => e.key === 'Enter' && addTask()}
              style={{ flex:1, background:'rgba(255,255,255,0.05)', border:'1px solid rgba(255,255,255,0.1)',
                borderRadius:6, padding:'6px 10px', color:'var(--text)', fontSize:12, fontFamily:'var(--sans)' }} />
            <button onClick={addTask} className="btn btn-primary btn-sm">Add</button>
            <button onClick={() => { setAddingTask(false); setTaskTitle('') }}
              className="btn btn-outline btn-sm">Cancel</button>
          </div>
        )}
        {tasks.length === 0 && !addingTask ? (
          <p style={{ fontSize:12, color:'var(--dim)', margin:0 }}>No open tasks.</p>
        ) : (
          <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
            {tasks.map((t: any) => (
              <div key={t.taskId} style={{ display:'flex', alignItems:'center', gap:8,
                padding:'6px 10px', background:'rgba(255,255,255,0.03)', borderRadius:6 }}>
                <i className={`ti ${t.status==='resolved'?'ti-circle-check':'ti-circle'}`}
                  style={{ fontSize:14, color: t.status==='resolved'?'#86EFAC':'#FDE68A', cursor:'pointer' }}
                  onClick={async () => {
                    const newStatus = t.status === 'resolved' ? 'open' : 'resolved'
                    await fetch(`/api/remediation/${t.taskId}`, {
                      method:'PATCH', headers:{'Content-Type':'application/json'},
                      body: JSON.stringify({ status: newStatus })
                    })
                    setTasks(p => p.map((x:any) => x.taskId===t.taskId ? {...x, status:newStatus} : x))
                  }} />
                <span style={{ fontSize:12, color:'var(--text)', flex:1,
                  textDecoration: t.status==='resolved'?'line-through':'none' }}>{t.title}</span>
                <span style={{ fontSize:10, color:'var(--muted)' }}>{t.priority}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Cross-framework mappings */}
      {control.crossMappings?.length > 0 && (
        <div style={{ marginBottom:20 }}>
          <div style={{ fontSize:10, fontWeight:600, color:'var(--muted)', letterSpacing:'0.08em',
            textTransform:'uppercase', marginBottom:7 }}>Evidence also satisfies</div>
          <div style={{ display:'flex', gap:6, flexWrap:'wrap' }}>
            {control.crossMappings.map((m: any) => (
              <span key={`${m.frameworkId}-${m.controlId}`}
                style={{ fontSize:11, color:'var(--sky)', background:'rgba(56,189,248,0.08)',
                  padding:'3px 8px', borderRadius:4 }}>
                {m.frameworkId.toUpperCase()} {m.controlId.toUpperCase()}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
