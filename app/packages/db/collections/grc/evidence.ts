/**
 * Evidence — a piece of evidence linked to one or more controls
 * Versioned — each upload creates a new version
 * Stored in regional Atlas cluster
 */
export type EvidenceType =
  | 'auto_collected'   // pulled from connector
  | 'ai_generated'     // AI-generated document, human approved
  | 'uploaded'         // manually uploaded by user
  | 'structured_input' // captured via Prvis structured form (e.g. meeting record)

export type EvidenceStatus = 'current' | 'expired' | 'superseded' | 'pending_review'

export type Evidence = {
  _id:           string
  orgId:         string
  controlIds:    { frameworkId: string; controlId: string }[]  // can satisfy multiple controls
  type:          EvidenceType
  title:         string         // human-readable name e.g. "Okta MFA status report"
  description:   string
  status:        EvidenceStatus
  // For uploaded files
  fileUrl?:      string
  fileName?:     string
  fileSize?:     number
  mimeType?:     string
  // For AI-generated content
  content?:      string         // markdown content of generated document
  generatedFrom?: string        // what context/prompt generated this
  approvedBy?:   string         // kcUserId who approved AI-generated content
  approvedAt?:   string
  // For auto-collected
  connectorId?:  string         // which connector collected this
  rawData?:      Record<string,any>  // raw collected data (e.g. MFA status object)
  collectedAt?:  string
  // Expiry
  collectedDate: string
  expiresAt?:    string         // null = valid until next audit
  // Version tracking
  version:       number         // increments on each new upload for same control
  previousVersionId?: string
  // Metadata
  uploadedBy?:   string
  createdAt:     string
}

export const EVIDENCE_INDEXES = [
  { key: { orgId: 1 } },
  { key: { orgId: 1, 'controlIds.frameworkId': 1, 'controlIds.controlId': 1 } },
  { key: { orgId: 1, status: 1 } },
  { key: { expiresAt: 1 }, options: { sparse: true } },
  { key: { connectorId: 1 }, options: { sparse: true } },
]
