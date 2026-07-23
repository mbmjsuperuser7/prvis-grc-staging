/**
 * OrgControl — per-organisation instance of a framework control
 * One record per control per framework per org
 * Stored in regional Atlas cluster (org data stays in region)
 */
export type ControlStatus =
  | 'not_started'     // not yet assessed
  | 'in_progress'     // remediation underway
  | 'passing'         // evidence collected, control met
  | 'failing'         // evidence shows control not met
  | 'not_applicable'  // justified exclusion (SoA)
  | 'needs_review'    // passing but evidence expiring or needs human review

export type ControlComment = {
  id:        string
  userId:    string
  userName:  string
  text:      string
  createdAt: string
  type:      'comment' | 'note' | 'auditor_finding' | 'status_change'
}

export type OrgControl = {
  _id:           string
  orgId:         string
  frameworkId:   string
  controlId:     string       // matches FrameworkControl.id
  status:        ControlStatus
  owner?:        string       // kcUserId of responsible person
  ownerName?:    string
  evidenceIds:   string[]     // references to Evidence collection
  lastTestedAt?: string       // when last auto-test ran
  lastTestResult?: 'pass' | 'fail' | 'error'
  notApplicableReason?: string  // required if status = not_applicable
  comments:      ControlComment[]
  remediationTaskIds: string[]
  score?:        number       // 0-100 — calculated from evidence completeness
  createdAt:     string
  updatedAt:     string
}

export const CONTROL_INDEXES = [
  { key: { orgId: 1, frameworkId: 1 } },
  { key: { orgId: 1, frameworkId: 1, controlId: 1 }, options: { unique: true } },
  { key: { orgId: 1, status: 1 } },
  { key: { owner: 1 } },
]
