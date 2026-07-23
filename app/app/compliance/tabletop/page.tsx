'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Nav from '@/components/Nav'

const SCENARIO_ICONS: Record<string,string> = {
  ransomware:'ti-lock-exclamation', data_breach:'ti-database-exclamation',
  insider_threat:'ti-user-exclamation', vendor_breach:'ti-building-store',
  availability:'ti-wifi-off', supply_chain:'ti-packages',
  account_takeover:'ti-key-off', phishing:'ti-fish-hook',
}

export default function TabletopPage() {
  const [exercises,     setExercises]     = useState<any[]>([])
  const [scenarioTypes, setScenarioTypes] = useState<any[]>([])
  const [loading,       setLoading]       = useState(true)
  const [generating,    setGenerating]    = useState(false)
  const [selected,      setSelected]      = useState<any>(null)
  const [step,          setStep]          = useState(0)
  const [decisions,     setDecisions]     = useState<Record<number,string>>({})
  const [scenarioType,  setScenarioType]  = useState('ransomware')
  const [framework,     setFramework]     = useState('soc2')
  const [saving,        setSaving]        = useState(false)
  const [completing,    setCompleting]    = useState(false)
  const [completed,     setCompleted]     = useState<any>(null)
  const router = useRouter()

  useEffect(() => {
    fetch('/api/compliance/tabletop').then(r=>r.json()).then(d => {
      setExercises(d.exercises||[])
      setScenarioTypes(d.scenarioTypes||[])
      setLoading(false)
    })
  }, [])

  const generate = async () => {
    setGenerating(true)
    const r = await fetch('/api/compliance/tabletop', {
      method:'POST', headers:{'Content-Type':'application/json'},
      body: JSON.stringify({ scenarioType, frameworkId: framework })
    })
    const d = await r.json()
    if (d.scenario) {
      setSelected({ ...d, _id: d.exerciseId })
      setStep(0); setDecisions({})
      setExercises(prev => [{ _id:d.exerciseId, scenarioType, status:'not_started', createdAt:new Date().toISOString(), scenario: d.scenario }, ...prev])
    }
    setGenerating(false)
  }

  const saveDecisions = async (exerciseId: string, decisionsMap: Record<number,string>) => {
    if (!exerciseId) return
    setSaving(true)
    await fetch(`/api/compliance/tabletop/${exerciseId}`, {
      method: 'PATCH',
      headers: {'Content-Type':'application/json'},
      body: JSON.stringify({ decisions: decisionsMap, action: 'save_step' })
    }).catch(() => {})
    setSaving(false)
  }

  const completeExercise = async () => {
    if (!selected?._id) return
    setCompleting(true)

    // Extract gaps from decisions — any step where team noted a gap
    const gaps: any[] = []
    const steps = selected.scenario?.steps || []
    steps.forEach((step: any, i: number) => {
      const decision = decisions[i] || ''
      // Look for gap indicators in the decision text
      const gapKeywords = ['gap', 'missing', 'no ', 'not ', 'lack', 'unclear', 'improve', 'need', 'should']
      if (gapKeywords.some(k => decision.toLowerCase().includes(k))) {
        gaps.push({
          title:       `Gap identified in step ${i+1}: ${step.timeOffset}`,
          description: decision.slice(0, 500),
          control:     step.controlsTestedIds?.[0] || null,
          severity:    'medium',
          stepId:      i,
        })
      }
    })

    const res = await fetch(`/api/compliance/tabletop/${selected._id}`, {
      method: 'PATCH',
      headers: {'Content-Type':'application/json'},
      body: JSON.stringify({ decisions, action: 'complete', gaps })
    })
    const data = await res.json()
    setCompleted({ tasksCreated: data.tasksCreated || 0 })
    setExercises((prev: any[]) => prev.map((ex: any) =>
      ex._id === selected._id ? { ...ex, status: 'completed' } : ex
    ))
    setCompleting(false)
  }

  if (loading) return <div style={{ minHeight:'100vh', background:'var(--bg)', display:'flex', alignItems:'center', justifyContent:'center' }}><span className="spinner"/></div>

  const currentStep = selected?.scenario?.steps?.[step]

  return (
    <div className="layout">
      <Nav />
      <div className="main-area">
        <div className="topbar">
          <span className="topbar-title">Tabletop Exercises</span>
        </div>
        <div className="page-content">
          <div style={{ display:'grid', gridTemplateColumns: selected ? '320px 1fr' : '1fr', gap:20 }}>

            {/* Left panel */}
            <div>
              {/* Generate new */}
              <div style={{ background:'var(--surface)', border:'1px solid var(--border)', borderRadius:10, padding:'16px 18px', marginBottom:16 }}>
                <div style={{ fontSize:13, fontWeight:600, marginBottom:12 }}>Generate new exercise</div>
                <div className="form-group" style={{ marginBottom:10 }}>
                  <label className="form-label">Scenario type</label>
                  <select value={scenarioType} onChange={e=>setScenarioType(e.target.value)}>
                    {scenarioTypes.map((s:any) => <option key={s.id} value={s.id}>{s.label}</option>)}
                  </select>
                </div>
                <div className="form-group" style={{ marginBottom:12 }}>
                  <label className="form-label">Framework</label>
                  <select value={framework} onChange={e=>setFramework(e.target.value)}>
                    <option value="soc2">SOC 2 Type II</option>
                    <option value="iso27001">ISO 27001</option>
                    <option value="nis2">NIS2</option>
                  </select>
                </div>
                <button onClick={generate} disabled={generating} className="btn btn-primary" style={{ width:'100%', justifyContent:'center' }}>
                  {generating ? <><span className="spinner" style={{width:14,height:14}}/> Generating…</> : <><i className="ti ti-sparkles" style={{fontSize:13}}/> Generate scenario</>}
                </button>
              </div>

              {/* Previous exercises */}
              {exercises.length > 0 && (
                <div>
                  <div style={{ fontSize:11, fontWeight:600, color:'var(--muted)', marginBottom:8, textTransform:'uppercase', letterSpacing:'0.06em' }}>Previous exercises</div>
                  {exercises.map((ex:any) => (
                    <div key={ex._id} onClick={() => { setSelected(ex); setStep(0); setDecisions({}) }}
                      style={{ padding:'10px 14px', borderRadius:8, cursor:'pointer', marginBottom:4,
                        background: selected?._id===ex._id ? 'rgba(56,189,248,0.08)' : 'var(--surface)',
                        border:`1px solid ${selected?._id===ex._id ? '#38BDF8' : 'var(--border)'}` }}>
                      <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                        <i className={`ti ${SCENARIO_ICONS[ex.scenarioType]||'ti-shield'}`} style={{ fontSize:15, color:'var(--sky)' }} />
                        <div>
                          <div style={{ fontSize:12, fontWeight:600, color:'var(--text)' }}>
                            {ex.scenario?.title || ex.scenarioType}
                          </div>
                          <div style={{ fontSize:10, color:'var(--muted)' }}>
                            {new Date(ex.createdAt).toLocaleDateString('en-GB')}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Right panel — exercise runner */}
            {selected?.scenario && (
              <div>
                {/* Scenario header */}
                <div style={{ background:'var(--surface)', border:'1px solid var(--border)', borderRadius:10, padding:'16px 20px', marginBottom:16 }}>
                  <div style={{ fontSize:16, fontWeight:700, color:'var(--text)', marginBottom:6 }}>{selected.scenario.title}</div>
                  <p style={{ fontSize:13, color:'var(--muted)', marginBottom:12 }}>{selected.scenario.summary}</p>
                  <div style={{ display:'flex', gap:16, fontSize:12, color:'var(--muted)' }}>
                    <span><i className="ti ti-clock" style={{marginRight:4}}/>{selected.scenario.duration}</span>
                    <span><i className="ti ti-users" style={{marginRight:4}}/>{selected.scenario.participants?.join(', ')}</span>
                    <span><i className="ti ti-target" style={{marginRight:4}}/>{selected.scenario.objective}</span>
                  </div>
                </div>

                {/* Step progress */}
                <div style={{ display:'flex', gap:4, marginBottom:16 }}>
                  {selected.scenario.steps?.map((_:any, i:number) => (
                    <div key={i} onClick={() => setStep(i)}
                      style={{ flex:1, height:4, borderRadius:2, cursor:'pointer',
                        background: i < step ? '#86EFAC' : i === step ? '#38BDF8' : 'var(--border)' }} />
                  ))}
                </div>

                {/* Current step */}
                {currentStep && (
                  <div style={{ background:'var(--surface)', border:'1px solid var(--border)', borderRadius:10, padding:'18px 20px' }}>
                    <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:16 }}>
                      <span style={{ background:'rgba(56,189,248,0.1)', color:'#38BDF8', padding:'4px 10px',
                        borderRadius:6, fontSize:12, fontWeight:700 }}>Step {step+1} / {selected.scenario.steps.length}</span>
                      <span style={{ fontSize:13, fontWeight:600, color:'var(--sky)' }}>{currentStep.timeOffset}</span>
                      {saving && <span style={{ fontSize:11, color:'var(--muted)', marginLeft:'auto' }}>Saving…</span>}
                    </div>

                    <div style={{ fontSize:15, fontWeight:600, color:'var(--text)', marginBottom:10, lineHeight:1.5 }}>
                      {currentStep.situation}
                    </div>

                    {currentStep.injectDetails && (
                      <div style={{ background:'rgba(253,230,138,0.06)', border:'1px solid rgba(253,230,138,0.2)',
                        borderRadius:6, padding:'10px 14px', fontSize:12, color:'rgba(255,255,255,0.7)',
                        marginBottom:14, lineHeight:1.6 }}>
                        <strong style={{ color:'#FDE68A' }}>Facilitator inject: </strong>{currentStep.injectDetails}
                      </div>
                    )}

                    <div style={{ marginBottom:16 }}>
                      <div style={{ fontSize:12, fontWeight:600, color:'var(--muted)', marginBottom:8, textTransform:'uppercase', letterSpacing:'0.06em' }}>
                        Discussion questions
                      </div>
                      {currentStep.questions?.map((q:string, i:number) => (
                        <div key={i} style={{ padding:'8px 0', borderBottom:'1px solid var(--border)',
                          fontSize:13, color:'var(--text)', lineHeight:1.6 }}>
                          {i+1}. {q}
                        </div>
                      ))}
                    </div>

                    <div className="form-group">
                      <label className="form-label">Team decisions & actions taken (capture here)</label>
                      <textarea
                        value={decisions[step] || ''}
                        onChange={e => {
                        const updated = {...decisions, [step]: e.target.value}
                        setDecisions(updated)
                        // Auto-save after 2s debounce
                        if (selected?._id) saveDecisions(selected._id, updated)
                      }}
                        placeholder="Document the team's decisions and actions for this step..."
                        style={{ minHeight:100 }}
                      />
                    </div>

                    <div style={{ display:'flex', gap:8 }}>
                      {step > 0 && (
                        <button onClick={() => setStep(s=>s-1)} className="btn btn-outline">← Previous</button>
                      )}
                      {step < selected.scenario.steps.length - 1 ? (
                        <button onClick={() => setStep(s=>s+1)} className="btn btn-primary">Next step →</button>
                      ) : (
                        <button onClick={completeExercise} disabled={completing} className="btn btn-primary" style={{ background:'#86EFAC', color:'#08090A' }}>
                          {completing ? <><span className="spinner" style={{width:14,height:14,borderColor:'#08090A',borderTopColor:'transparent'}}/> Completing…</> : <><i className="ti ti-check" style={{fontSize:14}}/> Complete exercise</>}
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {completed && (
                  <div className="alert alert-success" style={{ marginBottom:16 }}>
                    <i className="ti ti-circle-check" style={{marginRight:8}} />
                    Exercise completed. {completed.tasksCreated > 0
                      ? `${completed.tasksCreated} remediation task(s) created from identified gaps.`
                      : 'No gaps identified — great outcome!'}
                  </div>
                )}
                {/* Debrief — show after all steps */}
                {step === (selected.scenario.steps?.length || 0) - 1 && selected.scenario.debriefQuestions && (
                  <div style={{ background:'var(--surface)', border:'1px solid rgba(134,239,172,0.2)',
                    borderRadius:10, padding:'16px 20px', marginTop:12 }}>
                    <div style={{ fontSize:13, fontWeight:600, color:'#86EFAC', marginBottom:10 }}>Debrief questions</div>
                    {selected.scenario.debriefQuestions.map((q:string, i:number) => (
                      <div key={i} style={{ padding:'6px 0', fontSize:13, color:'var(--muted)', lineHeight:1.6 }}>
                        {i+1}. {q}
                      </div>
                    ))}
                    {selected.scenario.commonGaps && (
                      <div style={{ marginTop:16 }}>
                        <div style={{ fontSize:12, fontWeight:600, color:'#FDE68A', marginBottom:8 }}>Common gaps found in this type of exercise</div>
                        {selected.scenario.commonGaps.map((g:string, i:number) => (
                          <div key={i} style={{ fontSize:12, color:'var(--muted)', padding:'4px 0' }}>• {g}</div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
