/**
 * User document model — stored in Atlas Americas cluster (identity is platform-wide)
 * KC is the source of truth for credentials, TOTP, passkeys, OAuth tokens
 * Atlas stores app-specific data only
 */

export type AccountType = 'personal' | 'enterprise'

export type UserOrg = {
  orgId:    string
  role:     string
  joinedAt: string
}

export type User = {
  kcUserId:      string           // KC user ID — primary reference
  email:         string           // read from KC JWT, stored for lookup
  displayName:   string
  handle:        string           // unique, prvis.com/@handle
  name:          string
  accountType:   AccountType      // 'personal' | 'enterprise'
  authMethod:    'totp' | 'passkey' | 'magic-link' | 'google' | 'microsoft' | 'github'
  region:        'us' | 'eu' | 'apac'
  orgs:          UserOrg[]
  emailVerified: boolean
  // Profile fields (Prvis Personal — public profile)
  title?:        string
  bio?:          string
  location?:     string
  website?:      string
  linkedin?:     string
  github?:       string
  twitter?:      string
  publicProfile: boolean
  // Prvis Personal quarterly usage tracking
  personalUsage?: {
    quarterKey:         string   // e.g. "2026-Q2"
    assessmentsCreated: number   // max 2 per quarter
  }
  // Preferences
  secondaryEmail?:      string
  notificationPrefs?:   Record<string, boolean>
  createdAt:     string
  updatedAt?:    string
  lastLoginAt:   string | null
}

// MongoDB indexes to create on startup
export const USER_INDEXES = [
  { key: { kcUserId: 1 },   options: { unique: true } },
  { key: { email: 1 },      options: { unique: true } },
  { key: { handle: 1 },     options: { unique: true, sparse: true } },
  { key: { accountType: 1 } },
  { key: { 'orgs.orgId': 1 } },
]

// Personal email domains — blocked for enterprise account creation and org invites
export const PERSONAL_EMAIL_DOMAINS = [
  'gmail.com','yahoo.com','hotmail.com','outlook.com','icloud.com',
  'proton.me','protonmail.com','live.com','msn.com','aol.com',
  'mail.com','zoho.com','yandex.com','gmx.com','fastmail.com',
]

export function isPersonalEmail(email: string): boolean {
  const domain = email.split('@')[1]?.toLowerCase()
  return PERSONAL_EMAIL_DOMAINS.includes(domain)
}

export function getQuarterKey(): string {
  const d = new Date()
  const q = Math.ceil((d.getMonth() + 1) / 3)
  return `${d.getFullYear()}-Q${q}`
}
