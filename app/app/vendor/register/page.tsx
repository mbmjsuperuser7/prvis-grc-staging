'use client'
import { Suspense } from 'react'
import { useState, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'

const SIZES = ['1-10','11-50','51-200','201-500','501-1000','1000+']
const CERTS = ['ISO 27001','SOC 2 Type II','SOC 2 Type I','PCI DSS','HIPAA','GDPR','NIST CSF','CSA STAR','FedRAMP']

function VendorRegisterInner() {
  const params      = useSearchParams()
  const token       = params.get('token') || ''
  const [vendor,     setVendor]     = useState<any>(null)
  const [loading,    setLoading]    = useState(true)
  const [error,      setError]      = useState('')
  const [done,       setDone]       = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [form, setForm] = useState({
    contactName: '', phone: '', address: '', website: '',
    companySize: '1-10', certifications: [] as string[]
  })

  useEffect(() => {
    if (!token) { setError('No invite token provided.'); setLoading(false); return }
    fetch(`/api/vendor/register?token=${token}`)
      .then(r => r.json())
      .then(d => {
        if (!d.ok) setError(d.error || 'Invalid invite link')
        else setVendor(d.vendor)
        setLoading(false)
      })
  }, [token])

  const toggleCert = (cert: string) => {
    setForm(p => ({
      ...p,
      certifications: p.certifications.includes(cert)
        ? p.certifications.filter((c: string) => c !== cert)
        : [...p.certifications, cert]
    }))
  }

  const submit = async () => {
    if (!form.contactName.trim()) { setError('Contact name is required'); return }
    setSubmitting(true); setError('')
    const res  = await fetch('/api/vendor/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token, ...form }),
    })
    const data = await res.json()
    if (data.ok) setDone(true)
    else setError(data.error || 'Registration failed')
    setSubmitting(false)
  }

  if (loading) return (
    <div style={{ minHeight:'100vh', background:'#08090A', display:'flex', alignItems:'center', justifyContent:'center' }}>
      <span className="spinner" />
    </div>
  )

  return (
    <div style={{ minHeight:'100vh', background:'#08090A', fontFamily:'system-ui,sans-serif', color:'#F1F5F9' }}>
      <div style={{ maxWidth:520, margin:'0 auto', padding:'60px 24px' }}>
        <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:40 }}>
          <div style={{ width:36, height:36, borderRadius:10, background:'linear-gradient(135deg,#38BDF8,#86EFAC)',
            display:'flex', alignItems:'center', justifyContent:'center' }}>
            <span style={{ fontSize:18 }}>🛡</span>
          </div>
          <span style={{ fontSize:16, fontWeight:700 }}>PRVIS</span>
        </div>

        {error && !vendor && (
          <div style={{ background:'rgba(248,113,113,0.1)', border:'1px solid rgba(248,113,113,0.3)',
            borderRadius:10, padding:'20px 24px', textAlign:'center' }}>
            <div style={{ fontSize:32, marginBottom:12 }}>🔗</div>
            <div style={{ fontSize:15, fontWeight:600, marginBottom:8 }}>Invalid invite link</div>
            <p style={{ fontSize:13, color:'#94A3B8' }}>{error}</p>
          </div>
        )}

        {done && (
          <div style={{ background:'rgba(134,239,172,0.08)', border:'1px solid rgba(134,239,172,0.25)',
            borderRadius:10, padding:'32px 24px', textAlign:'center' }}>
            <div style={{ fontSize:40, marginBottom:16 }}>✅</div>
            <div style={{ fontSize:18, fontWeight:700, marginBottom:8 }}>Registration complete</div>
            <p style={{ fontSize:13, color:'#94A3B8', lineHeight:1.65 }}>
              Your vendor profile has been set up with {vendor?.name}. You may now receive security questionnaires.
            </p>
          </div>
        )}

        {vendor && !done && (
          <>
            <div style={{ marginBottom:32 }}>
              <h1 style={{ fontSize:22, fontWeight:700, marginBottom:8 }}>Welcome from {vendor.name}</h1>
              <p style={{ fontSize:14, color:'#94A3B8', lineHeight:1.65 }}>
                You've been invited to register as a vendor. Complete your profile below.
              </p>
            </div>

            {error && (
              <div style={{ background:'rgba(248,113,113,0.1)', border:'1px solid rgba(248,113,113,0.3)',
                borderRadius:8, padding:'10px 14px', marginBottom:16, fontSize:13, color:'#FCA5A5' }}>
                {error}
              </div>
            )}

            <div style={{ background:'#0D0E10', border:'1px solid rgba(255,255,255,0.08)', borderRadius:12, padding:'24px 28px' }}>
              {[
                { key:'contactName', label:'Contact name *', type:'text', ph:'Your full name' },
                { key:'phone',       label:'Phone (optional)', type:'tel', ph:'+1 555 000 0000' },
                { key:'address',     label:'Business address (optional)', type:'text', ph:'123 Main St, City' },
                { key:'website',     label:'Website (optional)', type:'url', ph:'https://yourcompany.com' },
              ].map(f => (
                <div key={f.key} style={{ marginBottom:14 }}>
                  <label style={{ fontSize:12, fontWeight:600, color:'#94A3B8', display:'block', marginBottom:6 }}>{f.label}</label>
                  <input type={f.type} value={(form as any)[f.key]}
                    onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))}
                    placeholder={f.ph}
                    style={{ width:'100%', background:'rgba(255,255,255,0.05)', border:'1px solid rgba(255,255,255,0.1)',
                      borderRadius:7, padding:'9px 12px', color:'#F1F5F9', fontSize:13, outline:'none', boxSizing:'border-box' }} />
                </div>
              ))}

              <div style={{ marginBottom:14 }}>
                <label style={{ fontSize:12, fontWeight:600, color:'#94A3B8', display:'block', marginBottom:6 }}>Company size</label>
                <select value={form.companySize} onChange={e => setForm(p => ({...p,companySize:e.target.value}))}
                  style={{ width:'100%', background:'rgba(255,255,255,0.05)', border:'1px solid rgba(255,255,255,0.1)',
                    borderRadius:7, padding:'9px 12px', color:'#F1F5F9', fontSize:13, outline:'none' }}>
                  {SIZES.map(s => <option key={s} value={s}>{s} employees</option>)}
                </select>
              </div>

              <div style={{ marginBottom:24 }}>
                <label style={{ fontSize:12, fontWeight:600, color:'#94A3B8', display:'block', marginBottom:10 }}>
                  Security certifications held
                </label>
                <div style={{ display:'flex', flexWrap:'wrap', gap:8 }}>
                  {CERTS.map(cert => (
                    <button key={cert} onClick={() => toggleCert(cert)}
                      style={{ padding:'5px 12px', borderRadius:6, fontSize:12, fontFamily:'inherit',
                        border:`1px solid ${form.certifications.includes(cert)?'#38BDF8':'rgba(255,255,255,0.1)'}`,
                        background: form.certifications.includes(cert)?'rgba(56,189,248,0.1)':'transparent',
                        color: form.certifications.includes(cert)?'#38BDF8':'#94A3B8', cursor:'pointer' }}>
                      {cert}
                    </button>
                  ))}
                </div>
              </div>

              <button onClick={submit} disabled={submitting}
                style={{ width:'100%', padding:'11px', borderRadius:8, border:'none',
                  background: submitting ? '#1E293B' : '#38BDF8',
                  color: submitting ? '#64748B' : '#08090A',
                  fontSize:14, fontWeight:700, cursor: submitting ? 'default' : 'pointer' }}>
                {submitting ? 'Submitting…' : 'Complete registration'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default function VendorRegisterPage() {
  return (
    <Suspense fallback={
      <div style={{ minHeight:'100vh', background:'#08090A', display:'flex', alignItems:'center', justifyContent:'center' }}>
        <span className="spinner" />
      </div>
    }>
      <VendorRegisterInner />
    </Suspense>
  )
}
