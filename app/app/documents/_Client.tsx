'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Nav from '@/components/Nav'
import Link from 'next/link'

export default function DocumentsPage() {
  const [session, setSession] = useState<any>(null)
  const [status, setStatus] = useState('loading')
  useEffect(() => {
    fetch('https://login.prvis.com/api/auth/session', { credentials: 'include' })
      .then(r => r.json())
      .then(d => { setSession(d); setStatus(d?.user ? 'authenticated' : 'unauthenticated') })
      .catch(() => setStatus('unauthenticated'))
  }, [])
  const router = useRouter()
  const [docs, setDocs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (status === 'unauthenticated') router.push(process.env.NEXT_PUBLIC_LOGIN_URL || 'https://login.prvis.com/login')
  }, [status, router])

  useEffect(() => {
    if (session) {
      fetch('/api/documents').then(r => r.json()).then(d => {
        setDocs(d.documents || [])
        setLoading(false)
      }).catch(() => setLoading(false))
    }
  }, [session])

  if (!session) return (
    <div style={{ minHeight:'100vh', background:'var(--bg)', display:'flex',
      alignItems:'center', justifyContent:'center' }}>
      <span className="spinner" />
    </div>
  )

  return (
    <div className="layout">
      <Nav />
      <div className="main-area">
        <div className="page-content">
          <div className="page-label">Documents</div>
          <h1 className="page-title">Saved documents</h1>
          <p className="page-sub" style={{ marginBottom: 36 }}>Your compliance documents, audit evidence packs, and completed templates.</p>

          {loading ? (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 200 }}>
              <span className="spinner" />
            </div>
          ) : docs.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: '56px 24px' }}>
              <div style={{ fontSize: 36, marginBottom: 16 }}>📁</div>
              <div style={{ fontSize: 16, fontWeight: 600, color: '#fff', marginBottom: 8 }}>No documents yet</div>
              <p className="page-sub" style={{ marginBottom: 24 }}>Save a template to see it here.</p>
              <Link href="/templates" className="btn btn-primary">Browse templates →</Link>
            </div>
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Document</th>
                    <th>Language</th>
                    <th>Signatures</th>
                    <th>Created</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {docs.map((doc: any) => (
                    <tr key={doc._id}>
                      <td>
                        <div style={{ fontWeight: 600, color: '#fff' }}>{doc.templateTitle}</div>
                        <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>{doc.templateSlug}</div>
                      </td>
                      <td style={{ color: 'var(--muted)', fontSize: 13 }}>{doc.language || 'en'}</td>
                      <td>
                        {(doc.signatures?.length || 0) > 0 ? (
                          <span className="badge badge-live">{doc.signatures.length} signed</span>
                        ) : (
                          <span style={{ color: 'var(--dim)', fontSize: 13 }}>Unsigned</span>
                        )}
                      </td>
                      <td style={{ color: 'var(--muted)', fontSize: 13 }}>
                        {new Date(doc.createdAt).toLocaleDateString('en-GB')}
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 8 }}>
                          <Link href={`/documents/${doc._id}`} className="btn btn-sm btn-outline">View</Link>
                          <a href={`/api/export?id=${doc._id}`} className="btn btn-sm btn-outline" download>↓</a>
                        </div>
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
