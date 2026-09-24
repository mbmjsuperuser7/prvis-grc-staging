'use client'
import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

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

function SidebarUser({ user }: { user: any }) {
  const [open, setOpen] = React.useState(false)
  const ref = React.useRef<HTMLDivElement>(null)
  const initials = user?.name?.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0,2) || '?'

  React.useEffect(() => {
    function close(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [])

  return (
    <div ref={ref} style={{ padding:'11px 14px', borderTop:'1px solid rgba(255,255,255,0.07)', position:'relative' }}>
      <button onClick={() => setOpen(v => !v)}
        style={{ display:'flex', alignItems:'center', gap:8, width:'100%',
          background:'transparent', border:'none', cursor:'pointer', padding:0, textAlign:'left' }}>
        <div style={{ width:28, height:28, borderRadius:'50%', flexShrink:0,
          background:'linear-gradient(135deg,#38BDF8,#86EFAC)',
          display:'flex', alignItems:'center', justifyContent:'center',
          fontSize:10, fontWeight:700, color:'#08090A',
          outline: open ? '2px solid #38BDF8' : 'none', outlineOffset:1 }}>
          {initials}
        </div>
        <div style={{ minWidth:0, flex:1 }}>
          <div style={{ fontSize:11, fontWeight:600, color:'#F1F5F9',
            whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>
            {user?.name || 'User'}
          </div>
          <div style={{ fontSize:9, color:'rgba(255,255,255,0.35)' }}>
            {user?.email?.split('@')[0] || ''}
          </div>
        </div>
        <i className={`ti ti-chevron-${open ? 'down' : 'up'}`}
          style={{ fontSize:11, color:'rgba(255,255,255,0.3)', flexShrink:0 }} />
      </button>

      {open && (
        <div style={{ position:'absolute', bottom:'calc(100% + 4px)', left:8, right:8,
          background:'#111215', border:'1px solid rgba(255,255,255,0.1)',
          borderRadius:10, padding:6, boxShadow:'0 -16px 40px rgba(0,0,0,0.5)', zIndex:200 }}>
          <div style={{ padding:'8px 10px 10px', borderBottom:'1px solid rgba(255,255,255,0.07)', marginBottom:4 }}>
            <div style={{ fontSize:12, fontWeight:600, color:'#F1F5F9' }}>{user?.name}</div>
            <div style={{ fontSize:10, color:'rgba(255,255,255,0.4)', marginTop:2 }}>{user?.email}</div>
          </div>
          {[
            { href:'https://user.prvis.com',                 icon:'ti-user',        label:'My profile'         },
            { href:'https://user.prvis.com/auth',            icon:'ti-shield-lock', label:'Sign-in & security' },
            { href:'https://user.prvis.com/linked-accounts', icon:'ti-link',        label:'Linked accounts'    },
            { href:'https://user.prvis.com/notifications',   icon:'ti-bell',        label:'Notifications'      },
            { href:'https://dashboard.prvis.com',    icon:'ti-layout-grid', label:'Home dashboard'     },
          ].map(({ href, icon, label }) => (
            <a key={href} href={href}
              style={{ display:'flex', alignItems:'center', gap:8, padding:'7px 10px',
                color:'rgba(255,255,255,0.6)', fontSize:11, textDecoration:'none', borderRadius:6 }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background='rgba(255,255,255,0.05)'; (e.currentTarget as HTMLElement).style.color='#F1F5F9' }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background='transparent'; (e.currentTarget as HTMLElement).style.color='rgba(255,255,255,0.6)' }}>
              <i className={`ti ${icon}`} style={{ fontSize:13, color:'rgba(255,255,255,0.35)' }} />
              {label}
            </a>
          ))}
          <div style={{ height:1, background:'rgba(255,255,255,0.07)', margin:'4px 0' }} />
          <a href="https://login.prvis.com/api/auth/logout"
            style={{ display:'flex', alignItems:'center', gap:8, padding:'7px 10px',
              color:'#F87171', fontSize:11, textDecoration:'none', borderRadius:6 }}
            onMouseEnter={e => (e.currentTarget as HTMLElement).style.background='rgba(248,113,113,0.08)'}
            onMouseLeave={e => (e.currentTarget as HTMLElement).style.background='transparent'}>
            <i className="ti ti-logout" style={{ fontSize:13 }} />
            Sign out
          </a>
        </div>
      )}
    </div>
  )
}

export default function Nav() {
  const [session, setSession] = useState<any>(null)
  const path = usePathname()

  useEffect(() => {
    fetch('https://login.prvis.com/api/auth/session', { credentials: 'include' })
      .then(r => r.json())
      .then(d => { if (d?.user) setSession(d) })
      .catch(() => {})
  }, [])

  if (!session) return null
  const user = session.user as any
  const roles: string[] = user?.realm_access?.roles || session?.realm_access?.roles || user?.roles || []
  const masterAccess = roles.some(role => ['global_admin', 'prvis_admin', 'consultant'].includes(role))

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

      <SidebarUser user={user} />
    </aside>
  )
}

