'use client'
import React, { useState, useEffect } from 'react'

interface EntitlementGateProps {
  orgId:    string
  product:  string
  feature?: string
  children: React.ReactNode
}

/**
 * EntitlementGate — wraps content that requires an entitlement.
 * If the org doesn't have the entitlement: shows a blurred overlay with upgrade CTA.
 * If they do: renders children normally.
 */
export function EntitlementGate({ orgId, product, feature, children }: EntitlementGateProps) {
  const [allowed,  setAllowed]  = useState<boolean|null>(null)

  useEffect(() => {
    if (!orgId) { setAllowed(false); return }
    fetch(`https://login.prvis.com/api/entitlements/check?orgId=${orgId}&product=${product}${feature?`&feature=${feature}`:''}`,
      { credentials:'include' })
      .then(r => r.json())
      .then(d => setAllowed(d.allowed === true))
      .catch(() => setAllowed(false))
  }, [orgId, product, feature])

  // Still loading — render children (optimistic, avoids flash)
  if (allowed === null) return <>{children}</>

  // Has entitlement — render normally
  if (allowed) return <>{children}</>

  // No entitlement — blur + overlay
  const featureLabel = feature || product
  return (
    <div style={{ position:'relative' }}>
      {/* Blurred content */}
      <div style={{ filter:'blur(4px)', pointerEvents:'none', userSelect:'none', opacity:0.4 }}>
        {children}
      </div>
      {/* Overlay */}
      <div style={{ position:'absolute', inset:0, display:'flex', alignItems:'center', justifyContent:'center',
        background:'rgba(8,9,10,0.7)', borderRadius:10, backdropFilter:'blur(2px)' }}>
        <div style={{ textAlign:'center', padding:24 }}>
          <i className="ti ti-lock" style={{ fontSize:28, color:'#FDE68A', marginBottom:12, display:'block' }} />
          <div style={{ fontSize:14, fontWeight:600, color:'#F1F5F9', marginBottom:6 }}>
            {featureLabel} not included in your plan
          </div>
          <div style={{ fontSize:12, color:'rgba(255,255,255,0.5)', marginBottom:16, lineHeight:1.6 }}>
            Contact your Prvis account manager or upgrade at account.prvis.com
          </div>
          <a href="https://account.prvis.com/entitlements"
            style={{ display:'inline-flex', alignItems:'center', gap:6, padding:'7px 14px',
              background:'#FDE68A', color:'#08090A', borderRadius:6, fontSize:12,
              fontWeight:700, textDecoration:'none' }}>
            View subscription →
          </a>
        </div>
      </div>
    </div>
  )
}
