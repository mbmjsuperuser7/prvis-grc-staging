'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Nav from '@/components/Nav'
import Link from 'next/link'
import { TEMPLATES, getTemplatesByCategory } from '@/lib/templates'

export default function TemplatesPage() {
  const [session, setSession] = useState<any>(null)
  const [status, setStatus] = useState('loading')
  useEffect(() => {
    fetch('https://login.prvis.com/api/auth/session', { credentials: 'include' })
      .then(r => r.json())
      .then(d => { setSession(d); setStatus(d?.user ? 'authenticated' : 'unauthenticated') })
      .catch(() => setStatus('unauthenticated'))
  }, [])
  const router = useRouter()

  useEffect(() => {
    if (status === 'unauthenticated') router.push(process.env.NEXT_PUBLIC_LOGIN_URL || 'https://login.prvis.com/login')
  }, [status, router])

  if (!session) return (
    <div style={{ minHeight:'100vh', background:'var(--bg)', display:'flex',
      alignItems:'center', justifyContent:'center' }}>
      <span className="spinner" />
    </div>
  )

  const byCategory = getTemplatesByCategory()

  return (
    <div className="layout">
      <Nav />
      <div className="main-area">
        <div className="page-content">
          <div className="page-label">Templates</div>
          <h1 className="page-title">Compliance templates</h1>
          <p className="page-sub" style={{ marginBottom: 40 }}>
            Pre-built frameworks for ISO 27001, NIS2, AI governance, and vendor security. Start immediately — no blank page.
          </p>

          {Object.entries(byCategory).map(([category, templates]) => (
            <div key={category} style={{ marginBottom: 40 }}>
              <div style={{ fontFamily: 'var(--mono)', fontSize: 11, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: 16 }}>
                {category}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 1, background: 'var(--border)', border: '1px solid var(--border)', borderRadius: 'var(--rl)', overflow: 'hidden' }}>
                {templates.map(t => (
                  <Link key={t.id} href={`/templates/${t.slug}`} style={{ textDecoration: 'none' }}>
                    <div style={{
                      background: 'var(--surface)', padding: '24px',
                      height: '100%', cursor: 'pointer', transition: 'background 0.15s',
                    }}
                      onMouseEnter={e => (e.currentTarget.style.background = '#0d1a2d')}
                      onMouseLeave={e => (e.currentTarget.style.background = 'var(--surface)')}
                    >
                      <div style={{ fontWeight: 600, color: '#fff', marginBottom: 8, fontSize: 14 }}>{t.title}</div>
                      <p style={{ fontSize: 13, color: 'var(--muted)', lineHeight: 1.65, marginBottom: 14, fontWeight: 300 }}>{t.description}</p>
                      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                        {t.languages.slice(0, 5).map(lang => (
                          <span key={lang} style={{ fontSize: 10, fontFamily: 'var(--mono)', color: 'var(--dim)', background: 'rgba(255,255,255,0.04)', padding: '2px 7px', borderRadius: 4 }}>
                            {lang}
                          </span>
                        ))}
                        {t.languages.length > 5 && (
                          <span style={{ fontSize: 10, fontFamily: 'var(--mono)', color: 'var(--dim)' }}>+{t.languages.length - 5}</span>
                        )}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
