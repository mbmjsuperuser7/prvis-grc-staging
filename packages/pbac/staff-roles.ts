/**
 * Prvis staff role definitions
 * These are KC realm roles assigned to Prvis staff members
 * Customer org roles are defined separately per-org in KC
 */

export const STAFF_ROLES = {
  global_admin: {
    label:       'Global Admin',
    color:       '#38BDF8',
    description: 'Full platform access across all tenants and organisations.',
    kcRole:      'global_admin',
    access: {
      products: ['*'],
      actions:  ['*'],
      scope:    'platform',
    },
  },
  sales: {
    label:       'Sales',
    color:       '#86EFAC',
    description: 'Create and manage customer organisations and entitlements.',
    kcRole:      'sales',
    access: {
      products: ['account', 'identity'],
      actions:  ['read', 'write'],
      scope:    'platform',
    },
  },
  consultant: {
    label:       'Consultant',
    color:       '#FDE68A',
    description: 'Access assigned customer GRC engagements.',
    kcRole:      'consultant',
    access: {
      products: ['grc'],
      actions:  ['read', 'write', 'submit'],
      scope:    'assigned_org',
    },
  },
  analyst: {
    label:       'Analyst',
    color:       '#C4B5FD',
    description: 'Read-only access across assigned customers for reporting.',
    kcRole:      'analyst',
    access: {
      products: ['grc', 'account'],
      actions:  ['read'],
      scope:    'assigned_org',
    },
  },
} as const

export type StaffRole = keyof typeof STAFF_ROLES

export const CUSTOMER_ROLES = {
  org_owner: {
    label:       'Owner',
    description: 'Full access. Cannot be removed.',
    policies:    { product:'*', action:['*'], resource:'*' },
  },
  org_admin: {
    label:       'Admin',
    description: 'Full access. Can invite/remove members, configure SSO and billing.',
    policies:    { product:'*', action:['*'], resource:'*' },
  },
  manager: {
    label:       'Manager',
    description: 'Manage users and teams. Cannot change billing or SSO.',
    policies:    { product:'grc', action:['read','write','submit'], resource:'*' },
  },
  analyst: {
    label:       'Analyst',
    description: 'Create and review GRC assessments.',
    policies:    { product:'grc', action:['read','write','submit'], resource:'*' },
  },
  auditor: {
    label:       'Auditor',
    description: 'Read-only. Cannot create or edit.',
    policies:    { product:'grc', action:['read'], resource:'*' },
  },
  viewer: {
    label:       'Viewer',
    description: 'Read-only across all subscribed modules.',
    policies:    { product:'*', action:['read'], resource:'*' },
  },
} as const

export type CustomerRole = keyof typeof CUSTOMER_ROLES

// Personal account — Prvis Personal free tier limits
export const PERSONAL_LIMITS = {
  assessments_per_quarter: 2,
  recipients_per_assessment: 1,
  custom_questions: false,
  export: false,
  signing: false,
  connectors: false,
  sso: false,
  team: false,
  support: false,
}
