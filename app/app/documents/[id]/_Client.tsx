'use client'
import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Nav from '@/components/Nav'
import Link from 'next/link'

export default function DocumentViewPage() {
  const [session, setSession] = useState<any>(null)
  const [status, setStatus] = useState('loading')
  useEffect(() => {
    fetch('https://login.prvis.com/api/auth/session', { credentials: 'include' })
      .then(r => r.json())
      .then(d => { setSession(d); setStatus(d?.user ? 'authenticated' : 'unauthenticated') })
      .catch(() => setStatus('unauthenticated'))
  }, [])
  const router = useRouter()
  const { id } = useParams<{ id: string }>()
  const [doc, setDoc] = useState<any>(null)
  const [audit, setAudit] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [signing, setSigning] = useState(false)
  const [showAudit, setShowAudit] = useState(false)
  const [shareEmail, setShareEmail] = useState('')
  const [shareLoading, setShareLoading] = useState(false)
  const [shareMsg, setShareMsg] = useState('')

  useEffect(() => {
    if (status === 'unauthenticated') router.push(`${process.env.NEXT_PUBLIC_LOGIN_URL || 'https://login.prvis.com/login'}?callbackUrl=${encodeURIComponent(window.location.href)}`)
  }, [status, router])

  useEffect(() => {
    if (!session || !id) return
    Promise.all([
      fetch(`/api/documents/${id}`).then(r => r.json()),
      fetch(`/api/sign?documentId=${id}`).then(r => r.json()),
    ]).then(([d, a]) => {
      setDoc(d.document)
      setAudit(a.signatures || [])
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [session, id])

  if (!session || loading) return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <span className="spinner" />
    </div>
  )
  if (!doc) return null

  const alreadySigned = audit.some((s: any) => s.signerEmail === session.user?.email)

  const signDocument = async () => {
    setSigning(true)
    try {
      await fetch('/api/sign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ documentId: id }),
      })
      const a = await fetch(`/api/sign?documentId=${id}`).then(r => r.json())
      setAudit(a.signatures || [])
    } catch { alert('Signing failed.') }
    finally { setSigning(false) }
  }

  const shareDocument = async () => {
    if (!shareEmail.trim()) return
    setShareLoading(true)
    setShareMsg('')
    try {
      await fetch('/api/documents', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ documentId: id, shareWith: shareEmail }),
      })
      setShareMsg(`Shared with ${shareEmail}`)
      setShareEmail('')
    } catch { setShareMsg('Failed to share.') }
    finally { setShareLoading(false) }
  }

  return (
    <>
      <Nav />
      <div style={{ minHeight: '100vh', background: 'var(--bg)', paddingTop: 64 }}>
        <div style={{ maxWidth: 900, margin: '0 auto', padding: '32px 2rem' }}>
          <Link href="/documents" style={{ fontSize: 13, color: 'var(--muted)', display: 'inline-flex', alignItems: 'center', gap: 6, marginBottom: 20 }}>← Documents</Link>

          {/* Header */}
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 28, flexWrap: 'wrap', gap: 16 }}>
            <div>
              <h1 className="page-title">{doc.templateTitle}</h1>
              <p className="page-sub">Created {new Date(doc.createdAt).toLocaleDateString('en-GB')} · {audit.length} signature{audit.length !== 1 ? 's' : ''}</p>
            </div>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <a href={`/api/export?id=${id}`} className="btn btn-outline" download>⬇ Download</a>
              {!alreadySigned && (
                <button className="btn btn-primary" onClick={signDocument} disabled={signing}>
                  {signing ? 'Signing…' : '✍️ Sign document'}
                </button>
              )}
            </div>
          </div>

          {/* Sections */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginBottom: 32 }}>
            {doc.sections?.map((sec: any, i: number) => (
              <div key={i} className="card">
                <div style={{ fontFamily: 'var(--mono)', fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: 12 }}>
                  {sec.title}
                </div>
                <pre style={{ fontFamily: 'var(--mono)', fontSize: 13, color: 'var(--text)', lineHeight: 1.75, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                  {sec.content}
                </pre>
              </div>
            ))}
          </div>

          {/* Signatures */}
          {audit.length > 0 && (
            <div className="card" style={{ marginBottom: 16 }}>
              <div style={{ fontWeight: 600, color: '#fff', marginBottom: 14, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                Signatures
                <button className="btn btn-sm btn-outline" onClick={() => setShowAudit(!showAudit)}>
                  {showAudit ? 'Hide' : 'Show'} audit trail
                </button>
              </div>
              {audit.map((sig: any, i: number) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: i < audit.length - 1 ? '1px solid var(--border)' : 'none' }}>
                  <span className="badge badge-live">✓ Signed</span>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 500, color: '#fff' }}>{sig.signerName}</div>
                    <div style={{ fontSize: 12, color: 'var(--muted)' }}>{sig.signerEmail} · {new Date(sig.signedAt).toLocaleString('en-GB')}</div>
                  </div>
                </div>
              ))}
              {showAudit && audit.map((sig: any, i: number) => (
                <div key={`trail-${i}`} style={{ marginTop: 16, padding: '12px', background: 'var(--bg2)', borderRadius: 8 }}>
                  <div style={{ fontSize: 11, fontFamily: 'var(--mono)', color: 'var(--muted)', marginBottom: 8 }}>SHA-256: {sig.documentHash}</div>
                  {sig.auditTrail?.map((ev: any, j: number) => (
                    <div key={j} style={{ fontSize: 12, color: 'var(--muted)', padding: '4px 0' }}>
                      [{new Date(ev.timestamp).toISOString()}] <span style={{ color: 'var(--text)' }}>{ev.event}</span>{ev.detail ? ` — ${ev.detail}` : ''}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          )}

          {/* Share */}
          <div className="card">
            <div style={{ fontWeight: 600, color: '#fff', marginBottom: 4 }}>Share document</div>
            <p style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 14 }}>
              Share with another user in your organisation or with an auditor.
            </p>
            <div style={{ display: 'flex', gap: 10 }}>
              <input placeholder="auditor@company.com" value={shareEmail} onChange={e => setShareEmail(e.target.value)} style={{ flex: 1 }} />
              <button className="btn btn-primary" onClick={shareDocument} disabled={shareLoading || !shareEmail}>
                {shareLoading ? 'Sharing…' : 'Share'}
              </button>
            </div>
            {shareMsg && <div className={`alert ${shareMsg.includes('Failed') ? 'alert-error' : 'alert-success'}`} style={{ marginTop: 12 }}>{shareMsg}</div>}
          </div>
        </div>
      </div>
    </>
  )
}
