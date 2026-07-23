'use client'
import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Nav from '@/components/Nav'
import Link from 'next/link'
import { getTemplate, Template } from '@/lib/templates'
import { SUPPORTED_LANGUAGES } from '@/lib/i18n'
import { PolicyGate } from '@prvis/pbac'
import { useEntitlements } from '@/hooks/useEntitlements'

export default function TemplateViewPage() {
  const [session, setSession] = useState<any>(null)
  const [status, setStatus] = useState('loading')
  useEffect(() => {
    fetch('https://login.prvis.com/api/auth/session', { credentials: 'include' })
      .then(r => r.json())
      .then(d => { setSession(d); setStatus(d?.user ? 'authenticated' : 'unauthenticated') })
      .catch(() => setStatus('unauthenticated'))
  }, [])
  const router = useRouter()
  const { slug } = useParams<{ slug: string }>()
  const [template, setTemplate] = useState<Template | null>(null)
  const [activeSection, setActiveSection] = useState(0)
  const [lang, setLang] = useState('en')
  const [content, setContent] = useState<string[]>([])
  const [aiPrompt, setAiPrompt] = useState('')
  const [aiLoading, setAiLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [savedId, setSavedId] = useState<string | null>(null)
  const { can: canFeature } = useEntitlements()

  useEffect(() => {
    if (status === 'unauthenticated') router.push(process.env.NEXT_PUBLIC_LOGIN_URL || 'https://login.prvis.com/login')
  }, [status, router])

  useEffect(() => {
    const t = getTemplate(slug)
    if (!t) { router.push('/templates'); return }
    setTemplate(t)
    setContent(t.sections.map(s => s.content))
  }, [slug, router])

  if (!session || !template) return null

  const availableLangs = SUPPORTED_LANGUAGES.filter(l => template.languages.includes(l.code))

  const customiseWithAI = async () => {
    if (!aiPrompt.trim()) return
    setAiLoading(true)
    try {
      const res = await fetch('/api/ai/customise', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          templateId: template.id,
          sectionIndex: activeSection,
          currentContent: content[activeSection],
          instruction: aiPrompt,
          language: lang,
        }),
      })
      const data = await res.json()
      const updated = [...content]
      updated[activeSection] = data.content
      setContent(updated)
      setAiPrompt('')
    } catch { alert('AI customisation failed. Please try again.') }
    finally { setAiLoading(false) }
  }

  const saveDocument = async () => {
    setSaving(true)
    try {
      const res = await fetch('/api/documents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          templateId: template.id,
          templateSlug: template.slug,
          templateTitle: template.title,
          sections: template.sections.map((s, i) => ({ title: s.title, content: content[i] })),
          language: lang,
        }),
      })
      const data = await res.json()
      setSavedId(data.documentId)
    } catch { alert('Failed to save document.') }
    finally { setSaving(false) }
  }

  return (
    <>
      <Nav />
      <div style={{ minHeight: '100vh', background: 'var(--bg)', paddingTop: 64 }}>
        <div style={{ maxWidth: 1080, margin: '0 auto', padding: '32px 2rem' }}>

          {/* Header */}
          <div style={{ marginBottom: 28 }}>
            <Link href="/templates" style={{ fontSize: 13, color: 'var(--muted)', display: 'inline-flex', alignItems: 'center', gap: 6, marginBottom: 16 }}>← Templates</Link>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
              <div>
                <div style={{ fontFamily: 'var(--mono)', fontSize: 11, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: 8 }}>{template.category}</div>
                <h1 className="page-title">{template.title}</h1>
                <p className="page-sub">{template.description}</p>
              </div>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                {savedId ? (
                  <Link href={`/documents/${savedId}`} className="btn btn-outline">View saved →</Link>
                ) : (
                  <button className="btn btn-outline" onClick={saveDocument} disabled={saving}>
                    {saving ? 'Saving…' : '💾 Save document'}
                  </button>
                )}
                {savedId && (
                  <a href={`/api/export?id=${savedId}`} className="btn btn-primary" download>⬇ Download</a>
                )}
              </div>
            </div>
          </div>

          {/* Language selector */}
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 24 }}>
            {availableLangs.map(l => (
              <button key={l.code} onClick={() => setLang(l.code)} style={{
                padding: '5px 12px', borderRadius: 6, cursor: 'pointer', fontSize: 12,
                background: lang === l.code ? 'rgba(0,200,150,0.15)' : 'var(--surface)',
                border: `1px solid ${lang === l.code ? 'var(--accent)' : 'var(--border)'}`,
                color: lang === l.code ? 'var(--accent)' : 'var(--muted)',
                fontFamily: 'inherit',
              }}>
                {l.flag} {l.name}
              </button>
            ))}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '220px 1fr', gap: 20 }}>
            {/* Section nav */}
            <div className="card" style={{ padding: 0, alignSelf: 'start', position: 'sticky', top: 80 }}>
              {template.sections.map((sec, i) => (
                <button key={i} onClick={() => setActiveSection(i)} style={{
                  display: 'block', width: '100%', textAlign: 'left',
                  padding: '11px 16px', fontSize: 12, cursor: 'pointer',
                  background: activeSection === i ? 'rgba(0,200,150,0.1)' : 'transparent',
                  color: activeSection === i ? 'var(--accent)' : 'var(--muted)',
                  border: 'none', borderBottom: '1px solid var(--border)',
                  fontWeight: activeSection === i ? 600 : 400,
                  fontFamily: 'inherit', lineHeight: 1.4,
                }}>
                  {sec.title}
                </button>
              ))}
            </div>

            {/* Content */}
            <div>
              <div style={{ fontFamily: 'var(--mono)', fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: 12 }}>
                {template.sections[activeSection].title}
              </div>
              <textarea
                value={content[activeSection] || ''}
                onChange={e => { const u = [...content]; u[activeSection] = e.target.value; setContent(u) }}
                style={{ minHeight: 400, fontFamily: 'var(--mono)', fontSize: 13, lineHeight: 1.75, padding: '16px', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--rl)' }}
              />

              {/* AI customisation */}
              <PolicyGate allowed={canFeature('ai_customisation')} feature="AI template customisation" reason="paid">
                <div className="card" style={{ marginTop: 16 }}>
                  <div style={{ fontWeight: 600, color: '#fff', marginBottom: 4, fontSize: 14 }}>Customise with AI</div>
                  <p style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 14 }}>
                    Describe your organisation or requirement — AI adapts this section to your context.
                  </p>
                  <div style={{ display: 'flex', gap: 10 }}>
                    <input
                      placeholder="e.g. We are a 50-person SaaS company operating in EU healthcare…"
                      value={aiPrompt}
                      onChange={e => setAiPrompt(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && customiseWithAI()}
                      style={{ flex: 1 }}
                    />
                    <button className="btn btn-primary" onClick={customiseWithAI} disabled={aiLoading || !aiPrompt.trim()}>
                      {aiLoading ? <span className="spinner" style={{ width: 14, height: 14 }} /> : 'Apply'}
                    </button>
                  </div>
                </div>
              </PolicyGate>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
