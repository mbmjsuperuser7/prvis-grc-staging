/**
 * Prvis GRC Data Model — Complete Schema
 *
 * MULTITENANT: every tenant collection document has orgId.
 * REGION: tenant data lives in the region the org chose at onboarding.
 * SYSTEM: framework/control definitions are Prvis-owned, shared, no orgId.
 *
 * Collections:
 *
 * SYSTEM (prvis_system DB — shared across all regions):
 *   frameworks            — source framework definitions
 *   framework_requirements — raw clauses/criteria/articles from framework source
 *   pcf_controls          — Prvis Control Framework (actionable controls)
 *   control_req_map       — which PCF controls satisfy which requirements
 *   policy_templates      — templated policy documents
 *   test_definitions      — automated test definitions per connector type
 *
 * TENANT (grc DB — per region, orgId on every document):
 *   org_controls          — per-org control instance (status, owner, notes)
 *   evidence_registry     — evidence file metadata (file is in MinIO)
 *   evidence_control_map  — evidence ↔ control links
 *   org_policies          — org's policy documents
 *   policy_control_map    — policy ↔ control links
 *   test_results          — automated test run outcomes per org
 *   remediation_tasks     — tasks from failing controls
 *   soa                   — ISO 27001 Statement of Applicability
 *   ropa                  — GDPR Records of Processing Activities
 *   dpias                 — GDPR Data Protection Impact Assessments
 *   baa_inventory         — HIPAA Business Associate Agreements
 *   risk_register         — org risk register
 *   trust_center          — trust center config + published docs
 *   audit_engagements     — external auditor workspace
 *   audit_evidence_requests — auditor evidence requests
 */

// ── SYSTEM TYPES ─────────────────────────────────────────────────────────────

export type Framework = {
  _id:         string  // e.g. 'soc2', 'iso27001', 'gdpr'
  name:        string
  version:     string
  description: string
  category:    string  // 'US', 'EU', 'UK', 'India', 'Global', 'AI'
  certifiable: boolean // can an auditor certify against it?
  requiresSoA: boolean // ISO 27001 needs Statement of Applicability
  requiresRopa: boolean // GDPR needs Records of Processing
  requiresBaa:  boolean // HIPAA needs BAA inventory
  domainOrder: string[] // ordered list of domain/family names
  createdAt:   string
  updatedAt:   string
}

export type FrameworkRequirement = {
  _id:           string  // e.g. 'soc2:CC6.1', 'iso27001:A.8.5', 'gdpr:art.32'
  frameworkId:   string
  requirementId: string  // the framework's own ID (CC6.1, A.8.5, Art.32)
  domain:        string  // family/category (e.g. 'Logical Access', 'Annex A', 'Security')
  title:         string
  text:          string  // verbatim source text
  guidance:      string  // implementation guidance from the framework
  type:          'mandatory' | 'addressable' | 'annexure' | 'article' | 'criterion'
  level:         number  // hierarchy depth (1=top, 2=sub, 3=detail)
  parentId?:     string  // for hierarchical frameworks
  tags:          string[]
}

export type PcfControl = {
  _id:            string  // e.g. 'pcf:access:mfa-admin'
  domain:         string  // 'Access Control', 'Change Management' etc
  subdomain?:     string  // e.g. 'Privileged Access'
  title:          string  // 'MFA required for all privileged access'
  statement:      string  // full control statement
  objective:      string  // what this control is trying to achieve
  implementationGuidance: string
  testProcedure:  string  // how an auditor verifies this control
  remediationGuidance: string // what to do when failing
  evidenceTypes:  EvidenceType[]
  connectorTests: ConnectorTest[] // automated tests via integrations
  tags:           string[]
  createdAt:      string
  updatedAt:      string
}

export type ConnectorTest = {
  connectorType: string  // 'aws', 'okta', 'github', 'gcp', 'azure'
  testId:        string
  description:   string
  passCriteria:  string
}

export type EvidenceType = {
  id:          string
  label:       string  // 'MFA enforcement screenshot'
  description: string
  required:    boolean
  acceptedFormats: string[] // ['pdf','png','jpg','csv']
  maxAgeDays:  number  // how old evidence can be (90 = must be < 90 days old)
}

export type ControlReqMap = {
  _id:           string
  pcfControlId:  string
  frameworkId:   string
  requirementId: string
  mapping:       'full' | 'partial'  // does this control fully satisfy the requirement?
  notes?:        string
}

export type PolicyTemplate = {
  _id:        string
  name:       string  // 'Access Control Policy'
  slug:       string
  description: string
  frameworks: string[] // which frameworks this satisfies
  controls:   string[] // which PCF controls this evidences
  content:    string   // markdown template with {{variables}}
  variables:  { key: string; label: string; default?: string }[]
  version:    string
  createdAt:  string
}

export type TestDefinition = {
  _id:          string
  connectorType: string
  name:         string
  description:  string
  passCriteria: string
  failMessage:  string
  pcfControlIds: string[]
  severity:     'critical' | 'high' | 'medium' | 'low'
}

// ── TENANT TYPES (every document has orgId) ──────────────────────────────────

export type OrgControl = {
  _id:          string
  orgId:        string  // MANDATORY — tenant isolation
  pcfControlId: string
  frameworkId:  string  // which framework context (same control can appear in multiple)
  status:       'not_started' | 'in_progress' | 'passing' | 'failing' | 'not_applicable' | 'needs_review'
  ownerId?:     string  // kcUserId of person responsible
  ownerEmail?:  string
  dueDate?:     string
  notes?:       string
  inScope:      boolean // for SoA — is this control in scope?
  soaJustification?: string // why included/excluded (ISO 27001)
  lastTestedAt?:  string
  lastPassedAt?:  string
  lastFailedAt?:  string
  automatedStatus?: 'passing' | 'failing' | 'not_configured' // from connector tests
  manualStatus?:    'passing' | 'failing' | 'not_started'     // manually set
  evidenceCount:  number
  openTasks:      number
  createdAt:      string
  updatedAt:      string
}

export type EvidenceItem = {
  _id:           string
  orgId:         string  // MANDATORY
  controlIds:    string[] // which PCF controls this evidences (one file → many controls)
  frameworkId?:  string
  title:         string
  description?:  string
  type:          'file' | 'link' | 'screenshot' | 'auto_collected' | 'policy'
  source:        'manual_upload' | 'connector_auto' | 'policy_export'
  connectorType?: string // if auto-collected: 'aws', 'okta' etc
  filename?:     string
  contentType?:  string
  sizeBytes?:    number
  storageKey?:   string  // MinIO object key — only server-side
  storageRegion?: string // which MinIO instance
  url?:          string  // for link-type evidence
  expiresAt?:    string  // when evidence becomes stale
  collectedAt:   string
  uploadedBy?:   string  // kcUserId
  status:        'valid' | 'expired' | 'superseded' | 'rejected'
  reviewedBy?:   string
  reviewedAt?:   string
  tags:          string[]
  createdAt:     string
  updatedAt:     string
}

export type OrgPolicy = {
  _id:         string
  orgId:       string  // MANDATORY
  templateId?: string  // which template it was generated from
  name:        string
  slug:        string
  description: string
  content:     string  // rendered markdown
  version:     string
  status:      'draft' | 'review' | 'approved' | 'superseded'
  approvedBy?:   string
  approvedAt?:   string
  effectiveDate?: string
  reviewDate?:    string
  controlIds:  string[] // which PCF controls this evidences
  frameworkIds: string[]
  createdBy:   string
  createdAt:   string
  updatedAt:   string
}

export type RemediationTask = {
  _id:          string
  orgId:        string  // MANDATORY
  pcfControlId: string
  frameworkId:  string
  title:        string
  description:  string
  priority:     'critical' | 'high' | 'medium' | 'low'
  status:       'open' | 'in_progress' | 'resolved' | 'accepted_risk' | 'wont_fix'
  assigneeId?:  string
  assigneeEmail?: string
  dueDate?:     string
  resolvedAt?:  string
  resolvedBy?:  string
  linkedTicket?: string // Jira/Linear/GitHub issue URL
  evidenceIds:  string[] // evidence uploaded as proof of resolution
  source:       'manual' | 'automated_test' | 'tabletop' | 'audit'
  testId?:      string  // if from automated test
  notes?:       string
  createdAt:    string
  updatedAt:    string
}

export type TestResult = {
  _id:          string
  orgId:        string  // MANDATORY
  testId:       string
  pcfControlIds: string[]
  connectorType: string
  status:       'passing' | 'failing' | 'error' | 'skipped'
  runAt:        string
  details?:     string
  rawData?:     Record<string, any>
  remediationTaskId?: string // task created if failing
}

export type SoaEntry = {
  _id:           string
  orgId:         string  // MANDATORY
  frameworkId:   string  // 'iso27001'
  requirementId: string  // 'A.8.5'
  pcfControlId?: string
  included:      boolean
  justification: string
  implementationStatus: 'not_started' | 'planned' | 'partially' | 'fully'
  ownerId?:      string
  notes?:        string
  updatedAt:     string
}

export type RopaEntry = {
  _id:              string
  orgId:            string  // MANDATORY
  processingActivity: string
  purpose:          string
  lawfulBasis:      string
  dataCategories:   string[]
  dataSubjects:     string[]
  retentionPeriod:  string
  processors:       string[]
  thirdCountries:   string[]
  securityMeasures: string
  dpia:             boolean
  dpiaId?:          string
  ownerId?:         string
  status:           'active' | 'review' | 'archived'
  createdAt:        string
  updatedAt:        string
}

export type BaaEntry = {
  _id:            string
  orgId:          string  // MANDATORY
  vendorName:     string
  vendorEmail?:   string
  services:       string
  phiScope:       string
  signedAt:       string
  expiresAt?:     string
  documentKey?:   string  // MinIO key to BAA PDF
  storageRegion?: string
  status:         'active' | 'expired' | 'terminated'
  notes?:         string
  createdAt:      string
  updatedAt:      string
}

export type TrustCenter = {
  _id:         string
  orgId:       string  // MANDATORY
  slug:        string  // org-slug for trust.prvis.com/[slug]
  published:   boolean
  name:        string
  description: string
  logoKey?:    string
  accentColor?: string
  certifications: TrustCertification[]
  subprocessors:  TrustSubprocessor[]
  documents:      TrustDocument[]
  securityOverview?: string // markdown
  contactEmail?:  string
  subscribers:    string[] // email list for notifications
  updatedAt:      string
}

export type TrustCertification = {
  frameworkId:  string
  name:         string
  status:       'certified' | 'in_progress' | 'planned'
  certifiedAt?: string
  expiresAt?:   string
  reportKey?:   string // MinIO key to certification report
  auditor?:     string
}

export type TrustDocument = {
  id:           string
  title:        string
  description?: string
  access:       'public' | 'email_gated' | 'nda_gated'
  storageKey?:  string
  url?:         string
  updatedAt:    string
}

export type TrustSubprocessor = {
  name:        string
  purpose:     string
  location:    string
  dataTypes:   string[]
  link?:       string
}

export type AuditEngagement = {
  _id:          string
  orgId:        string  // MANDATORY
  frameworkId:  string
  auditorName:  string
  auditorEmail: string
  auditorFirm?: string
  status:       'invited' | 'active' | 'completed' | 'cancelled'
  startDate:    string
  endDate?:     string
  scope:        string[]  // list of control IDs in scope
  accessToken:  string    // auditor's read-only access token
  createdAt:    string
  updatedAt:    string
}
