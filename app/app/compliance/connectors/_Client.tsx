'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Nav from '@/components/Nav'

// Which controls each connector auto-collects evidence for
const CONNECTOR_CONTROL_MAP: Record<string, { label:string; controls:string[] }> = {
  aws:         { label:'Amazon Web Services',   controls:['cc6.1','cc6.7','cc7.1','cc8.1'] },
  azure:       { label:'Microsoft Azure',       controls:['cc6.1','cc6.7','cc7.1'] },
  gcp:         { label:'Google Cloud',          controls:['cc6.1','cc6.7','cc7.1'] },
  github:      { label:'GitHub',               controls:['cc6.4','cc8.1','cc7.1'] },
  okta:        { label:'Okta',                 controls:['cc6.3','cc6.5','cc6.6'] },
  entra:       { label:'Microsoft Entra',      controls:['cc6.3','cc6.5','cc6.6'] },
  crowdstrike: { label:'CrowdStrike',          controls:['cc6.8','cc7.2'] },
  jamf:        { label:'Jamf Pro',             controls:['cc6.8','cc1.5'] },
  jira:        { label:'Jira',                 controls:['cc8.1','cc4.2'] },
}

export default function ConnectorsPage() {
  const [orgId,      setOrgId]      = useState('')
  const [connected,  setConnected]  = useState<string[]>([])
  const [loading,    setLoading]    = useState(true)
  const [scanning,   setScanning]   = useState<string|null>(null)
  const [scanResults,setScanResults]= useState<Record<string,any>>({})
  const router = useRouter()

  useEffect(() => {
    fetch('https://login.prvis.com/api/auth/session', { credentials:'include' })
      .then(r => r.json())
      .then(d => {
        if (!d?.user) { router.push('https://login.prvis.com/login'); return }
        setOrgId(d.user.orgs?.[0]?.orgId || '')
        setLoading(false)
        // Load connected connectors from account app
        fetch('https://login.prvis.com/api/connectors', { credentials:'include' })
          .then(r => r.json())
          .then(d => setConnected((d.connectors||[]).map((c:any)=>c.type)))
          .catch(()=>{})
      })
  }, [])

  const runScan = async (connectorId: string) => {
    setScanning(connectorId)
    // Trigger evidence collection for this connector
    const res  = await fetch('/api/compliance/scan', {
      method:'POST', headers:{'Content-Type':'application/json'},
      body: JSON.stringify({ orgId, connectorId, frameworkId:'soc2' })
    })
    const data = await res.json()
    setScanResults(p => ({...p, [connectorId]: data}))
    setScanning(null)
  }

  if (loading) return <div style={{ minHeight:'100vh', background:'var(--bg)', display:'flex', alignItems:'center', justifyContent:'center' }}><span className="spinner" /></div>

  return (
    <div className="layout">
      <Nav />
      <div className="main-area">
        <div className="topbar">
          <span className="topbar-title">Connected systems</span>
          <div className="topbar-right">
            <a href="https://account.prvis.com/connectors" className="btn btn-outline btn-sm" target="_blank">
              Manage connectors →
            </a>
          </div>
        </div>
        <div className="page-content">
          <p style={{ fontSize:13, color:'var(--muted)', marginBottom:20, lineHeight:1.65, maxWidth:600 }}>
            Connected systems collect evidence for your compliance controls automatically. Each scan pulls the current configuration and updates control status in real time.
          </p>

          <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
            {Object.entries(CONNECTOR_CONTROL_MAP).map(([id, { label, controls }]) => {
              const isConnected = connected.includes(id)
              const result      = scanResults[id]
              return (
                <div key={id} style={{ background:'var(--surface)', border:'1px solid var(--border)',
                  borderRadius:10, padding:'16px 20px' }}>
                  <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:10 }}>
                    <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                      <div style={{ width:8, height:8, borderRadius:'50%',
                        background: isConnected ? '#86EFAC' : 'rgba(255,255,255,0.2)' }} />
                      <span style={{ fontSize:14, fontWeight:600, color:'var(--text)' }}>{label}</span>
                      {isConnected
                        ? <span className="badge badge-live">Connected</span>
                        : <span className="badge badge-pending">Not connected</span>}
                    </div>
                    {isConnected ? (
                      <button onClick={() => runScan(id)} disabled={scanning === id}
                        className="btn btn-outline btn-sm">
                        {scanning === id ? <><span className="spinner" style={{width:12,height:12}}/> Scanning…</> : 'Run scan'}
                      </button>
                    ) : (
                      <a href="https://account.prvis.com/connectors" target="_blank"
                        className="btn btn-primary btn-sm">Connect →</a>
                    )}
                  </div>

                  {/* Controls this connector covers */}
                  <div style={{ display:'flex', gap:6, flexWrap:'wrap', marginBottom: result ? 10 : 0 }}>
                    <span style={{ fontSize:10, color:'var(--muted)', marginRight:4 }}>Auto-collects:</span>
                    {controls.map(c => (
                      <span key={c} style={{ fontSize:10, fontWeight:700, color:'var(--sky)',
                        background:'rgba(56,189,248,0.08)', padding:'2px 6px', borderRadius:3,
                        fontFamily:'var(--mono)' }}>{c.toUpperCase()}</span>
                    ))}
                  </div>

                  {/* Scan results */}
                  {result && (
                    <div style={{ background:'rgba(255,255,255,0.04)', borderRadius:6,
                      padding:'10px 12px', fontSize:12 }}>
                      {result.findings?.map((f: any, i: number) => (
                        <div key={i} style={{ display:'flex', alignItems:'center', gap:8, padding:'4px 0',
                          borderBottom:'1px solid rgba(255,255,255,0.04)' }}>
                          <i className={`ti ${f.pass?'ti-check':'ti-x'}`}
                            style={{ color:f.pass?'#86EFAC':'#F87171', fontSize:13, flexShrink:0 }} />
                          <span style={{ color:'var(--text)' }}>{f.control}</span>
                          <span style={{ color:'var(--muted)', fontSize:11 }}>— {f.message}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
