'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'

type Step = 'welcome' | 'company' | 'certifications' | 'technology' | 'data' | 'team' | 'timeline' | 'done'

const STEPS: Step[] = ['welcome','company','certifications','technology','data','team','timeline','done']
const STEP_LABELS: Record<Step,string> = {
  welcome:       'Welcome',
  company:       'Company profile',
  certifications:'What you need',
  technology:    'Your technology',
  data:          'Your data',
  team:          'Your team',
  timeline:      'Timeline',
  done:          'Ready',
}

const FRAMEWORKS = [
  { id:'soc2',               label:'SOC 2 Type II',        region:'US',       desc:'Required by US enterprise customers' },
  { id:'iso27001',           label:'ISO 27001:2022',        region:'Global',   desc:'International ISMS certification' },
  { id:'fedramp-moderate',   label:'FedRAMP Moderate',     region:'US Gov',   desc:'Required to sell to US federal agencies' },
  { id:'hipaa',              label:'HIPAA Security Rule',   region:'US Health',desc:'Required for US healthcare data' },
  { id:'nis2',               label:'NIS2 Directive',        region:'EU',       desc:'Required for EU essential/important entities' },
  { id:'gdpr',               label:'GDPR / UK GDPR',        region:'EU / UK',  desc:'EU and UK personal data regulation' },
  { id:'pci-dss-v4',         label:'PCI DSS v4.0',          region:'Global',   desc:'Required for payment card processing' },
  { id:'cyber-essentials-plus',label:'Cyber Essentials Plus',region:'UK',     desc:'Required for UK government contracts' },
  { id:'iso42001',           label:'ISO 42001',              region:'Global',   desc:'AI management system standard' },
  { id:'dpdp',               label:'DPDP Act 2023',          region:'India',   desc:'India personal data protection' },
]

const TECHNOLOGIES = [
  { id:'aws',    label:'Amazon Web Services',  icon:'ti-brand-aws'     },
  { id:'azure',  label:'Microsoft Azure',      icon:'ti-brand-azure'   },
  { id:'gcp',    label:'Google Cloud',         icon:'ti-brand-google'  },
  { id:'github', label:'GitHub',               icon:'ti-brand-github'  },
  { id:'gitlab', label:'GitLab',               icon:'ti-brand-gitlab'  },
  { id:'okta',   label:'Okta',                 icon:'ti-shield-lock'   },
  { id:'entra',  label:'Microsoft Entra',      icon:'ti-brand-windows' },
  { id:'jira',   label:'Jira',                 icon:'ti-brand-asana'   },
  { id:'crowdstrike',label:'CrowdStrike',       icon:'ti-device-laptop' },
  { id:'jamf',   label:'Jamf Pro',             icon:'ti-device-ipad'   },
  { id:'slack',  label:'Slack',                icon:'ti-brand-slack'   },
  { id:'gsuite', label:'Google Workspace',     icon:'ti-brand-google'  },
]

const DATA_TYPES = [
  { id:'pii',     label:'Personal data (PII)',           desc:'Names, emails, addresses' },
  { id:'phi',     label:'Health data (PHI/ePHI)',        desc:'Medical records, health info' },
  { id:'payment', label:'Payment card data (PCI)',       desc:'Card numbers, CVV, PAN' },
  { id:'cui',     label:'Controlled Unclassified Info',  desc:'US federal CUI' },
  { id:'biometric',label:'Biometric data',              desc:'Fingerprints, facial recognition' },
  { id:'children',label:'Children\'s data',             desc:'Under 13/16 depending on region' },
  { id:'financial',label:'Financial data',              desc:'Bank accounts, transactions' },
  { id:'ip',      label:'Intellectual property',        desc:'Source code, trade secrets' },
]

export default function OnboardingPage() {
  const [step,     setStep]     = useState<Step>('welcome')
  const [ctx,      setCtx]      = useState<Record<string,any>>({})
  const [saving,   setSaving]   = useState(false)
  const [orgId,    setOrgId]    = useState('')
  const router = useRouter()

  useEffect(() => {
    fetch('https://login.prvis.com/api/auth/session', { credentials:'include' })
      .then(r => r.json())
      .then(d => {
        if (!d?.user) { router.push('https://login.prvis.com/login'); return }
        const oid = d.user.orgs?.[0]?.orgId
        if (!oid) { router.push('https://account.prvis.com/dashboard'); return }
        setOrgId(oid)
        // Load existing context if any
        fetch(`/api/compliance/context?orgId=${oid}`)
          .then(r => r.json())
          .then(d => { if (d.context?.complete) router.push('/compliance') })
      })
  }, [])

  const update = (key: string, value: any) => setCtx(p => ({...p, [key]: value}))
  const toggle = (key: string, id: string) => {
    const arr: string[] = ctx[key] || []
    setCtx(p => ({...p, [key]: arr.includes(id) ? arr.filter(x=>x!==id) : [...arr, id]}))
  }

  const next = async () => {
    const idx = STEPS.indexOf(step)
    if (step === 'timeline') {
      // Save context and redirect to connect integrations
      setSaving(true)
      await fetch('/api/compliance/context', {
        method:'PUT', headers:{'Content-Type':'application/json'},
        body: JSON.stringify({ orgId, ...ctx })
      })
      setSaving(false)
      setStep('done')
    } else {
      setStep(STEPS[idx + 1])
    }
  }

  const stepIdx   = STEPS.indexOf(step)
  const progress  = Math.round((stepIdx / (STEPS.length - 1)) * 100)

  return (
    <div style={{ minHeight:'100vh', background:'#08090A', fontFamily:"'Inter',-apple-system,sans-serif",
      display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', padding:'24px' }}>

      {/* Progress */}
      {step !== 'welcome' && step !== 'done' && (
        <div style={{ width:'100%', maxWidth:560, marginBottom:24 }}>
          <div style={{ display:'flex', justifyContent:'space-between', marginBottom:6 }}>
            <span style={{ fontSize:12, color:'rgba(255,255,255,0.4)' }}>{STEP_LABELS[step]}</span>
            <span style={{ fontSize:12, color:'rgba(255,255,255,0.4)' }}>{stepIdx} of {STEPS.length-2}</span>
          </div>
          <div style={{ height:3, background:'rgba(255,255,255,0.08)', borderRadius:2 }}>
            <div style={{ height:'100%', width:`${progress}%`, background:'#38BDF8', borderRadius:2, transition:'width 0.3s' }} />
          </div>
        </div>
      )}

      <div style={{ width:'100%', maxWidth:560 }}>

        {/* WELCOME */}
        {step === 'welcome' && (
          <div style={{ textAlign:'center' }}>
            <div style={{ width:56, height:56, background:'linear-gradient(135deg,#38BDF8,#86EFAC)',
              borderRadius:14, display:'flex', alignItems:'center', justifyContent:'center',
              margin:'0 auto 24px' }}>
              <i className="ti ti-shield-check" style={{ color:'#08090A', fontSize:28 }} />
            </div>
            <h1 style={{ fontSize:24, fontWeight:700, color:'#F1F5F9', marginBottom:12, letterSpacing:'-0.02em' }}>
              Welcome to Prvis GRC
            </h1>
            <p style={{ fontSize:15, color:'rgba(255,255,255,0.55)', lineHeight:1.75, marginBottom:28, maxWidth:420, margin:'0 auto 28px' }}>
              We'll ask you 6 quick questions about your organisation. Every policy, risk assessment, and remediation step Prvis generates will be specific to your answers — not a generic template.
            </p>
            <p style={{ fontSize:13, color:'rgba(255,255,255,0.35)', marginBottom:32 }}>Takes about 5 minutes.</p>
            <button onClick={next} className="btn btn-primary" style={{ padding:'12px 32px', fontSize:15 }}>
              Get started →
            </button>
          </div>
        )}

        {/* COMPANY PROFILE */}
        {step === 'company' && (
          <div>
            <h2 style={{ fontSize:20, fontWeight:700, color:'#F1F5F9', marginBottom:6 }}>About your organisation</h2>
            <p style={{ fontSize:13, color:'rgba(255,255,255,0.45)', marginBottom:24 }}>
              This context shapes every document and recommendation Prvis generates.
            </p>
            <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
              <div className="form-group" style={{ marginBottom:0 }}>
                <label className="form-label">Industry</label>
                <select value={ctx.industry||''} onChange={e=>update('industry',e.target.value)}>
                  <option value="">Select industry</option>
                  {['Technology / SaaS','Financial Services','Healthcare','E-commerce','Professional Services','Manufacturing','Education','Government','Other'].map(i=><option key={i} value={i}>{i}</option>)}
                </select>
              </div>
              <div className="form-group" style={{ marginBottom:0 }}>
                <label className="form-label">Company size</label>
                <select value={ctx.size||''} onChange={e=>update('size',e.target.value)}>
                  <option value="">Select size</option>
                  {['1-10','11-50','51-200','201-500','500+'].map(s=><option key={s} value={s}>{s} employees</option>)}
                </select>
              </div>
              <div className="form-group" style={{ marginBottom:0 }}>
                <label className="form-label">Headquarters</label>
                <input type="text" value={ctx.hq||''} onChange={e=>update('hq',e.target.value)} placeholder="e.g. London, UK" />
              </div>
              <div className="form-group" style={{ marginBottom:0 }}>
                <label className="form-label">Where are your customers?</label>
                <div style={{ display:'flex', gap:8, flexWrap:'wrap', marginTop:6 }}>
                  {['EU / EEA','UK','US','India','APAC','Global'].map(g=>(
                    <button key={g} onClick={()=>toggle('geography',g)}
                      style={{ padding:'5px 12px', borderRadius:6, border:`1px solid ${(ctx.geography||[]).includes(g)?'#38BDF8':'rgba(255,255,255,0.12)'}`,
                        background:(ctx.geography||[]).includes(g)?'rgba(56,189,248,0.1)':'transparent',
                        color:(ctx.geography||[]).includes(g)?'#38BDF8':'rgba(255,255,255,0.5)',
                        cursor:'pointer', fontSize:12, fontFamily:'inherit' }}>
                      {g}
                    </button>
                  ))}
                </div>
              </div>
              <div style={{ display:'flex', gap:16 }}>
                {[
                  { key:'remoteWork', label:'Remote or hybrid team' },
                  { key:'ownDevelopment', label:'Build your own software' },
                  { key:'ownOffices', label:'Have physical offices' },
                ].map(({key,label})=>(
                  <label key={key} style={{ display:'flex', alignItems:'center', gap:8, cursor:'pointer', fontSize:13, color:'rgba(255,255,255,0.6)' }}>
                    <input type="checkbox" checked={ctx[key]||false} onChange={e=>update(key,e.target.checked)}
                      style={{ accentColor:'#38BDF8', width:14, height:14 }} />
                    {label}
                  </label>
                ))}
              </div>
            </div>
            <button onClick={next} disabled={!ctx.industry||!ctx.size} className="btn btn-primary" style={{ marginTop:24, width:'100%', justifyContent:'center' }}>
              Continue →
            </button>
          </div>
        )}

        {/* CERTIFICATIONS */}
        {step === 'certifications' && (
          <div>
            <h2 style={{ fontSize:20, fontWeight:700, color:'#F1F5F9', marginBottom:6 }}>What do you need to achieve?</h2>
            <p style={{ fontSize:13, color:'rgba(255,255,255,0.45)', marginBottom:20 }}>
              Select all that apply. Prvis maps controls across frameworks — evidence you collect for one often satisfies another.
            </p>
            <div style={{ display:'flex', flexDirection:'column', gap:6, marginBottom:24 }}>
              {FRAMEWORKS.map(f=>{
                const sel = (ctx.targetCertifications||[]).includes(f.id)
                return (
                  <div key={f.id} onClick={()=>toggle('targetCertifications',f.id)}
                    style={{ padding:'12px 16px', borderRadius:8, cursor:'pointer',
                      background: sel?'rgba(56,189,248,0.08)':'var(--surface)',
                      border:`1px solid ${sel?'#38BDF8':'var(--border)'}`,
                      display:'flex', alignItems:'center', justifyContent:'space-between' }}>
                    <div>
                      <div style={{ fontSize:13, fontWeight:600, color:'#F1F5F9' }}>{f.label}</div>
                      <div style={{ fontSize:11, color:'rgba(255,255,255,0.4)' }}>{f.desc}</div>
                    </div>
                    <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                      <span style={{ fontSize:10, color:'rgba(255,255,255,0.3)', background:'rgba(255,255,255,0.06)',
                        padding:'2px 7px', borderRadius:3 }}>{f.region}</span>
                      {sel && <i className="ti ti-check" style={{ color:'#38BDF8', fontSize:15 }} />}
                    </div>
                  </div>
                )
              })}
            </div>
            <button onClick={next} disabled={!(ctx.targetCertifications?.length)} className="btn btn-primary" style={{ width:'100%', justifyContent:'center' }}>
              Continue →
            </button>
          </div>
        )}

        {/* TECHNOLOGY */}
        {step === 'technology' && (
          <div>
            <h2 style={{ fontSize:20, fontWeight:700, color:'#F1F5F9', marginBottom:6 }}>Your technology stack</h2>
            <p style={{ fontSize:13, color:'rgba(255,255,255,0.45)', marginBottom:20 }}>
              Prvis connects to these to collect evidence automatically. Select everything you use.
            </p>
            <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:8, marginBottom:24 }}>
              {TECHNOLOGIES.map(t=>{
                const sel = (ctx.technology||[]).includes(t.id)
                return (
                  <div key={t.id} onClick={()=>toggle('technology',t.id)}
                    style={{ padding:'12px', borderRadius:8, cursor:'pointer', textAlign:'center',
                      background: sel?'rgba(134,239,172,0.08)':'var(--surface)',
                      border:`1px solid ${sel?'#86EFAC':'var(--border)'}` }}>
                    <i className={`ti ${t.icon}`} style={{ fontSize:22, color:sel?'#86EFAC':'rgba(255,255,255,0.3)', marginBottom:6, display:'block' }} />
                    <div style={{ fontSize:11, color:sel?'#F1F5F9':'rgba(255,255,255,0.5)', fontWeight:sel?600:400 }}>{t.label}</div>
                  </div>
                )
              })}
            </div>
            <button onClick={next} disabled={!(ctx.technology?.length)} className="btn btn-primary" style={{ width:'100%', justifyContent:'center' }}>
              Continue →
            </button>
          </div>
        )}

        {/* DATA */}
        {step === 'data' && (
          <div>
            <h2 style={{ fontSize:20, fontWeight:700, color:'#F1F5F9', marginBottom:6 }}>What data do you handle?</h2>
            <p style={{ fontSize:13, color:'rgba(255,255,255,0.45)', marginBottom:20 }}>
              This determines which specific controls and obligations apply to your organisation.
            </p>
            <div style={{ display:'flex', flexDirection:'column', gap:6, marginBottom:16 }}>
              {DATA_TYPES.map(d=>{
                const sel = (ctx.dataTypes||[]).includes(d.id)
                return (
                  <div key={d.id} onClick={()=>toggle('dataTypes',d.id)}
                    style={{ padding:'11px 14px', borderRadius:8, cursor:'pointer',
                      background: sel?'rgba(253,230,138,0.06)':'var(--surface)',
                      border:`1px solid ${sel?'#FDE68A':'var(--border)'}`,
                      display:'flex', alignItems:'center', justifyContent:'space-between' }}>
                    <div>
                      <span style={{ fontSize:13, fontWeight:600, color:'#F1F5F9', marginRight:8 }}>{d.label}</span>
                      <span style={{ fontSize:11, color:'rgba(255,255,255,0.4)' }}>{d.desc}</span>
                    </div>
                    {sel && <i className="ti ti-check" style={{ color:'#FDE68A', fontSize:15 }} />}
                  </div>
                )
              })}
            </div>
            <div style={{ background:'rgba(56,189,248,0.06)', border:'1px solid rgba(56,189,248,0.15)',
              borderRadius:8, padding:'10px 14px', marginBottom:20, fontSize:12, color:'rgba(255,255,255,0.5)' }}>
              <i className="ti ti-info-circle" style={{ marginRight:6 }} />
              Your selection determines applicable regulations. Processing EU personal data → GDPR applies. Processing US health data → HIPAA applies.
            </div>
            <div className="form-group" style={{ marginBottom:16 }}>
              <label className="form-label">Who are your customers?</label>
              <div style={{ display:'flex', gap:8, flexWrap:'wrap', marginTop:6 }}>
                {['Enterprise B2B','SMB','Government','Healthcare organisations','Financial institutions','Consumers (B2C)','Developers'].map(c=>(
                  <button key={c} onClick={()=>toggle('customerTypes',c)}
                    style={{ padding:'5px 12px', borderRadius:6, border:`1px solid ${(ctx.customerTypes||[]).includes(c)?'#38BDF8':'rgba(255,255,255,0.12)'}`,
                      background:(ctx.customerTypes||[]).includes(c)?'rgba(56,189,248,0.1)':'transparent',
                      color:(ctx.customerTypes||[]).includes(c)?'#38BDF8':'rgba(255,255,255,0.5)',
                      cursor:'pointer', fontSize:12, fontFamily:'inherit' }}>
                    {c}
                  </button>
                ))}
              </div>
            </div>
            <button onClick={next} disabled={!(ctx.dataTypes?.length)} className="btn btn-primary" style={{ width:'100%', justifyContent:'center' }}>
              Continue →
            </button>
          </div>
        )}

        {/* TEAM */}
        {step === 'team' && (
          <div>
            <h2 style={{ fontSize:20, fontWeight:700, color:'#F1F5F9', marginBottom:6 }}>Your security team</h2>
            <p style={{ fontSize:13, color:'rgba(255,255,255,0.45)', marginBottom:24 }}>
              This tells Prvis how much to scaffold for you vs what your team already handles.
            </p>
            <div style={{ display:'flex', flexDirection:'column', gap:10, marginBottom:24 }}>
              {[
                { key:'teamHasCISO',   label:'Dedicated CISO or Head of Security',    sub:'Full-time security leadership' },
                { key:'teamHasSec',    label:'Security engineer(s)',                  sub:'Technical security resource(s)' },
                { key:'teamHasLegal',  label:'Legal counsel',                         sub:'In-house or external legal' },
                { key:'teamHasDPO',    label:'Data Protection Officer (DPO)',         sub:'Required for some GDPR scenarios' },
                { key:'teamHasAudit',  label:'Internal audit function',               sub:'For internal audit requirement' },
              ].map(({key,label,sub})=>(
                <div key={key} onClick={()=>update(key,!ctx[key])}
                  style={{ padding:'12px 16px', borderRadius:8, cursor:'pointer',
                    background: ctx[key]?'rgba(56,189,248,0.08)':'var(--surface)',
                    border:`1px solid ${ctx[key]?'#38BDF8':'var(--border)'}`,
                    display:'flex', alignItems:'center', justifyContent:'space-between' }}>
                  <div>
                    <div style={{ fontSize:13, fontWeight:600, color:'#F1F5F9' }}>{label}</div>
                    <div style={{ fontSize:11, color:'rgba(255,255,255,0.4)' }}>{sub}</div>
                  </div>
                  {ctx[key] && <i className="ti ti-check" style={{ color:'#38BDF8', fontSize:15 }} />}
                </div>
              ))}
            </div>
            <div style={{ background:'rgba(134,239,172,0.06)', border:'1px solid rgba(134,239,172,0.15)',
              borderRadius:8, padding:'10px 14px', marginBottom:20, fontSize:12, color:'rgba(255,255,255,0.5)' }}>
              <i className="ti ti-shield" style={{ marginRight:6, color:'#86EFAC' }} />
              No dedicated security team? Prvis generates everything — policies, risk assessments, procedures. Prvis consultants are available on Enterprise tiers to fill gaps.
            </div>
            <button onClick={next} className="btn btn-primary" style={{ width:'100%', justifyContent:'center' }}>
              Continue →
            </button>
          </div>
        )}

        {/* TIMELINE */}
        {step === 'timeline' && (
          <div>
            <h2 style={{ fontSize:20, fontWeight:700, color:'#F1F5F9', marginBottom:6 }}>Your timeline</h2>
            <p style={{ fontSize:13, color:'rgba(255,255,255,0.45)', marginBottom:24 }}>
              What's driving the compliance requirement and when do you need it?
            </p>
            <div className="form-group">
              <label className="form-label">What's driving this? (select all that apply)</label>
              <div style={{ display:'flex', gap:8, flexWrap:'wrap', marginTop:6 }}>
                {['Customer requirement','Investor / due diligence','Regulatory obligation','Audit scheduled','Internal policy','Board requirement'].map(d=>(
                  <button key={d} onClick={()=>toggle('drivers',d)}
                    style={{ padding:'5px 12px', borderRadius:6, border:`1px solid ${(ctx.drivers||[]).includes(d)?'#F87171':'rgba(255,255,255,0.12)'}`,
                      background:(ctx.drivers||[]).includes(d)?'rgba(248,113,113,0.1)':'transparent',
                      color:(ctx.drivers||[]).includes(d)?'#F87171':'rgba(255,255,255,0.5)',
                      cursor:'pointer', fontSize:12, fontFamily:'inherit' }}>
                    {d}
                  </button>
                ))}
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Target certification / compliance date</label>
              <input type="date" value={ctx.auditTimeline||''} onChange={e=>update('auditTimeline',e.target.value)} />
            </div>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
              <div className="form-group" style={{ marginBottom:0 }}>
                <label className="form-label">Recovery Time Objective (RTO)</label>
                <select value={ctx.rto||''} onChange={e=>update('rto',e.target.value)}>
                  <option value="">Select RTO</option>
                  {['1 hour','4 hours','8 hours','24 hours','72 hours','1 week'].map(r=><option key={r} value={r}>{r}</option>)}
                </select>
              </div>
              <div className="form-group" style={{ marginBottom:0 }}>
                <label className="form-label">Recovery Point Objective (RPO)</label>
                <select value={ctx.rpo||''} onChange={e=>update('rpo',e.target.value)}>
                  <option value="">Select RPO</option>
                  {['15 minutes','1 hour','4 hours','8 hours','24 hours'].map(r=><option key={r} value={r}>{r}</option>)}
                </select>
              </div>
            </div>
            <button onClick={next} disabled={saving} className="btn btn-primary" style={{ marginTop:20, width:'100%', justifyContent:'center' }}>
              {saving ? <><span className="spinner" style={{width:14,height:14}} /> Saving…</> : 'Complete setup →'}
            </button>
          </div>
        )}

        {/* DONE */}
        {step === 'done' && (
          <div style={{ textAlign:'center' }}>
            <div style={{ width:56, height:56, background:'rgba(134,239,172,0.1)',
              border:'2px solid #86EFAC', borderRadius:'50%',
              display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 20px' }}>
              <i className="ti ti-check" style={{ color:'#86EFAC', fontSize:26 }} />
            </div>
            <h2 style={{ fontSize:20, fontWeight:700, color:'#F1F5F9', marginBottom:10 }}>Context saved</h2>
            <p style={{ fontSize:13, color:'rgba(255,255,255,0.5)', lineHeight:1.75, marginBottom:28 }}>
              Prvis now knows your organisation. Every risk assessment, policy, and remediation step will be specific to you.
            </p>
            <div style={{ background:'var(--surface)', border:'1px solid var(--border)', borderRadius:10,
              padding:'16px 20px', marginBottom:24, textAlign:'left' }}>
              <div style={{ fontSize:12, fontWeight:600, color:'rgba(255,255,255,0.4)', marginBottom:12,
                letterSpacing:'0.08em', textTransform:'uppercase' }}>What to do next</div>
              {[
                { icon:'ti-plug',           color:'#86EFAC', text:'Connect your systems (AWS, GitHub, Okta) to start collecting evidence automatically' },
                { icon:'ti-certificate',    color:'#38BDF8', text:'Open your first framework and review your starting position' },
                { icon:'ti-sparkles',       color:'#FDE68A', text:'Generate your risk assessment and information security policy' },
                { icon:'ti-list-check',     color:'#C4B5FD', text:'Work through your remediation queue — Prvis sequences it by priority' },
              ].map(({icon,color,text},i)=>(
                <div key={i} style={{ display:'flex', alignItems:'flex-start', gap:10, marginBottom:10 }}>
                  <i className={`ti ${icon}`} style={{ fontSize:16, color, marginTop:1, flexShrink:0 }} />
                  <span style={{ fontSize:12, color:'rgba(255,255,255,0.55)', lineHeight:1.6 }}>{text}</span>
                </div>
              ))}
            </div>
            <div style={{ display:'flex', gap:10 }}>
              <a href="/compliance/connectors" className="btn btn-primary" style={{ flex:1, justifyContent:'center' }}>
                Connect your systems →
              </a>
              <a href="/compliance" className="btn btn-outline" style={{ flex:1, justifyContent:'center' }}>
                View frameworks
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
