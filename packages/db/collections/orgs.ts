/**
 * Organisation document model — stored in Atlas Americas cluster
 */

export type OrgRegion = 'us' | 'eu' | 'apac'
export type AccessModel = 'explicit' | 'inherit'

export type Org = {
  _id:          string
  name:         string
  domain?:      string           // e.g. "acme.com" — for auto-join on SSO
  region:       OrgRegion
  ownerId:      string           // kcUserId of org owner
  ownerEmail:   string
  kcOrgId?:     string           // KC organisation ID
  status:       'active' | 'suspended' | 'trial'
  createdAt:    string
  createdBy:    string
  settings: {
    riskMethodology:    'default' | 'custom'
    defaultAccessModel: AccessModel
    allowPersonalEmails: boolean  // default false
    personalEmailDomains?: string[] // specific personal domains allowed
  }
}

export const ORG_INDEXES = [
  { key: { ownerId: 1 } },
  { key: { domain: 1 }, options: { sparse: true } },
  { key: { status: 1 } },
  { key: { region: 1 } },
]
