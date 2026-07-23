'use client'
import { useState, useEffect } from 'react'
import Nav from '@/components/Nav'

const LAWFUL_BASES = ['Consent','Legitimate interests','Contract','Legal obligation','Vital interests','Public task']

export default function RopaPage() {
  const [entries, setEntries] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [adding,  setAdding]  = useState(false)
  const [form, setForm] = useState({
    processingActivity: '', purpose: '', lawfulBasis: 'Legitimate interests',
    dataCategories: '', dataSubjects: '', retentionPeriod: '',
    processors: '', securityMeasures: '', dpia: false
  })

  useEffect(() => {
    fetch('/api/compliance/ropa').then(r => r.json()).then(d => {
      setEntries(d.entries || []); setLoading(false)
    })
  }, [])

  const save = async () => {
    const entry = {
      ...form,
      dataCategories:  form.dataCategories.split(',').map(s => s.trim()).filter(Boolean),
      dataSubjects:    form.dataSubjects.split(',').map(s => s.trim()).filter(Boolean),
      processors:      form.processors.split(',').map(s => s.trim()).filter(Boolean),
    }
    const res = await fetch('/api/compliance/ropa', {
      method:'POST', headers:{'Content-Type':'application/json'},
      body: JSON.stringify(entry)
    }).then(r => r.json())
    if (res.ok) {
      setEntries(p => [res.entry, ...p])
      setAdding(false)
      setForm({ processingActivity:'', purpose:'', lawfulBasis:'Legitimate interests',
        dataCategories:'', dataSubjects:'', retentionPeriod:'', processors:'', securityMeasures:'', dpia:false })
    }
  }

  return (
    <div style={{ display:'flex', minHeight:'100vh', background:'var(--bg)', fontFamily:'var(--sans)' }}>
      <Nav />
      <div style={{ flex:1, minWidth:0 }}>
        <div style={{ padding:'11px 24px', borderBottom:'1px solid var(--border)',
          display:'flex', alignItems:'center', justifyContent:'space-between',
          position:'sticky', top:0, background:'var(--bg)', zIndex:40 }}>
          <div>
            <span style={{ fontSize:13, fontWeight:600, color:'var(--text)' }}>
              GDPR — Records of Processing Activities
            </span>
            <span style={{ fontSize:12, color:'var(--muted)', marginLeft:12 }}>
              {entries.length} activities recorded
            </span>
          </div>
          <button onClick={() => setAdding(true)} className="btn btn-primary btn-sm">
            + Add activity
          </button>
        </div>

        <div style={{ padding:'20px 24px' }}>
          {adding && (
            <div style={{ background:'var(--surface)', border:'1px solid var(--border)',
              borderRadius:10, padding:'20px', marginBottom:20 }}>
              <div style={{ fontSize:13, fontWeight:600, color:'var(--text)', marginBottom:14 }}>
                New processing activity
              </div>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
                {[
                  { key:'processingActivity', label:'Processing activity *', ph:'Employee payroll processing' },
                  { key:'purpose',            label:'Purpose *',             ph:'To pay employees under contract' },
                  { key:'dataCategories',     label:'Data categories',       ph:'Name, bank details, salary (comma-separated)' },
                  { key:'dataSubjects',       label:'Data subjects',         ph:'Employees, contractors' },
                  { key:'retentionPeriod',    label:'Retention period',      ph:'7 years (statutory)' },
                  { key:'processors',         label:'Processors (sub)',      ph:'ADP, HSBC (comma-separated)' },
                ].map(f => (
                  <div key={f.key} className="form-group" style={{ marginBottom:0 }}>
                    <label className="form-label">{f.label}</label>
                    <input value={(form as any)[f.key]}
                      onChange={e => setForm(p => ({...p, [f.key]: e.target.value}))}
                      placeholder={f.ph} />
                  </div>
                ))}
                <div className="form-group" style={{ marginBottom:0 }}>
                  <label className="form-label">Lawful basis</label>
                  <select value={form.lawfulBasis}
                    onChange={e => setForm(p => ({...p, lawfulBasis: e.target.value}))}>
                    {LAWFUL_BASES.map(b => <option key={b} value={b}>{b}</option>)}
                  </select>
                </div>
                <div className="form-group" style={{ marginBottom:0 }}>
                  <label className="form-label">Security measures</label>
                  <input value={form.securityMeasures}
                    onChange={e => setForm(p => ({...p, securityMeasures: e.target.value}))}
                    placeholder="Encryption at rest, access controls…" />
                </div>
              </div>
              <label style={{ display:'flex', alignItems:'center', gap:8, marginTop:12, cursor:'pointer' }}>
                <input type="checkbox" checked={form.dpia}
                  onChange={e => setForm(p => ({...p, dpia: e.target.checked}))} />
                <span style={{ fontSize:12, color:'var(--text)' }}>DPIA required for this activity</span>
              </label>
              <div style={{ display:'flex', gap:8, marginTop:16 }}>
                <button onClick={save} className="btn btn-primary">Save</button>
                <button onClick={() => setAdding(false)} className="btn btn-outline">Cancel</button>
              </div>
            </div>
          )}

          {loading ? <div style={{ display:'flex', justifyContent:'center', padding:40 }}><span className="spinner" /></div> :
           entries.length === 0 && !adding ? (
            <div style={{ textAlign:'center', padding:60, color:'var(--muted)', fontSize:13 }}>
              No processing activities recorded yet.
              <br /><br />
              <button onClick={() => setAdding(true)} className="btn btn-primary">
                Add first activity
              </button>
            </div>
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Activity</th><th>Purpose</th><th>Lawful basis</th>
                    <th>Data categories</th><th>Retention</th><th>DPIA</th>
                  </tr>
                </thead>
                <tbody>
                  {entries.map((e: any) => (
                    <tr key={e.ropaId}>
                      <td style={{ fontWeight:600 }}>{e.processingActivity}</td>
                      <td style={{ fontSize:12, color:'var(--muted)' }}>{e.purpose}</td>
                      <td><span style={{ fontSize:11, color:'#38BDF8',
                        background:'rgba(56,189,248,0.1)', padding:'2px 8px', borderRadius:4 }}>
                        {e.lawfulBasis}
                      </span></td>
                      <td style={{ fontSize:12, color:'var(--muted)' }}>
                        {Array.isArray(e.dataCategories) ? e.dataCategories.join(', ') : e.dataCategories}
                      </td>
                      <td style={{ fontSize:12, color:'var(--muted)' }}>{e.retentionPeriod}</td>
                      <td>{e.dpia ? <span style={{ color:'#FDE68A', fontWeight:600, fontSize:12 }}>Required</span>
                        : <span style={{ color:'var(--dim)', fontSize:12 }}>No</span>}</td>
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
}
