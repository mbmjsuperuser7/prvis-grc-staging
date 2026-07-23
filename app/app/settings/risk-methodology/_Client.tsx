'use client'
import { parseRiskMethodologyCSV } from '@/lib/risk/import'
'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Nav from '@/components/Nav'

const DEFAULT_THRESHOLDS = [
  { max: 4,  rating: 'Low'      },
  { max: 9,  rating: 'Medium'   },
  { max: 17, rating: 'High'     },
  { max: 25, rating: 'Critical' },
]

export default function RiskMethodologyPage() {
  const [session, setSession] = useState<any>(null)
  const [status, setStatus] = useState('loading')
  useEffect(() => {
    fetch('https://login.prvis.com/api/auth/session', { credentials: 'include' })
      .then(r => r.json())
      .then(d => { setSession(d); setStatus(d?.user ? 'authenticated' : 'unauthenticated') })
      .catch(() => setStatus('unauthenticated'))
  }, [])
  const router = useRouter()
  const [current, setCurrent] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [mode, setMode] = useState<'default' | 'custom'>('default')
  const [formula, setFormula] = useState('likelihood * impact')
  const [thresholds, setThresholds] = useState(DEFAULT_THRESHOLDS)
  const [label, setLabel] = useState('')
  const [saving, setSaving] = useState(false)
  const [testL, setTestL] = useState(3)
  const [testI, setTestI] = useState(3)
  const [testResult, setTestResult] = useState<number | null>(null)
  const [csvImporting, setCsvImporting] = useState(false)
  const [csvResult,   setCsvResult]    = useState<any>(null)
  const [testError, setTestError] = useState('')
  const [saveMsg, setSaveMsg] = useState('')

  useEffect(() => {
    if (status === 'unauthenticated') router.push(process.env.NEXT_PUBLIC_LOGIN_URL || 'https://login.prvis.com/login')
  }, [status, router])

  useEffect(() => {
    if (session) {
      fetch('/api/admin/methodology').then(r => r.json()).then(d => {
        setCurrent(d.methodology)
        if (!d.usingDefault && d.methodology) {
          setMode('custom')
          setFormula(d.methodology.formula || 'likelihood * impact')
          setThresholds(d.methodology.thresholds || DEFAULT_THRESHOLDS)
          setLabel(d.methodology.label || '')
        }
        setLoading(false)
      }).catch(() => setLoading(false))
    }
  }, [session])

  const testFormula = async () => {
    setTestError('')
    try {
      const res = await fetch('/api/admin/methodology/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ formula, likelihood: testL, impact: testI }),
      })
      const d = await res.json()
      if (d.error) { setTestError(d.error); setTestResult(null) }
      else setTestResult(d.result)
    } catch { setTestError('Test failed') }
  }

  const save = async () => {
    setSaving(true); setSaveMsg('')
    try {
      const res = await fetch('/api/admin/methodology', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ formula, thresholds, label }),
      })
      if (!res.ok) { const d = await res.json(); throw new Error(d.error) }
      setSaveMsg('Methodology saved. New assessments will use this formula.')
    } catch (e: any) { setSaveMsg(`Error: ${e.message}`) }
    finally { setSaving(false) }
  }

  const rateScore = (score: number) => {
    for (const t of thresholds) {
      if (score <= t.max) return t.rating
    }
    return thresholds[thresholds.length - 1].rating
  }

  if (!session || loading) return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <span className="spinner" />
    </div>
  )

  return (
    <>
      <Nav />
      <div style={{ minHeight: '100vh', background: 'var(--bg)', paddingTop: 64 }}>
        <div style={{ maxWidth: 760, margin: '0 auto', padding: '48px 2rem' }}>
          <div className="page-label">Settings</div>
          <h1 className="page-title">Risk methodology</h1>
          <p className="page-sub" style={{ marginBottom: 36 }}>
            Control how risk scores are calculated across all assessments in your organisation. Historical scores are preserved when you change the formula.
          </p>

          {/* Mode toggle */}
          <div style={{ display: 'flex', gap: 1, background: 'var(--border)', borderRadius: 'var(--rl)', overflow: 'hidden', marginBottom: 32, width: 'fit-content' }}>
            {(['default', 'custom'] as const).map(m => (
              <button key={m} onClick={() => setMode(m)} style={{
                padding: '10px 24px', border: 'none', cursor: 'pointer',
                background: mode === m ? 'var(--surface)' : 'var(--bg2)',
                color: mode === m ? '#fff' : 'var(--muted)',
                fontFamily: 'inherit', fontSize: 13, fontWeight: mode === m ? 600 : 400,
              }}>
                {m === 'default' ? 'Prvis default' : 'Custom formula'}
              </button>
            ))}
          </div>

          {mode === 'default' ? (
            <div className="card">
              <div style={{ fontWeight: 600, color: '#fff', marginBottom: 16 }}>Prvis default methodology</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 20 }}>
                {[
                  ['Formula', 'Risk = Likelihood × Impact'],
                  ['Likelihood scale', '1–5 (Rare → Almost Certain)'],
                  ['Impact scale', '1–5 (Negligible → Catastrophic)'],
                  ['Score range', '1–25'],
                ].map(([k, v]) => (
                  <div key={k} style={{ background: 'var(--bg2)', borderRadius: 8, padding: '12px 16px' }}>
                    <div style={{ fontSize: 11, color: 'var(--muted)', marginBottom: 4, fontFamily: 'var(--mono)', letterSpacing: '0.08em', textTransform: 'uppercase' }}>{k}</div>
                    <div style={{ fontSize: 14, color: '#fff' }}>{v}</div>
                  </div>
                ))}
              </div>
              <div style={{ marginBottom: 8, fontSize: 13, color: 'var(--muted)' }}>Risk thresholds</div>
              <div style={{ display: 'flex', gap: 8 }}>
                {DEFAULT_THRESHOLDS.map(t => (
                  <div key={t.rating} className={`badge badge-${t.rating.toLowerCase()}`} style={{ padding: '6px 14px' }}>
                    {t.rating} (≤{t.max})
                  </div>
                ))}
              </div>
              {current && <div className="alert alert-info" style={{ marginTop: 16 }}>Currently active — this is what your assessments use.</div>}
            </div>
          ) : (
            <div>
              <div className="card" style={{ marginBottom: 16 }}>
                <div style={{ fontWeight: 600, color: '#fff', marginBottom: 16 }}>Formula builder</div>
                <div className="form-group">
                  <label className="form-label">Label (optional)</label>
                  <input placeholder="e.g. ISO 31000 adapted formula" value={label} onChange={e => setLabel(e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">Formula</label>
                  <input value={formula} onChange={e => setFormula(e.target.value)} style={{ fontFamily: 'var(--mono)' }} />
                  <span className="form-hint">Available variables: <code style={{ fontFamily: 'var(--mono)', color: 'var(--accent)' }}>likelihood</code>, <code style={{ fontFamily: 'var(--mono)', color: 'var(--accent)' }}>impact</code>, <code style={{ fontFamily: 'var(--mono)', color: 'var(--accent)' }}>control_coverage_pct</code>, <code style={{ fontFamily: 'var(--mono)', color: 'var(--accent)' }}>asset_criticality</code></span>
                </div>

                {/* Formula tester */}
                <div style={{ background: 'var(--bg2)', borderRadius: 8, padding: '16px', marginTop: 8 }}>
                  <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 12 }}>Test formula</div>
                  <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <label style={{ fontSize: 12, color: 'var(--muted)' }}>Likelihood</label>
                      <input type="number" min={1} max={5} value={testL} onChange={e => setTestL(+e.target.value)} style={{ width: 70 }} />
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <label style={{ fontSize: 12, color: 'var(--muted)' }}>Impact</label>
                      <input type="number" min={1} max={5} value={testI} onChange={e => setTestI(+e.target.value)} style={{ width: 70 }} />
                    </div>
                    <button className="btn btn-sm btn-outline" onClick={testFormula}>Calculate</button>
                    {testResult !== null && (
                      <span>Score: <strong style={{ color: '#fff' }}>{testResult}</strong> → <span className={`badge badge-${rateScore(testResult).toLowerCase()}`}>{rateScore(testResult)}</span></span>
                    )}
                    {testError && <span style={{ color: 'var(--red)', fontSize: 13 }}>{testError}</span>}
                  </div>
                </div>
              </div>

              {/* Thresholds */}
              <div className="card" style={{ marginBottom: 16 }}>
                <div style={{ fontWeight: 600, color: '#fff', marginBottom: 16 }}>Risk thresholds</div>
                {thresholds.map((t, i) => (
                  <div key={i} style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 10 }}>
                    <span className={`badge badge-${t.rating.toLowerCase()}`} style={{ width: 80, justifyContent: 'center' }}>{t.rating}</span>
                    <span style={{ fontSize: 13, color: 'var(--muted)' }}>score ≤</span>
                    <input type="number" value={t.max} onChange={e => {
                      const u = [...thresholds]; u[i] = { ...u[i], max: +e.target.value }; setThresholds(u)
                    }} style={{ width: 80 }} />
                  </div>
                ))}
              </div>

              {/* CSV Import */}
              <div className="card" style={{ marginBottom: 16 }}>
                <div style={{ fontWeight: 600, color: '#fff', marginBottom: 8 }}>Import thresholds from CSV</div>
                <p style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 12, lineHeight: 1.6 }}>
                  Upload a CSV with columns: <code>max_score,rating,color</code> to import risk thresholds in bulk.
                </p>
                <input type="file" accept=".csv" onChange={handleCsvImport}
                  style={{ fontSize: 12, color: 'var(--muted)' }} />
                {csvImporting && <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 8 }}>Parsing…</div>}
                {csvResult && (
                  <div className={`alert ${csvResult.ok ? 'alert-success' : 'alert-error'}`} style={{ marginTop: 10 }}>
                    {csvResult.ok
                      ? `✓ Imported ${csvResult.thresholds.length} thresholds — review and save below`
                      : `Import errors: ${csvResult.errors.join(', ')}`}
                  </div>
                )}
              </div>

              {saveMsg && <div className={`alert ${saveMsg.startsWith('Error') ? 'alert-error' : 'alert-success'}`}>{saveMsg}</div>}
              <button className="btn btn-primary" onClick={save} disabled={saving} style={{ width: '100%', justifyContent: 'center' }}>
                {saving ? 'Saving…' : 'Save custom methodology'}
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  )
}
