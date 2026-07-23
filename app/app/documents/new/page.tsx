'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Nav from '@/components/Nav'

const DOC_TYPES = [
  { id:'risk-assessment',    label:'Risk Assessment',            icon:'ti-chart-bar',      color:'#F87171' },
  { id:'vendor-report',      label:'Vendor Assessment Report',   icon:'ti-search',         color:'#38BDF8' },
  { id:'nis2-readiness',     label:'NIS2 Readiness Report',      icon:'ti-certificate',    color:'#86EFAC' },
  { id:'iso27001-evidence',  label:'ISO 27001 Evidence Pack',    icon:'ti-shield-check',   color:'#FDE68A' },
  { id:'security-policy',    label:'Security Policy',            icon:'ti-lock',           color:'#C4B5FD' },
  { id:'custom',             label:'Custom Document',            icon:'ti-file-plus',      color:'rgba(255,255,255,0.4)' },
]

export default function NewDocumentPage() {
  const [step,     setStep]     = useState<'type'|'edit'>('type')
  const [docType,  setDocType]  = useState('')
  const [title,    setTitle]    = useState('')
  const [content,  setContent]  = useState('')
  const [saving,   setSaving]   = useState(false)
  const [error,    setError]    = useState('')
  const router = useRouter()

  const create = async () => {
    if (!title.trim()) { setError('Document title is required'); return }
    setSaving(true); setError('')
    try {
      const res  = await fetch('/api/documents', {
        method:'POST', headers:{'Content-Type':'application/json'}, credentials:'include',
        body: JSON.stringify({ title, content, type: docType })
      })
      const data = await res.json()
      if (!res.ok) { setError(data.error || 'Failed'); return }
      router.push(`/documents/${data.id}`)
    } catch { setError('Something went wrong') }
    setSaving(false)
  }

  return (
    <div className="layout">
      <Nav />
      <div className="main-area">
        <div className="topbar">
          <div style={{ display:'flex', alignItems:'center', gap:10 }}>
            <button onClick={() => step==='edit' ? setStep('type') : router.push('/documents')}
              className="btn btn-outline btn-sm">← Back</button>
            <span className="topbar-title">
              {step==='type' ? 'New document' : title || 'New document'}
            </span>
          </div>
          {step==='edit' && (
            <div className="topbar-right">
              <button onClick={create} disabled={saving} className="btn btn-primary">
                {saving ? <><span className="spinner" style={{ width:14,height:14 }} /> Saving…</> : 'Save document'}
              </button>
            </div>
          )}
        </div>

        <div className="page-content">
          {error && <div className="alert alert-error" style={{ marginBottom:16 }}>{error}</div>}

          {/* Step 1 — Choose type */}
          {step==='type' && (
            <>
              <div style={{ marginBottom:24 }}>
                <h1 className="page-title">What are you creating?</h1>
                <p className="page-sub">Choose a document type to get started with the right structure.</p>
              </div>
              <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(240px,1fr))', gap:8 }}>
                {DOC_TYPES.map(t => (
                  <div key={t.id} onClick={() => { setDocType(t.id); setStep('edit') }}
                    style={{ background:'var(--surface)', border:'1px solid var(--border)',
                      borderRadius:10, padding:'18px 20px', cursor:'pointer', transition:'border-color 0.12s' }}
                    onMouseEnter={e => (e.currentTarget as HTMLElement).style.borderColor=t.color}
                    onMouseLeave={e => (e.currentTarget as HTMLElement).style.borderColor='var(--border)'}>
                    <i className={`ti ${t.icon}`} style={{ fontSize:22, color:t.color, marginBottom:10, display:'block' }} />
                    <div style={{ fontSize:13, fontWeight:600, color:'var(--text)' }}>{t.label}</div>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* Step 2 — Edit */}
          {step==='edit' && (
            <div style={{ maxWidth:760 }}>
              <div className="form-group" style={{ marginBottom:16 }}>
                <label className="form-label">Document title</label>
                <input type="text" value={title} onChange={e => setTitle(e.target.value)}
                  placeholder="e.g. Acme Corp — Vendor Risk Assessment Q1 2026"
                  style={{ fontSize:16, fontWeight:500, padding:'11px 14px' }} autoFocus />
              </div>
              <div className="form-group">
                <label className="form-label" style={{ display:'flex', justifyContent:'space-between' }}>
                  <span>Content</span>
                  <span style={{ fontSize:10, color:'var(--muted)', fontWeight:400 }}>Markdown supported</span>
                </label>
                <textarea value={content} onChange={e => setContent(e.target.value)}
                  placeholder="Start writing your document…"
                  style={{ minHeight:480, fontFamily:'var(--mono)', fontSize:13, lineHeight:1.8 }} />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
