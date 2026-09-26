'use client'
import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import AdminAccountFooter from './admin-account-footer'
import WorkspaceSwitcher from './workspace-switcher'

const NAV_ITEMS = [
  { href: '/dashboard',     label: 'Dashboard',   icon: 'ti-layout-dashboard' },
  { href: '/questionnaire', label: 'Assessments', icon: 'ti-search'           },
  { href: '/templates',     label: 'Templates',   icon: 'ti-file-description' },
  { href: '/documents',     label: 'Documents',   icon: 'ti-files'            },
  { href: '/risk-workspace', label: 'Risk management', icon: 'ti-shield-exclamation' },
  { href: '/settings/team', label: 'Team',        icon: 'ti-users'            },
  { href: '/compliance',           label: 'Compliance',  icon: 'ti-certificate'   },
  { href: '/compliance/connectors', label: 'Connectors',  icon: 'ti-plug'          },
  { href: '/compliance/personnel',  label: 'Personnel',   icon: 'ti-users'         },
]

export default function Nav({ initialUser }: { initialUser?: any }) {
  const [session, setSession] = useState<any>(initialUser ? { user: initialUser } : null)
  const [checkingSession, setCheckingSession] = useState(!initialUser)
  const path = usePathname()

  useEffect(() => {
    if (initialUser) return
    const returnTo = window.location.href
    const login = new URL('/login', 'https://login.prvis.com')
    login.searchParams.set('callbackUrl', returnTo)
    fetch('/api/auth/session', { credentials: 'include', cache: 'no-store' })
      .then(async response => {
        if (response.status === 401 || response.status === 403) {
          window.location.replace(login.toString())
          return null
        }
        if (!response.ok) throw new Error('Session validation unavailable')
        return response.json()
      })
      .then(data => {
        if (!data) return
        if (!data.user) {
          window.location.replace(login.toString())
          return
        }
        setSession(data)
        setCheckingSession(false)
      })
      .catch(() => setCheckingSession(false))
  }, [initialUser])

  if (checkingSession || !session) return null
  const rawUser = session.user as any
  const user = {
    ...rawUser,
    orgId: rawUser?.orgId || rawUser?.org_id,
    activeOrgId: rawUser?.activeOrgId || rawUser?.orgId || rawUser?.org_id,
    orgName: rawUser?.orgName || rawUser?.org_name || rawUser?.organizationName || rawUser?.organization_name || rawUser?.tenantName || rawUser?.tenant_name,
    activeOrgName: rawUser?.activeOrgName || rawUser?.active_org_name,
    orgs: rawUser?.orgs || rawUser?.organizations || [],
    realmRoles: rawUser?.realmRoles || rawUser?.realm_access?.roles || rawUser?.roles || [],
  }
  const roles: string[] = user.realmRoles
  const masterAccess = roles.some(role => ['global_admin', 'site_admin', 'prvis_admin', 'grc_admin', 'grc_consultant', 'consultant'].includes(role))
  const prvisStaff = Boolean(user?.staffRole) || masterAccess
  const activeOrgId = user?.activeOrgId || user?.orgId
  const activeOrg = (user?.orgs || []).find((org: any) => (typeof org === 'string' ? org : org?.id || org?.orgId || org?.org_id || org?.tenantId || org?.tenant_id) === activeOrgId)
  const activeOrgName = typeof activeOrg === 'string'
    ? activeOrg
    : activeOrg?.name || activeOrg?.displayName || activeOrg?.display_name || activeOrg?.legalName || activeOrg?.legal_name || activeOrg?.alias
  const workspaceName = typeof activeOrg === 'string'
    ? activeOrg
    : activeOrgName || user?.activeOrgName || user?.orgName || (prvisStaff ? 'PRVIS' : 'Workspace unavailable')
  const customerWorkspace = Boolean(activeOrgId && user?.orgId && activeOrgId !== user.orgId)
  const workspaceLabel = customerWorkspace ? 'Customer workspace' : 'Internal workspace'

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="logo-icon">
          <i className="ti ti-shield-check" style={{ color:'#08090A', fontSize:16 }} />
        </div>
        <div>
          <div className="logo-name">PRV<span>IS</span></div>
          <div className="logo-sub">GRC</div>
        </div>
      </div>

      <WorkspaceSwitcher name={workspaceName} label={workspaceLabel} mode={customerWorkspace ? 'customer' : 'internal'} />

      <nav className="nav">
        <div className="nav-group">Overview</div>
        {NAV_ITEMS.map(({ href, label, icon }) => (
          <Link key={href} href={href}
            className={`nav-item${path === href || path.startsWith(href+'/') ? ' active' : ''}`}>
            <i className={`ti ${icon}`} />
            {label}
          </Link>
        ))}
        {masterAccess && <><div className="nav-group">PRVIS Admin</div><a href="/admin" className={`nav-item${path === '/admin' ? ' active' : ''}`}><i className="ti ti-home" />Admin home</a><a href="/admin/risk-management" className={`nav-item${path.startsWith('/admin/risk-management') ? ' active' : ''}`}><i className="ti ti-shield-check" />Risk Management</a></>}
        <div className="nav-group">Settings</div>
        <Link href="/settings/risk-methodology"
          className={`nav-item${path.startsWith('/settings/risk') ? ' active' : ''}`}>
          <i className="ti ti-chart-bar" />
          Risk methodology
        </Link>
      </nav>

      <AdminAccountFooter initialUser={user} />
    </aside>
  )
}
