'use client'
/**
 * PolicyGate — wraps any UI element and shows a soft-lock blur if access is denied.
 *
 * Usage:
 *   <PolicyGate allowed={canDoThing} feature="AI customisation" reason="paid">
 *     <AICustomisePanel />
 *   </PolicyGate>
 *
 * `allowed` can be:
 *   - boolean (pre-checked by parent)
 *   - undefined (loading state)
 */

import { useState } from 'react'

interface PolicyGateProps {
  allowed:    boolean | undefined
  feature:    string            // e.g. "AI customisation"
  reason?:    'paid' | 'permission' | 'expired'
  children:   React.ReactNode
  compact?:   boolean           // smaller overlay for tight spaces
}

const REASON_COPY = {
  paid: {
    icon:    '🔒',
    heading: 'Upgrade required',
    body:    (feature: string) => `${feature} is not included in your current plan.`,
    cta:     'Talk to your account manager',
    href:    'https://prvis.com/contact',
  },
  permission: {
    icon:    '🔐',
    heading: 'Access restricted',
    body:    (feature: string) => `You don't have permission to use ${feature}.`,
    cta:     'Contact your organisation admin',
    href:    null,
  },
  expired: {
    icon:    '⏱️',
    heading: 'Subscription expired',
    body:    (feature: string) => `Your access to ${feature} has expired.`,
    cta:     'Renew at account.prvis.com',
    href:    'https://account.prvis.com',
  },
}

export function PolicyGate({ allowed, feature, reason = 'paid', children, compact = false }: PolicyGateProps) {
  const [showInfo, setShowInfo] = useState(false)

  // Loading — don't render children yet, show skeleton
  if (allowed === undefined) {
    return (
      <div style={{ position: 'relative', minHeight: 120 }}>
        <div style={{ position: 'absolute', inset: 0, background: 'rgba(6,13,24,0.6)', borderRadius: 10, backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <span style={{ width: 18, height: 18, borderRadius: '50%', border: '2px solid rgba(255,255,255,0.12)', borderTopColor: '#00c896', animation: 'spin 0.7s linear infinite', display: 'inline-block' }} />
        </div>
      </div>
    )
  }

  // Allowed — render normally
  if (allowed) return <>{children}</>

  // Denied — render blurred with overlay
  const copy = REASON_COPY[reason]

  return (
    <div style={{ position: 'relative', userSelect: 'none' }}>
      {/* Blurred content */}
      <div style={{ filter: 'blur(4px)', pointerEvents: 'none', opacity: 0.4 }} aria-hidden="true">
        {children}
      </div>

      {/* Overlay */}
      <div style={{
        position: 'absolute', inset: 0,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: 'rgba(6,13,24,0.7)',
        backdropFilter: 'blur(2px)',
        borderRadius: 10,
        border: '1px solid rgba(255,255,255,0.08)',
        padding: compact ? '16px' : '32px',
      }}>
        {compact ? (
          <button
            onClick={() => setShowInfo(!showInfo)}
            style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'var(--surface, #0f1e33)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 8, padding: '8px 14px', cursor: 'pointer', fontFamily: 'inherit' }}
          >
            <span>{copy.icon}</span>
            <span style={{ fontSize: 13, fontWeight: 500, color: '#e2eaf6' }}>{copy.heading}</span>
          </button>
        ) : (
          <div style={{ textAlign: 'center', maxWidth: 320 }}>
            <div style={{ fontSize: 32, marginBottom: 12 }}>{copy.icon}</div>
            <div style={{ fontSize: 16, fontWeight: 700, color: '#fff', marginBottom: 8 }}>{copy.heading}</div>
            <p style={{ fontSize: 13, color: '#7a93b4', lineHeight: 1.65, marginBottom: 20 }}>{copy.body(feature)}</p>
            {copy.href ? (
              <a
                href={copy.href}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: 8,
                  background: '#00c896', color: '#060d18',
                  padding: '10px 20px', borderRadius: 8,
                  fontSize: 13, fontWeight: 600, textDecoration: 'none',
                }}
              >
                {copy.cta} →
              </a>
            ) : (
              <div style={{ fontSize: 13, color: '#7a93b4', background: 'rgba(255,255,255,0.04)', padding: '10px 16px', borderRadius: 8 }}>
                {copy.cta}
              </div>
            )}
          </div>
        )}
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}
