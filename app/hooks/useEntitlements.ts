'use client'
/**
 * useEntitlements — React hook that fetches the current org's entitlements
 * Returns a `can(feature)` function for use with PolicyGate.
 *
 * Usage:
 *   const { can, loading } = useEntitlements()
 *   <PolicyGate allowed={can('ai_customisation')} feature="AI customisation" reason="paid">
 */

import { useEffect, useState } from 'react'

interface EntitlementState {
  features: Record<string, boolean>
  loading:  boolean
  error:    boolean
}

let _cache: Record<string, boolean> | null = null
let _cacheTime = 0
const CACHE_TTL = 60_000 // 1 minute

export function useEntitlements() {
  const [state, setState] = useState<EntitlementState>({
    features: {},
    loading:  true,
    error:    false,
  })

  useEffect(() => {
    const now = Date.now()
    if (_cache && now - _cacheTime < CACHE_TTL) {
      setState({ features: _cache, loading: false, error: false })
      return
    }

    fetch('/api/entitlements')
      .then(r => r.json())
      .then(d => {
        _cache = d.features || {}
        _cacheTime = Date.now()
        setState({ features: _cache!, loading: false, error: false })
      })
      .catch(() => {
        // On error, allow everything (fail open — better UX than blocking on error)
        setState({ features: {}, loading: false, error: true })
      })
  }, [])

  const can = (feature: string): boolean | undefined => {
    if (state.loading) return undefined
    // If feature not in map, it's a free feature — allow
    if (!(feature in state.features)) return true
    return state.features[feature]
  }

  return { can, loading: state.loading }
}
