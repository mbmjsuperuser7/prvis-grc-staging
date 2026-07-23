'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Nav from '@/components/Nav'

export default function PersonnelPage() {
  const [session,    setSession]    = useState<any>(null)
  const [personnel,  setPersonnel]  = useState<any[]>([])
  const [policies,   setPolicies]   = useState<any[]>([])
  const [loading,    setLoading]    = useState(true)
  const [inviteEmail,setInviteEmail]= useState('')
  const [sending,    setSending]    = useState(false)
  const router = useRouter()

  useEffect(() => {
    fetch('https://login.prvis.com/api/auth/session', { credentials:'include' })
      .then(r=>r.json())
      .then(d => {
        if (!d?.user) { router.push('https://login.prvis.com/login'); return }
        setSession(d); setLoading(false)
        const orgId = d.user.orgs?.[0]?.orgId
        if (orgId) {
          fetch(`https://login.prvis.com/api/team/members`, { credentials:'include' })
            .then(r=>r.json()).then(d=>setPersonnel(d.members||[])).catch(()=>{})
          fetch(`/api/compliance/policies?orgId=${orgId}`)
            .then(r=>r.json()).then(d=>setPolicies(d.policies||[])).catch(()=>{})
        }
      })
  }, [])

  const sendPolicyReview = async (policyId: string) => {
    setSending(true)
    await fetch('/api/compliance/policies/distribute', {
      method:'POST', headers:{'Content-Type':'application/json'}, credentials:'include',
      body: JSON.stringify({ policyId, orgId: session?.user?.orgs?.[0]?.orgId })
    })
    setSending(false)
    alert('Policy acknowledgement requests sent to all team members.')
  }

  if (loading) return <div style={{ minHeight:'100vh', background:'var(--bg)', display:'flex', alignItems:'center', justifyContent:'center' }}><span className="spinner"/></div>

  const orgId = session?.user?.orgs?.[0]?.orgId

  return (
    <div className="layout">
      <Nav />
      <div className="main-area">
        <div className="topbar">
          <span className="topbar-title">Personnel compliance</span>
        </div>
        <div className="page-content">

          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:20 }}>

            {/* Personnel list with compliance status */}
            <div>
              <div style={{ fontSize:12, fontWeight:600, color:'var(--muted)', marginBottom:12 }}>
                Team members ({personnel.length})
              </div>
              <div className="table-wrap">
                <table className="table">
                  <thead><tr><th>Name</th><th>Role</th><th>MFA</th><th>Policies</th><th>Training</th></tr></thead>
                  <tbody>
                    {personnel.length === 0 ? (
                      <tr><td colSpan={5} style={{ textAlign:'center', color:'var(--muted)', padding:20 }}>
                        No team members. <a href="https://account.prvis.com/team" style={{ color:'var(--sky)' }}>Invite team →</a>
                      </td></tr>
                    ) : personnel.map((p:any) => (
                      <tr key={p.userId}>
                        <td style={{ fontWeight:500 }}>{p.name||'—'}</td>
                        <td><span className="badge badge-lavender">{p.role}</span></td>
                        <td>
                          {p.mfaEnrolled
                            ? <i className="ti ti-check" style={{ color:'#86EFAC' }} />
                            : <i className="ti ti-x" style={{ color:'#F87171' }} />}
                        </td>
                        <td>
                          <span style={{ fontSize:11, color: p.policiesAccepted ? '#86EFAC' : '#FDE68A' }}>
                            {p.policiesAccepted ? 'Accepted' : 'Pending'}
                          </span>
                        </td>
                        <td>
                          <span style={{ fontSize:11, color: p.trainingComplete ? '#86EFAC' : 'var(--muted)' }}>
                            {p.trainingComplete ? 'Complete' : '—'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Policy management */}
            <div>
              <div style={{ fontSize:12, fontWeight:600, color:'var(--muted)', marginBottom:12 }}>
                Policies requiring acknowledgement
              </div>
              {policies.length === 0 ? (
                <div style={{ background:'var(--surface)', border:'1px solid var(--border)', borderRadius:8,
                  padding:20, textAlign:'center', color:'var(--muted)', fontSize:13 }}>
                  No policies published yet.{' '}
                  <a href="/compliance/soc2/generate" style={{ color:'var(--sky)' }}>
                    Generate policies →
                  </a>
                </div>
              ) : (
                <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
                  {policies.map((p:any) => (
                    <div key={p._id} style={{ background:'var(--surface)', border:'1px solid var(--border)',
                      borderRadius:8, padding:'12px 16px' }}>
                      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:6 }}>
                        <span style={{ fontSize:13, fontWeight:600, color:'var(--text)' }}>{p.title}</span>
                        <button onClick={() => sendPolicyReview(p._id)} disabled={sending}
                          className="btn btn-outline btn-sm">
                          Request acknowledgement
                        </button>
                      </div>
                      <div style={{ display:'flex', gap:12, fontSize:11, color:'var(--muted)' }}>
                        <span>v{p.version}</span>
                        <span>Published {new Date(p.publishedAt).toLocaleDateString('en-GB')}</span>
                        <span>{p.acknowledgedBy?.length||0} acknowledged</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Device compliance note */}
              <div style={{ background:'rgba(56,189,248,0.06)', border:'1px solid rgba(56,189,248,0.15)',
                borderRadius:8, padding:'12px 16px', marginTop:16 }}>
                <div style={{ fontSize:12, fontWeight:600, color:'#38BDF8', marginBottom:6 }}>Device monitoring</div>
                <p style={{ fontSize:11, color:'rgba(255,255,255,0.5)', lineHeight:1.6, marginBottom:8 }}>
                  Device compliance (encryption, screen lock, antivirus) is collected automatically via your Jamf or CrowdStrike connector.
                </p>
                <a href="/compliance/connectors" style={{ fontSize:11, color:'#38BDF8', textDecoration:'none' }}>
                  Check connector status →
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
