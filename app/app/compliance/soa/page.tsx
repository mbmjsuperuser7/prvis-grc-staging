'use client'
import { useState, useEffect } from 'react'
import Nav from '@/components/Nav'

const STATUS_COLORS: Record<string,string> = {
  not_started:'#94A3B8', planned:'#FDE68A', partially:'#F97316', fully:'#86EFAC'
}

export default function SoAPage() {
  const [soa,     setSoa]     = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [filter,  setFilter]  = useState<'all'|'included'|'excluded'>('all')
  const [search,  setSearch]  = useState('')

  useEffect(() => {
    fetch('/api/compliance/soa').then(r => r.json()).then(d => {
      setSoa(d.soa || [])
      setLoading(false)
    })
  }, [])

  const update = async (requirementId: string, field: string, value: any) => {
    setSoa(p => p.map(e => e.requirementId === requirementId ? { ...e, [field]: value } : e))
    await fetch('/api/compliance/soa', {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ requirementId, ...Object.fromEntries([[field, value]]) })
    })
  }

  const filtered = soa.filter(e => {
    if (filter === 'included' && !e.included) return false
    if (filter === 'excluded' && e.included)  return false
    if (search && !e.requirementId.toLowerCase().includes(search.toLowerCase()) &&
        !e.title.toLowerCase().includes(search.toLowerCase())) return false
    return true
  })

  const included = soa.filter(e => e.included).length
  const fully    = soa.filter(e => e.implementationStatus === 'fully').length

  return (
    <div style={{ display:'flex', minHeight:'100vh', background:'var(--bg)', fontFamily:'var(--sans)' }}>
      <Nav />
      <div style={{ flex:1, minWidth:0 }}>
        <div style={{ padding:'11px 24px', borderBottom:'1px solid var(--border)',
          display:'flex', alignItems:'center', gap:16, position:'sticky', top:0,
          background:'var(--bg)', zIndex:40 }}>
          <div>
            <span style={{ fontSize:13, fontWeight:600, color:'var(--text)' }}>
              ISO 27001 — Statement of Applicability
            </span>
            <span style={{ fontSize:12, color:'var(--muted)', marginLeft:12 }}>
              {included}/{soa.length} included · {fully} fully implemented
            </span>
          </div>
          <div style={{ marginLeft:'auto', display:'flex', gap:8 }}>
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search controls…"
              style={{ padding:'5px 10px', background:'var(--surface)',
                border:'1px solid var(--border)', borderRadius:6,
                color:'var(--text)', fontSize:12, fontFamily:'var(--sans)', width:180 }} />
            {(['all','included','excluded'] as const).map(f => (
              <button key={f} onClick={() => setFilter(f)}
                style={{ padding:'4px 10px', borderRadius:6, border:`1px solid ${filter===f?'#38BDF8':'var(--border)'}`,
                  background:filter===f?'rgba(56,189,248,0.1)':'transparent',
                  color:filter===f?'#38BDF8':'var(--muted)',
                  cursor:'pointer', fontFamily:'var(--sans)', fontSize:12, fontWeight:600 }}>
                {f.charAt(0).toUpperCase()+f.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <div style={{ padding:'16px 24px' }}>
          {loading ? <div style={{ display:'flex', justifyContent:'center', padding:40 }}><span className="spinner" /></div> : (
            <div className="table-wrap">
              <table className="table" style={{ tableLayout:'fixed' }}>
                <colgroup>
                  <col style={{ width:80 }} /><col style={{ width:220 }} />
                  <col style={{ width:80 }} /><col style={{ width:130 }} />
                  <col /><col style={{ width:80 }} />
                </colgroup>
                <thead>
                  <tr>
                    <th>Control ID</th><th>Title</th>
                    <th>Included</th><th>Implementation</th>
                    <th>Justification</th><th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((e: any) => (
                    <tr key={e.requirementId} style={{ opacity: e.included ? 1 : 0.5 }}>
                      <td style={{ fontSize:12, fontWeight:600, color:'var(--sky)' }}>
                        {e.requirementId}
                      </td>
                      <td style={{ fontSize:12 }}>{e.title}</td>
                      <td>
                        <input type="checkbox" checked={e.included}
                          onChange={ev => update(e.requirementId, 'included', ev.target.checked)}
                          style={{ accentColor:'#38BDF8' }} />
                      </td>
                      <td>
                        <select value={e.implementationStatus}
                          onChange={ev => update(e.requirementId, 'implementationStatus', ev.target.value)}
                          style={{ background:'transparent', border:'none', fontSize:11,
                            color:STATUS_COLORS[e.implementationStatus] || '#94A3B8',
                            fontFamily:'var(--sans)', cursor:'pointer' }}>
                          <option value="not_started">Not started</option>
                          <option value="planned">Planned</option>
                          <option value="partially">Partially</option>
                          <option value="fully">Fully</option>
                        </select>
                      </td>
                      <td>
                        <input value={e.justification}
                          onChange={ev => setSoa(p => p.map(x => x.requirementId===e.requirementId ? {...x, justification:ev.target.value} : x))}
                          onBlur={ev => update(e.requirementId, 'justification', ev.target.value)}
                          placeholder="Why included/excluded…"
                          style={{ width:'100%', background:'transparent', border:'none',
                            fontSize:11, color:'var(--muted)', fontFamily:'var(--sans)' }} />
                      </td>
                      <td>
                        <a href={`/compliance/iso27001?control=${e.requirementId}`}
                          style={{ fontSize:11, color:'#38BDF8', textDecoration:'none' }}>View →</a>
                      </td>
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
