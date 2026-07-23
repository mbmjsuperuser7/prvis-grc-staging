'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Nav from '@/components/Nav'

type Tab = 'members' | 'invite' | 'policies'

export default function TeamPage() {
  const [session, setSession] = useState<any>(null)
  const [status, setStatus] = useState('loading')
  useEffect(() => {
    fetch('https://login.prvis.com/api/auth/session', { credentials: 'include' })
      .then(r => r.json())
      .then(d => { setSession(d); setStatus(d?.user ? 'authenticated' : 'unauthenticated') })
      .catch(() => setStatus('unauthenticated'))
  }, [])
  const router = useRouter()
  const [tab, setTab]           = useState<Tab>('members')
  const [members, setMembers]   = useState<any[]>([])
  const [policies, setPolicies] = useState<any[]>([])
  const [loading, setLoading]   = useState(true)

  // Invite form
  const [inviteEmail, setInviteEmail]   = useState('')
  const [inviteRole, setInviteRole]     = useState('member')
  const [inviteMsg, setInviteMsg]       = useState('')
  const [inviteLink, setInviteLink]     = useState('')
  const [inviteSaving, setInviteSaving] = useState(false)
  const [inviteError, setInviteError]   = useState('')

  // Grant policy form
  const [grantUserId, setGrantUserId]       = useState('')
  const [grantProduct, setGrantProduct]     = useState('grc')
  const [grantActions, setGrantActions]     = useState('read,write')
  const [grantResource, setGrantResource]   = useState('questionnaire')
  const [grantResourceId, setGrantResourceId] = useState('')
  const [grantNotes, setGrantNotes]         = useState('')
  const [grantValidUntil, setGrantValidUntil] = useState('')
  const [grantSaving, setGrantSaving]       = useState(false)
  const [grantMsg, setGrantMsg]             = useState('')

  useEffect(() => {
    if (status === 'unauthenticated') router.push(process.env.NEXT_PUBLIC_LOGIN_URL || 'https://login.prvis.com/login')
  }, [status, router])

  useEffect(() => {
    if (!session) return
    const { orgId, activeOrgId } = session.user as any
  const effectiveOrgId = activeOrgId || orgId
    Promise.all([
      fetch(`/api/admin/policies?orgId=${orgId}`).then(r => r.json()),
    ]).then(([p]) => {
      setPolicies(p.policies || [])
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [session])

  if (!session || loading) return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <span className="spinner" />
    </div>
  )

  const { orgId, activeOrgId } = session.user as any
  const effectiveOrgId = activeOrgId || orgId

  const sendInvite = async () => {
    if (!inviteEmail.trim()) { setInviteError('Email is required'); return }
    setInviteSaving(true); setInviteError(''); setInviteLink('')
    try {
      const res = await fetch('/api/invite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: inviteEmail, role: inviteRole, message: inviteMsg }),
      })
      const d = await res.json()
      if (!res.ok) throw new Error(d.error)
      setInviteLink(d.acceptUrl)
      setInviteEmail(''); setInviteMsg('')
    } catch (e: any) { setInviteError(e.message) }
    finally { setInviteSaving(false) }
  }

  const grantPolicy = async () => {
    if (!grantUserId.trim()) { setGrantMsg('User ID is required'); return }
    setGrantSaving(true); setGrantMsg('')
    try {
      const res = await fetch('/api/admin/policies', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          identityId: grantUserId,
          orgId,
          product:    grantProduct,
          actions:    grantActions.split(',').map(s => s.trim()),
          resource:   grantResource,
          resourceId: grantResourceId || null,
          conditions: { validUntil: grantValidUntil || null },
          notes:      grantNotes,
        }),
      })
      const d = await res.json()
      if (!res.ok) throw new Error(d.error)
      setGrantMsg('Policy granted successfully')
      // Reload policies
      fetch(`/api/admin/policies?orgId=${orgId}`).then(r => r.json()).then(p => setPolicies(p.policies || []))
    } catch (e: any) { setGrantMsg(`Error: ${e.message}`) }
    finally { setGrantSaving(false) }
  }

  const revokePolicy = async (policyId: string) => {
    if (!confirm('Revoke this policy? The user will immediately lose this access.')) return
    await fetch('/api/admin/policies', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ policyId, targetOrgId: orgId }),
    })
    setPolicies(p => p.filter((x: any) => x._id !== policyId))
  }

  return (
    <>
      <Nav />
      <div style={{ minHeight: '100vh', background: 'var(--bg)', paddingTop: 64 }}>
        <div style={{ maxWidth: 1080, margin: '0 auto', padding: '48px 2rem' }}>
          <div className="page-label">Settings</div>
          <h1 className="page-title">Team & access</h1>
          <p className="page-sub" style={{ marginBottom: 32 }}>Invite team members, assign access to engagements, and manage permissions.</p>

          {/* Tabs */}
          <div style={{ display: 'flex', gap: 1, background: 'var(--border)', borderRadius: 10, overflow: 'hidden', width: 'fit-content', marginBottom: 32 }}>
            {(['members', 'invite', 'policies'] as Tab[]).map(t => (
              <button key={t} onClick={() => setTab(t)} style={{
                padding: '10px 24px', border: 'none', cursor: 'pointer', fontFamily: 'inherit', fontSize: 13,
                background: tab === t ? 'var(--surface)' : 'var(--bg2)',
                color: tab === t ? '#fff' : 'var(--muted)',
                fontWeight: tab === t ? 600 : 400,
                textTransform: 'capitalize',
              }}>{t}</button>
            ))}
          </div>

          {/* INVITE TAB */}
          {tab === 'invite' && (
            <div style={{ maxWidth: 520 }}>
              <div className="card">
                <div style={{ fontWeight: 600, color: '#fff', marginBottom: 4, fontSize: 15 }}>Invite a team member</div>
                <p style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 20, lineHeight: 1.65 }}>
                  They'll receive a link to join your organisation. The link expires in 7 days.
                </p>
                <div className="form-group">
                  <label className="form-label">Work email *</label>
                  <input placeholder="colleague@company.com" value={inviteEmail} onChange={e => setInviteEmail(e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">Role</label>
                  <select value={inviteRole} onChange={e => setInviteRole(e.target.value)}>
                    <option value="member">Member — access granted explicitly</option>
                    <option value="org_admin">Org Admin — full organisation access</option>
                  </select>
                  <span className="form-hint">You can refine their access on the Policies tab after they join.</span>
                </div>
                <div className="form-group">
                  <label className="form-label">Personal message <span style={{ color: 'var(--muted)', fontWeight: 300 }}>(optional)</span></label>
                  <textarea rows={2} placeholder="Hey, joining you on the ISO 27001 project…" value={inviteMsg} onChange={e => setInviteMsg(e.target.value)} />
                </div>
                {inviteError && <div className="alert alert-error">{inviteError}</div>}
                <button className="btn btn-primary" onClick={sendInvite} disabled={inviteSaving} style={{ width: '100%', justifyContent: 'center' }}>
                  {inviteSaving ? 'Generating link…' : 'Generate invite link'}
                </button>
                {inviteLink && (
                  <div style={{ marginTop: 20 }}>
                    <div className="alert alert-success" style={{ marginBottom: 12 }}>Invite link generated. Share this with your team member.</div>
                    <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 8, padding: '10px 14px', fontSize: 12, fontFamily: 'var(--mono)', color: 'var(--accent)', wordBreak: 'break-all', marginBottom: 10 }}>
                      {inviteLink}
                    </div>
                    <button className="btn btn-sm btn-outline" onClick={() => navigator.clipboard?.writeText(inviteLink)}>Copy link</button>
                    <p style={{ fontSize: 11, color: 'var(--dim)', marginTop: 10 }}>
                      Note: In production this will be emailed automatically. For now, share this link directly with your colleague.
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* POLICIES TAB */}
          {tab === 'policies' && (
            <div>
              {/* Grant new policy */}
              <div className="card" style={{ marginBottom: 24 }}>
                <div style={{ fontWeight: 600, color: '#fff', marginBottom: 4, fontSize: 15 }}>Grant a policy</div>
                <p style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 20, lineHeight: 1.65 }}>
                  Assign specific access to a user. Use the user ID from their profile or from the policies list below.
                </p>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  <div className="form-group">
                    <label className="form-label">User ID *</label>
                    <input placeholder="01HX…" value={grantUserId} onChange={e => setGrantUserId(e.target.value)} style={{ fontFamily: 'var(--mono)', fontSize: 13 }} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Product</label>
                    <select value={grantProduct} onChange={e => setGrantProduct(e.target.value)}>
                      <option value="grc">GRC</option>
                      <option value="*">All products</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Actions <span className="form-hint">(comma-separated)</span></label>
                    <input placeholder="read,write,submit" value={grantActions} onChange={e => setGrantActions(e.target.value)} style={{ fontFamily: 'var(--mono)', fontSize: 13 }} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Resource</label>
                    <select value={grantResource} onChange={e => setGrantResource(e.target.value)}>
                      <option value="*">All resources</option>
                      <option value="questionnaire">Questionnaire</option>
                      <option value="document">Document</option>
                      <option value="template">Template</option>
                      <option value="risk_register">Risk Register</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Resource ID <span style={{ color: 'var(--muted)', fontWeight: 300 }}>(optional — leave blank for all)</span></label>
                    <input placeholder="01HX… specific resource" value={grantResourceId} onChange={e => setGrantResourceId(e.target.value)} style={{ fontFamily: 'var(--mono)', fontSize: 13 }} />
                    <span className="form-hint">Set this to restrict access to one specific questionnaire, document, etc.</span>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Valid until <span style={{ color: 'var(--muted)', fontWeight: 300 }}>(optional)</span></label>
                    <input type="date" value={grantValidUntil} onChange={e => setGrantValidUntil(e.target.value)} />
                  </div>
                  <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                    <label className="form-label">Notes</label>
                    <input placeholder="ISO 27001 engagement Q2 2026" value={grantNotes} onChange={e => setGrantNotes(e.target.value)} />
                  </div>
                </div>
                {grantMsg && <div className={`alert ${grantMsg.startsWith('Error') ? 'alert-error' : 'alert-success'}`}>{grantMsg}</div>}
                <button className="btn btn-primary" onClick={grantPolicy} disabled={grantSaving}>
                  {grantSaving ? 'Granting…' : 'Grant policy'}
                </button>
              </div>

              {/* Active policies */}
              {policies.length === 0 ? (
                <div className="card" style={{ textAlign: 'center', padding: '40px 24px' }}>
                  <p style={{ color: 'var(--muted)' }}>No policies in this organisation yet.</p>
                </div>
              ) : (
                <div className="table-wrap">
                  <table className="table">
                    <thead>
                      <tr><th>User ID</th><th>Product</th><th>Actions</th><th>Resource</th><th>Expires</th><th>Notes</th><th></th></tr>
                    </thead>
                    <tbody>
                      {policies.map((p: any) => (
                        <tr key={p._id}>
                          <td style={{ fontFamily: 'var(--mono)', fontSize: 12 }}>{p.identityId}</td>
                          <td><span className="badge badge-live">{p.product}</span></td>
                          <td style={{ fontSize: 12, color: 'var(--muted)' }}>{Array.isArray(p.actions) ? p.actions.join(', ') : p.actions}</td>
                          <td style={{ fontSize: 13 }}>{p.resource}{p.resourceId ? <span style={{ fontSize: 11, color: 'var(--dim)', display: 'block' }}>{p.resourceId}</span> : null}</td>
                          <td style={{ fontSize: 12, color: 'var(--muted)' }}>{p.conditions?.validUntil ? new Date(p.conditions.validUntil).toLocaleDateString('en-GB') : '—'}</td>
                          <td style={{ fontSize: 12, color: 'var(--muted)' }}>{p.notes || '—'}</td>
                          <td><button className="btn btn-sm btn-danger" onClick={() => revokePolicy(p._id)}>Revoke</button></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* MEMBERS TAB */}
          {tab === 'members' && (
            <div>
              <div className="alert alert-info" style={{ marginBottom: 20 }}>
                Member list is derived from active policies. Use the <strong>Invite</strong> tab to add new members and <strong>Policies</strong> to manage their access.
              </div>
              {policies.length === 0 ? (
                <div className="card" style={{ textAlign: 'center', padding: '40px 24px' }}>
                  <div style={{ fontSize: 36, marginBottom: 12 }}>👥</div>
                  <p style={{ color: 'var(--muted)', marginBottom: 16 }}>No team members yet.</p>
                  <button className="btn btn-primary" onClick={() => setTab('invite')}>Invite first member →</button>
                </div>
              ) : (
                <div className="table-wrap">
                  <table className="table">
                    <thead>
                      <tr><th>User ID</th><th>Access level</th><th>Products</th><th>Granted</th></tr>
                    </thead>
                    <tbody>
                      {/* Deduplicate by identityId */}
                      {Array.from(new Map(policies.map((p: any) => [p.identityId, p])).values()).map((p: any) => (
                        <tr key={p.identityId}>
                          <td style={{ fontFamily: 'var(--mono)', fontSize: 12 }}>{p.identityId}</td>
                          <td>
                            {p.product === '*' && p.actions?.includes('*')
                              ? <span className="badge badge-live">Full access</span>
                              : <span className="badge badge-pending">Scoped access</span>}
                          </td>
                          <td style={{ fontSize: 13, color: 'var(--muted)' }}>{p.product}</td>
                          <td style={{ fontSize: 12, color: 'var(--muted)' }}>{new Date(p.grantedAt).toLocaleDateString('en-GB')}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  )
}
