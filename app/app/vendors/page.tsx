'use client'
/**
 * /vendors — Vendor management page
 * List all vendors, invite new ones, see registration/risk status.
 */
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Nav from '@/components/Nav'

const CATEGORIES = ['general','cloud','saas','infrastructure','professional_services','data_processor','other']
const STATUS_COLORS: Record<string,string> = {
  invited: '#FDE68A', registered: '#86EFAC', active: '#38BDF8', inactive: '#94A3B8', removed: '#F87171'
}

export default function VendorsPage() {
  const [vendors,   setVendors]   = useState<any[]>([])
  const [loading,   setLoading]   = useState(true)
  const [showForm,  setShowForm]  = useState(false)
  const [saving,    setSaving]    = useState(false)
  const [inviteUrl, setInviteUrl] = useState<string|null>(null)
  const [error,     setError]     = useState('')
  const [form, setForm] = useState({ name:'', email:'', contactName:'', domain:'', category:'general' })
  const [quota, setQuota] = useState<{ showBanner: boolean; remaining: number; daysUntilExpiry: number } | null>(null)
  const router = useRouter()

  useEffect(() => {
    fetch('/api/vendors').then(r=>r.json()).then(d => {
      setVendors(d.vendors || [])
      setLoading(false)
    })
  }, [])

  useEffect(() => {
    // Personal-account quota expiry banner -- only ever fetched, never assumed;
    // 'applies: false' for enterprise/org accounts means nothing renders.
    fetch('/api/questionnaire/quota').then(r => r.json()).then(d => {
      if (d.applies && d.showBanner) setQuota(d)
    }).catch(() => {})
  }, [])

  const invite = async () => {
    if (!form.name.trim() || !form.email.trim()) { setError('Name and email required'); return }
    setSaving(true); setError('')
    const res  = await fetch('/api/vendors', {
      method: 'POST',
      headers: {'Content-Type':'application/json'},
      body: JSON.stringify(form),
    })
    const data = await res.json()
    if (!res.ok) { setError(data.error || 'Failed'); setSaving(false); return }
    setVendors(p => [data.vendor, ...p])
    setInviteUrl(data.inviteUrl)
    setForm({ name:'', email:'', contactName:'', domain:'', category:'general' })
    setSaving(false)
  }

  if (loading) return <div style={{ minHeight:'100vh', background:'var(--bg)', display:'flex', alignItems:'center', justifyContent:'center' }}><span className="spinner"/></div>

  return (
    <div className="layout">
      <Nav />
      <div className="main-area">
        <div className="topbar">
          <span className="topbar-title">Vendors</span>
          <button onClick={() => { setShowForm(true); setInviteUrl(null) }} className="btn btn-primary btn-sm">
            <i className="ti ti-plus" style={{fontSize:13}}/> Invite vendor
          </button>
        </div>
        <div className="page-content">

          {quota && (
            <div style={{ background:'rgba(253,230,138,0.08)', border:'1px solid rgba(253,230,138,0.3)',
              borderRadius:12, padding:'14px 20px', marginBottom:20, display:'flex',
              alignItems:'center', gap:10, fontSize:13, color:'#FDE68A' }}>
              <i className="ti ti-alert-triangle" style={{ fontSize:16, flexShrink:0 }} />
              <span>
                You have {quota.remaining} free vendor assessment{quota.remaining === 1 ? '' : 's'} left
                this quarter, expiring in {quota.daysUntilExpiry} day{quota.daysUntilExpiry === 1 ? '' : 's'}.
                Unused assessments don't carry over to next quarter.
              </span>
            </div>
          )}

          {/* Invite form */}
          {showForm && !inviteUrl && (
            <div style={{ background:'var(--surface)', border:'1px solid var(--border)',
              borderRadius:12, padding:'20px 24px', marginBottom:20 }}>
              <div style={{ fontSize:14, fontWeight:600, marginBottom:16 }}>Invite a vendor</div>
              {error && <div className="alert alert-error" style={{marginBottom:12}}>{error}</div>}
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
                <div className="form-group">
                  <label className="form-label">Company name *</label>
                  <input value={form.name} onChange={e=>setForm(p=>({...p,name:e.target.value}))} placeholder="Acme Corp" />
                </div>
                <div className="form-group">
                  <label className="form-label">Contact email *</label>
                  <input type="email" value={form.email} onChange={e=>setForm(p=>({...p,email:e.target.value}))} placeholder="security@acme.com" />
                </div>
                <div className="form-group">
                  <label className="form-label">Contact name</label>
                  <input value={form.contactName} onChange={e=>setForm(p=>({...p,contactName:e.target.value}))} placeholder="Jane Smith" />
                </div>
                <div className="form-group">
                  <label className="form-label">Domain</label>
                  <input value={form.domain} onChange={e=>setForm(p=>({...p,domain:e.target.value}))} placeholder="acme.com" />
                </div>
                <div className="form-group">
                  <label className="form-label">Category</label>
                  <select value={form.category} onChange={e=>setForm(p=>({...p,category:e.target.value}))}>
                    {CATEGORIES.map(c=><option key={c} value={c}>{c.replace('_',' ')}</option>)}
                  </select>
                </div>
              </div>
              <div style={{ display:'flex', gap:8, marginTop:8 }}>
                <button onClick={invite} disabled={saving} className="btn btn-primary">
                  {saving ? <><span className="spinner" style={{width:14,height:14}}/> Sending…</> : 'Send invite'}
                </button>
                <button onClick={() => setShowForm(false)} className="btn btn-outline">Cancel</button>
              </div>
            </div>
          )}

          {/* Invite link display */}
          {inviteUrl && (
            <div style={{ background:'rgba(134,239,172,0.08)', border:'1px solid rgba(134,239,172,0.25)',
              borderRadius:12, padding:'16px 20px', marginBottom:20 }}>
              <div style={{ fontSize:13, fontWeight:600, color:'#86EFAC', marginBottom:8 }}>
                <i className="ti ti-circle-check" style={{marginRight:8}}/>Vendor invited — share this link:
              </div>
              <div style={{ display:'flex', gap:8, alignItems:'center' }}>
                <code style={{ flex:1, fontSize:12, background:'rgba(255,255,255,0.05)',
                  padding:'8px 12px', borderRadius:6, wordBreak:'break-all' }}>{inviteUrl}</code>
                <button onClick={() => { navigator.clipboard.writeText(inviteUrl); }}
                  className="btn btn-outline btn-sm">
                  <i className="ti ti-copy" style={{fontSize:12}}/> Copy
                </button>
              </div>
              <button onClick={() => { setInviteUrl(null); setShowForm(false) }}
                style={{ marginTop:10, background:'transparent', border:'none', color:'var(--muted)',
                  cursor:'pointer', fontSize:12, fontFamily:'inherit' }}>
                Dismiss
              </button>
            </div>
          )}

          {/* Vendors table */}
          {vendors.length === 0 ? (
            <div style={{ textAlign:'center', padding:'60px 24px', color:'var(--muted)' }}>
              <i className="ti ti-building-store" style={{fontSize:40, display:'block', marginBottom:12}}/>
              <div style={{ fontSize:14, fontWeight:600, marginBottom:8 }}>No vendors yet</div>
              <p style={{ fontSize:13, lineHeight:1.65 }}>Invite your first vendor to start managing third-party security.</p>
            </div>
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Vendor</th>
                    <th>Category</th>
                    <th>Status</th>
                    <th>Risk score</th>
                    <th>Assessments</th>
                    <th>Invited</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {vendors.map((v:any) => (
                    <tr key={v._id}>
                      <td>
                        <div style={{ fontWeight:500, fontSize:13 }}>{v.name}</div>
                        <div style={{ fontSize:11, color:'var(--muted)' }}>{v.email}</div>
                      </td>
                      <td style={{ fontSize:12, color:'var(--muted)' }}>{v.category?.replace('_',' ')}</td>
                      <td>
                        <span style={{ fontSize:11, fontWeight:600, padding:'2px 8px', borderRadius:4,
                          background:`${STATUS_COLORS[v.status]}18`, color:STATUS_COLORS[v.status] }}>
                          {v.status}
                        </span>
                      </td>
                      <td>
                        {v.riskScore != null
                          ? <span style={{ fontWeight:700, color: v.riskScore > 70 ? '#F87171' : v.riskScore > 40 ? '#FDE68A' : '#86EFAC' }}>{v.riskScore}</span>
                          : <span style={{ color:'var(--muted)', fontSize:12 }}>—</span>}
                      </td>
                      <td style={{ fontSize:12, color:'var(--muted)' }}>{v.questionnaireIds?.length || 0}</td>
                      <td style={{ fontSize:12, color:'var(--muted)' }}>
                        {new Date(v.createdAt).toLocaleDateString('en-GB')}
                      </td>
                      <td>
                        <button onClick={() => router.push(`/questionnaire/new?vendorId=${v._id}`)}
                          className="btn btn-outline btn-sm">
                          Send assessment
                        </button>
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
