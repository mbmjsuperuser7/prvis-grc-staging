/**
 * PCF Controls — the actionable control library
 * Every control has: statement, objective, implementation guidance,
 * test procedure, remediation guidance, evidence types, connector tests
 */

import type { PcfControl } from '@prvis/db/src/grc/schema'

export const PCF_CONTROLS: PcfControl[] = [

  // ── ACCESS CONTROL ─────────────────────────────────────────────────────────

  {
    _id: 'pcf:ac:mfa-privileged',
    domain: 'access-control',
    subdomain: 'Privileged Access',
    title: 'MFA for privileged access',
    statement: 'Multi-factor authentication (MFA) is required for all privileged and administrative access to production systems, cloud infrastructure, and identity providers.',
    objective: 'Ensure that stolen credentials alone cannot grant access to high-risk systems.',
    implementationGuidance: 'Enable MFA on all admin accounts in AWS IAM, GCP, Azure AD, Okta, GitHub, and any other system with production access. Use TOTP, hardware keys (YubiKey), or push notifications — not SMS. Enforce at IdP level so individual services cannot bypass it.',
    testProcedure: 'Enumerate all accounts with privileged roles. Verify MFA is enrolled and enforced for each. Attempt login without MFA — confirm it is rejected.',
    remediationGuidance: 'For any admin account without MFA: enroll MFA immediately, set enforcement policy so it cannot be bypassed, audit all access events from that account since last review.',
    evidenceTypes: [
      { id: 'mfa-config', label: 'MFA enforcement policy screenshot', description: 'Screenshot showing MFA is enforced in IdP (Okta, Azure AD, Google Workspace)', required: true, acceptedFormats: ['png','jpg','pdf'], maxAgeDays: 90 },
      { id: 'mfa-coverage', label: 'MFA coverage report', description: 'Report showing % of admin users with MFA enrolled', required: true, acceptedFormats: ['pdf','csv','png'], maxAgeDays: 30 },
      { id: 'mfa-policy', label: 'MFA policy document', description: 'Written policy requiring MFA for privileged access', required: false, acceptedFormats: ['pdf','docx'], maxAgeDays: 365 },
    ],
    connectorTests: [
      { connectorType: 'okta',   testId: 'okta:mfa:admin-enrolled',    description: 'All Okta admin users have MFA enrolled',         passCriteria: 'mfaEnrolled === true for all admin users' },
      { connectorType: 'aws',    testId: 'aws:iam:root-mfa',           description: 'AWS root account has MFA enabled',               passCriteria: 'rootMfaEnabled === true' },
      { connectorType: 'aws',    testId: 'aws:iam:console-mfa',        description: 'All IAM console users have MFA',                 passCriteria: 'all console users have MFA device' },
      { connectorType: 'github', testId: 'github:org:require-2fa',     description: 'GitHub org requires 2FA for all members',        passCriteria: 'twoFactorRequirementEnabled === true' },
      { connectorType: 'gcp',    testId: 'gcp:iam:mfa-enforcement',    description: 'GCP org policy enforces MFA',                    passCriteria: 'mfaEnforced === true at org level' },
    ],
    tags: ['mfa', 'privileged-access', 'authentication'],
    createdAt: '2025-01-01T00:00:00Z',
    updatedAt: '2025-01-01T00:00:00Z',
  },

  {
    _id: 'pcf:ac:least-privilege',
    domain: 'access-control',
    subdomain: 'Access Provisioning',
    title: 'Least privilege access',
    statement: 'Users, systems, and processes are granted only the minimum access required to perform their job function.',
    objective: 'Limit the blast radius of compromised credentials or insider threats.',
    implementationGuidance: 'Define roles with minimal permissions. Avoid wildcard (*) policies in IAM. Use role-based access control (RBAC). Review and revoke excessive permissions quarterly. Require justification for any privileged role assignment.',
    testProcedure: 'Review IAM policies for wildcard permissions. Sample 10 user accounts and verify permissions match job role. Check for any accounts with admin-equivalent access without documented justification.',
    remediationGuidance: 'Remove or scope down wildcard permissions. Replace Admin roles with specific named permissions. Revoke access for roles that have not been used in 90+ days.',
    evidenceTypes: [
      { id: 'access-matrix', label: 'Access control matrix', description: 'Document showing roles and associated permissions', required: true, acceptedFormats: ['pdf','xlsx','csv'], maxAgeDays: 90 },
      { id: 'access-review', label: 'Quarterly access review', description: 'Evidence of periodic access review completion', required: true, acceptedFormats: ['pdf','xlsx'], maxAgeDays: 90 },
      { id: 'iam-policy',    label: 'IAM policy configuration', description: 'Export of IAM policies showing no wildcard access', required: false, acceptedFormats: ['json','pdf'], maxAgeDays: 90 },
    ],
    connectorTests: [
      { connectorType: 'aws',   testId: 'aws:iam:no-wildcard-admin', description: 'No IAM policies with full admin wildcard', passCriteria: 'no attached policies contain Action: "*" with Resource: "*"' },
      { connectorType: 'okta',  testId: 'okta:access:unused-accounts', description: 'No active accounts unused for 90+ days', passCriteria: 'lastLogin within 90 days for all active accounts' },
    ],
    tags: ['least-privilege', 'iam', 'rbac'],
    createdAt: '2025-01-01T00:00:00Z',
    updatedAt: '2025-01-01T00:00:00Z',
  },

  {
    _id: 'pcf:ac:joiner-mover-leaver',
    domain: 'access-control',
    subdomain: 'Lifecycle Management',
    title: 'Joiners / movers / leavers process',
    statement: 'Access is provisioned on joining, updated on role change, and revoked within 24 hours of departure.',
    objective: 'Ensure no orphaned accounts exist for former employees or contractors.',
    implementationGuidance: 'Integrate HR system with IdP (Okta/Azure AD). Automate deprovisioning via SCIM. Maintain a joiners/movers/leavers runbook. Confirm termination process is tested quarterly.',
    testProcedure: 'Obtain list of employees who left in the last 90 days. Verify all their accounts were disabled within 24 hours. Check for any active accounts belonging to former staff.',
    remediationGuidance: 'Immediately disable any active accounts belonging to former employees. Review and revoke all associated API keys, SSH keys, and service account credentials.',
    evidenceTypes: [
      { id: 'jml-runbook',    label: 'JML runbook / procedure', description: 'Document describing the joiners/movers/leavers process', required: true, acceptedFormats: ['pdf','docx'], maxAgeDays: 365 },
      { id: 'offboard-log',   label: 'Offboarding completion log', description: 'Log showing offboarding actions completed within 24h', required: true, acceptedFormats: ['pdf','xlsx','csv'], maxAgeDays: 90 },
      { id: 'account-audit',  label: 'Active account audit', description: 'Audit confirming no accounts exist for former staff', required: false, acceptedFormats: ['pdf','csv'], maxAgeDays: 30 },
    ],
    connectorTests: [
      { connectorType: 'okta',  testId: 'okta:lifecycle:suspended-former-staff', description: 'Former employees have suspended accounts', passCriteria: 'no active Okta users whose HR status is terminated' },
      { connectorType: 'aws',   testId: 'aws:iam:no-unused-keys',               description: 'No IAM access keys unused for 90+ days',      passCriteria: 'all access keys used within 90 days or deactivated' },
    ],
    tags: ['jml', 'offboarding', 'account-lifecycle'],
    createdAt: '2025-01-01T00:00:00Z',
    updatedAt: '2025-01-01T00:00:00Z',
  },

  // ── CHANGE MANAGEMENT ──────────────────────────────────────────────────────

  {
    _id: 'pcf:cm:code-review',
    domain: 'change-management',
    subdomain: 'Code Review',
    title: 'Code review before production deployment',
    statement: 'All code changes to production systems are reviewed and approved by at least one other engineer before deployment.',
    objective: 'Prevent unreviewed or malicious code from reaching production.',
    implementationGuidance: 'Enforce branch protection rules on main/production branches. Require at least 1 approving review before merge. Disable direct pushes to main. Require CI/CD checks to pass before merge.',
    testProcedure: 'Review GitHub/GitLab branch protection settings. Verify at least 1 approval required. Confirm direct push is disabled. Sample 10 recent production deployments and verify each has an approved pull request.',
    remediationGuidance: 'Enable branch protection immediately. Review all recent direct pushes to main branch. Assess whether any unreviewed changes introduced vulnerabilities.',
    evidenceTypes: [
      { id: 'branch-protection', label: 'Branch protection config', description: 'Screenshot of branch protection rules requiring review', required: true, acceptedFormats: ['png','pdf'], maxAgeDays: 90 },
      { id: 'pr-sample',         label: 'Sample approved PRs',      description: 'Sample of 5+ merged PRs showing review approvals',     required: false, acceptedFormats: ['pdf','png'], maxAgeDays: 90 },
    ],
    connectorTests: [
      { connectorType: 'github', testId: 'github:branch:protection-main',       description: 'main branch requires pull request reviews',          passCriteria: 'requiredPullRequestReviews.requiredApprovingReviewCount >= 1' },
      { connectorType: 'github', testId: 'github:branch:no-direct-push',        description: 'Direct push to main is disabled',                    passCriteria: 'allowForcePushes === false && restrictPushes === true' },
      { connectorType: 'gitlab', testId: 'gitlab:branch:protected',             description: 'Protected branch requires merge request approval',    passCriteria: 'merge_access_level requires approval' },
    ],
    tags: ['code-review', 'sdlc', 'pull-request'],
    createdAt: '2025-01-01T00:00:00Z',
    updatedAt: '2025-01-01T00:00:00Z',
  },

  {
    _id: 'pcf:cm:separate-environments',
    domain: 'change-management',
    subdomain: 'Environment Separation',
    title: 'Separate production and non-production environments',
    statement: 'Production environments are logically and/or physically separated from development and test environments. Production data is not used in non-production environments.',
    objective: 'Prevent accidental changes to production and protect production data.',
    implementationGuidance: 'Use separate AWS accounts or GCP projects for prod/dev/staging. Apply network controls to prevent dev→prod traffic. Use synthetic or anonymised data in non-prod. Require separate credentials per environment.',
    testProcedure: 'Verify production and non-production are in separate accounts/projects. Confirm production database credentials are not present in development environments. Verify no real PII in non-prod datasets.',
    remediationGuidance: 'Separate environments if currently shared. Rotate any credentials used across environments. Replace production data in non-prod with anonymised equivalents.',
    evidenceTypes: [
      { id: 'env-diagram',    label: 'Environment architecture diagram', description: 'Diagram showing separation of environments', required: true, acceptedFormats: ['pdf','png'], maxAgeDays: 180 },
      { id: 'env-accounts',   label: 'Separate account evidence',        description: 'Screenshot showing prod and non-prod in separate accounts', required: false, acceptedFormats: ['png','pdf'], maxAgeDays: 90 },
    ],
    connectorTests: [
      { connectorType: 'aws', testId: 'aws:accounts:env-separation', description: 'Separate AWS accounts for prod and non-prod', passCriteria: 'production account is distinct from development accounts' },
    ],
    tags: ['environments', 'segregation', 'data-protection'],
    createdAt: '2025-01-01T00:00:00Z',
    updatedAt: '2025-01-01T00:00:00Z',
  },

  // ── RISK MANAGEMENT ────────────────────────────────────────────────────────

  {
    _id: 'pcf:rm:risk-assessment',
    domain: 'risk-management',
    subdomain: 'Risk Assessment',
    title: 'Annual information security risk assessment',
    statement: 'A formal information security risk assessment is conducted at least annually, identifying threats, vulnerabilities, likelihood, impact, and risk treatment decisions.',
    objective: 'Systematically identify and manage information security risks.',
    implementationGuidance: 'Define risk assessment methodology (likelihood × impact scoring). Identify assets in scope. Identify threats per asset. Score inherent risk. Define controls and residual risk. Document risk treatment: accept, transfer, mitigate, avoid. Obtain board/management sign-off.',
    testProcedure: 'Review risk assessment document. Verify dated within last 12 months. Confirm it covers key assets, threats, and treatment decisions. Verify management approval signature.',
    remediationGuidance: 'Conduct risk assessment immediately if none exists or if more than 12 months old. Engage a GRC consultant if internal capability is lacking.',
    evidenceTypes: [
      { id: 'risk-assessment',    label: 'Risk assessment report', description: 'Annual risk assessment document with methodology, findings, and treatment', required: true, acceptedFormats: ['pdf','docx'], maxAgeDays: 365 },
      { id: 'risk-register',      label: 'Risk register',          description: 'Current risk register with residual risk scores', required: true, acceptedFormats: ['pdf','xlsx'], maxAgeDays: 90 },
      { id: 'mgmt-signoff',       label: 'Management sign-off',    description: 'Evidence of management approval of risk assessment', required: true, acceptedFormats: ['pdf','png'], maxAgeDays: 365 },
    ],
    connectorTests: [],
    tags: ['risk-assessment', 'annual', 'governance'],
    createdAt: '2025-01-01T00:00:00Z',
    updatedAt: '2025-01-01T00:00:00Z',
  },

  // ── INCIDENT RESPONSE ──────────────────────────────────────────────────────

  {
    _id: 'pcf:ir:ir-plan',
    domain: 'incident-response',
    subdomain: 'Planning',
    title: 'Incident response plan',
    statement: 'A documented incident response plan exists, is tested at least annually, and covers detection, containment, eradication, recovery, and post-incident review.',
    objective: 'Ensure the organisation can respond effectively to security incidents.',
    implementationGuidance: 'Document IR plan covering: incident classification, response roles, escalation paths, communication templates, containment procedures, evidence preservation, recovery steps, post-incident review process. Test via tabletop exercise annually.',
    testProcedure: 'Review IR plan document. Verify it covers all PICERL phases. Confirm dated within 12 months. Review evidence of last tabletop exercise.',
    remediationGuidance: 'Create IR plan if none exists. Schedule tabletop exercise. Assign IR roles and ensure 24/7 contact information is current.',
    evidenceTypes: [
      { id: 'ir-plan',      label: 'Incident response plan', description: 'Current IR plan document', required: true, acceptedFormats: ['pdf','docx'], maxAgeDays: 365 },
      { id: 'tabletop',     label: 'Tabletop exercise report', description: 'Most recent tabletop exercise results', required: true, acceptedFormats: ['pdf','docx'], maxAgeDays: 365 },
      { id: 'ir-contacts',  label: 'IR contact list', description: 'Current on-call and escalation contacts', required: false, acceptedFormats: ['pdf'], maxAgeDays: 90 },
    ],
    connectorTests: [],
    tags: ['incident-response', 'tabletop', 'plan'],
    createdAt: '2025-01-01T00:00:00Z',
    updatedAt: '2025-01-01T00:00:00Z',
  },

  // ── VULNERABILITY MANAGEMENT ───────────────────────────────────────────────

  {
    _id: 'pcf:vm:vuln-scanning',
    domain: 'vulnerability-management',
    subdomain: 'Scanning',
    title: 'Regular vulnerability scanning',
    statement: 'Vulnerability scans are conducted at least monthly on all internet-facing and internal systems. Critical and high vulnerabilities are remediated within defined SLAs.',
    objective: 'Identify and remediate vulnerabilities before they can be exploited.',
    implementationGuidance: 'Deploy a vulnerability scanner (Qualys, Tenable, AWS Inspector, or similar). Run authenticated scans monthly. Define SLAs: Critical = 15 days, High = 30 days, Medium = 90 days. Track remediation in a ticketing system.',
    testProcedure: 'Review most recent scan report. Verify scan date within 30 days. Review open vulnerabilities and confirm any critical/high items are within SLA or have accepted risk justification.',
    remediationGuidance: 'Run a scan immediately. Prioritise critical and high findings. Patch or compensate. Document accepted risks with justification and approver.',
    evidenceTypes: [
      { id: 'scan-report',      label: 'Vulnerability scan report', description: 'Most recent authenticated vulnerability scan results', required: true, acceptedFormats: ['pdf','csv','html'], maxAgeDays: 30 },
      { id: 'remediation-log',  label: 'Remediation tracking log', description: 'Evidence of critical/high vulnerability remediation within SLA', required: true, acceptedFormats: ['pdf','xlsx'], maxAgeDays: 90 },
      { id: 'pentest-report',   label: 'Penetration test report', description: 'Most recent penetration test by qualified third party', required: false, acceptedFormats: ['pdf'], maxAgeDays: 365 },
    ],
    connectorTests: [
      { connectorType: 'aws', testId: 'aws:inspector:critical-findings', description: 'No unresolved critical findings in AWS Inspector', passCriteria: 'criticalFindings === 0 or all within remediation SLA' },
    ],
    tags: ['vulnerability', 'scanning', 'patching'],
    createdAt: '2025-01-01T00:00:00Z',
    updatedAt: '2025-01-01T00:00:00Z',
  },

  // ── DATA PROTECTION ────────────────────────────────────────────────────────

  {
    _id: 'pcf:dp:encryption-at-rest',
    domain: 'data-protection',
    subdomain: 'Encryption',
    title: 'Encryption of data at rest',
    statement: 'All sensitive data and customer data is encrypted at rest using AES-256 or equivalent.',
    objective: 'Protect sensitive data from exposure in the event of physical or logical storage compromise.',
    implementationGuidance: 'Enable encryption on all database volumes (RDS, MongoDB Atlas, etc). Enable encryption on S3 buckets. Encrypt EBS volumes. Use customer-managed keys (CMK) for highly sensitive data. Verify encryption is enabled for all backup storage.',
    testProcedure: 'Review storage encryption settings across all data stores. Verify encryption is enabled on databases, object storage, and backup storage. Confirm algorithm is AES-256 or equivalent.',
    remediationGuidance: 'Enable encryption on all unencrypted storage. For databases, take an encrypted snapshot and restore. Review backup retention policies to ensure backups are also encrypted.',
    evidenceTypes: [
      { id: 'db-encryption',  label: 'Database encryption config', description: 'Screenshot showing encryption enabled on all databases', required: true, acceptedFormats: ['png','pdf'], maxAgeDays: 90 },
      { id: 's3-encryption',  label: 'Object storage encryption', description: 'Screenshot showing S3/object storage encryption settings', required: true, acceptedFormats: ['png','pdf'], maxAgeDays: 90 },
    ],
    connectorTests: [
      { connectorType: 'aws', testId: 'aws:s3:encryption-enabled',   description: 'All S3 buckets have encryption enabled',      passCriteria: 'serverSideEncryption enabled on all buckets' },
      { connectorType: 'aws', testId: 'aws:rds:encryption-enabled',  description: 'All RDS instances have encryption at rest',   passCriteria: 'storageEncrypted === true for all RDS instances' },
      { connectorType: 'aws', testId: 'aws:ebs:encryption-enabled',  description: 'EBS default encryption enabled',             passCriteria: 'ebsEncryptionByDefault === true' },
    ],
    tags: ['encryption', 'at-rest', 'aes-256'],
    createdAt: '2025-01-01T00:00:00Z',
    updatedAt: '2025-01-01T00:00:00Z',
  },

  {
    _id: 'pcf:dp:encryption-in-transit',
    domain: 'data-protection',
    subdomain: 'Encryption',
    title: 'Encryption of data in transit',
    statement: 'All data transmitted over networks — including internal networks — is encrypted using TLS 1.2 or higher.',
    objective: 'Prevent interception of data in transit.',
    implementationGuidance: 'Enforce HTTPS on all endpoints. Disable TLS 1.0 and 1.1. Configure HSTS. Verify all API calls use HTTPS. Encrypt internal service-to-service communication. Use TLS certificates from a trusted CA.',
    testProcedure: 'Scan all public endpoints for TLS configuration. Verify TLS 1.2+ is enforced. Confirm TLS 1.0/1.1 are disabled. Check HSTS headers.',
    remediationGuidance: 'Enable HTTPS on all endpoints. Disable legacy TLS versions. Renew any expired certificates. Configure HSTS with appropriate max-age.',
    evidenceTypes: [
      { id: 'tls-scan',     label: 'TLS configuration scan', description: 'SSL Labs or equivalent scan showing TLS 1.2+ enforced', required: true, acceptedFormats: ['pdf','png','html'], maxAgeDays: 90 },
      { id: 'cert-list',    label: 'Certificate inventory', description: 'List of TLS certificates and expiry dates', required: false, acceptedFormats: ['pdf','xlsx'], maxAgeDays: 90 },
    ],
    connectorTests: [
      { connectorType: 'aws', testId: 'aws:elb:https-only', description: 'All load balancers enforce HTTPS', passCriteria: 'all listeners redirect HTTP to HTTPS' },
    ],
    tags: ['encryption', 'transit', 'tls', 'https'],
    createdAt: '2025-01-01T00:00:00Z',
    updatedAt: '2025-01-01T00:00:00Z',
  },

  // ── MONITORING AND LOGGING ─────────────────────────────────────────────────

  {
    _id: 'pcf:ml:audit-logging',
    domain: 'monitoring-logging',
    subdomain: 'Audit Logs',
    title: 'Audit logging for critical systems',
    statement: 'All access to, and administrative actions on, production systems and sensitive data are logged. Logs are retained for a minimum of 1 year and protected from tampering.',
    objective: 'Provide forensic capability and detect security incidents.',
    implementationGuidance: 'Enable CloudTrail/Cloud Audit Logs on all accounts. Enable database audit logging. Forward logs to a centralised, tamper-evident store (CloudWatch, Splunk, Datadog). Set retention to minimum 1 year. Alert on suspicious activity.',
    testProcedure: 'Verify audit logging is enabled for production systems. Confirm logs are centralised. Verify 1-year retention. Test log integrity — confirm logs cannot be deleted by a regular admin.',
    remediationGuidance: 'Enable CloudTrail on all AWS accounts and regions. Set log retention to 1 year minimum. Enable log file validation. Move logs to a separate, protected account.',
    evidenceTypes: [
      { id: 'logging-config', label: 'Logging configuration', description: 'Screenshot showing audit logging enabled and retention settings', required: true, acceptedFormats: ['png','pdf'], maxAgeDays: 90 },
      { id: 'log-sample',     label: 'Sample log entries', description: 'Sample of audit log entries showing completeness', required: false, acceptedFormats: ['pdf','txt'], maxAgeDays: 30 },
    ],
    connectorTests: [
      { connectorType: 'aws', testId: 'aws:cloudtrail:enabled-all-regions', description: 'CloudTrail enabled in all regions', passCriteria: 'CloudTrail trail enabled globally with multiRegion === true' },
      { connectorType: 'aws', testId: 'aws:cloudtrail:log-validation',      description: 'CloudTrail log file validation enabled', passCriteria: 'logFileValidationEnabled === true' },
    ],
    tags: ['logging', 'audit', 'cloudtrail', 'retention'],
    createdAt: '2025-01-01T00:00:00Z',
    updatedAt: '2025-01-01T00:00:00Z',
  },

  // ── VENDOR MANAGEMENT ──────────────────────────────────────────────────────

  {
    _id: 'pcf:vm:vendor-assessment',
    domain: 'vendor-management',
    subdomain: 'Risk Assessment',
    title: 'Vendor security assessment',
    statement: 'All third-party vendors with access to sensitive data or critical systems undergo a security assessment before onboarding and annually thereafter.',
    objective: 'Prevent third-party vendors from introducing security risk to the organisation.',
    implementationGuidance: 'Maintain a vendor inventory with risk tier. Tier 1 (data access): full security questionnaire + SOC 2 review. Tier 2 (system integration): security questionnaire. Tier 3 (low risk): self-attestation. Review annually.',
    testProcedure: 'Review vendor inventory. Verify all Tier 1 vendors have completed security assessments within 12 months. Confirm SOC 2 reports or equivalent have been reviewed.',
    remediationGuidance: 'Conduct risk tiering of all vendors. Send assessments to any overdue vendors. Terminate or re-assess vendors who fail assessment.',
    evidenceTypes: [
      { id: 'vendor-inventory', label: 'Vendor inventory', description: 'Complete list of vendors with risk tiers', required: true, acceptedFormats: ['pdf','xlsx'], maxAgeDays: 90 },
      { id: 'vendor-assessments', label: 'Completed vendor assessments', description: 'Completed security questionnaires for critical vendors', required: true, acceptedFormats: ['pdf'], maxAgeDays: 365 },
    ],
    connectorTests: [],
    tags: ['vendor', 'third-party', 'assessment'],
    createdAt: '2025-01-01T00:00:00Z',
    updatedAt: '2025-01-01T00:00:00Z',
  },

  // ── PERSONNEL SECURITY ─────────────────────────────────────────────────────

  {
    _id: 'pcf:ps:security-training',
    domain: 'personnel-security',
    subdomain: 'Awareness',
    title: 'Security awareness training',
    statement: 'All employees complete security awareness training at onboarding and annually. Training covers phishing, password security, data handling, and incident reporting.',
    objective: 'Reduce the likelihood of human error causing a security incident.',
    implementationGuidance: 'Deploy annual security awareness training to all staff. Include phishing simulation. Track completion rates. Require 100% completion for production access.',
    testProcedure: 'Review training platform completion report. Verify all employees have completed training within the last 12 months. Check that new joiners complete training within first 30 days.',
    remediationGuidance: 'Enrol all staff in security awareness training immediately. Set completion deadline. Revoke production access for non-compliant users until training is complete.',
    evidenceTypes: [
      { id: 'training-completion', label: 'Training completion report', description: 'Report showing all employees have completed security training', required: true, acceptedFormats: ['pdf','csv','png'], maxAgeDays: 365 },
      { id: 'training-content',    label: 'Training content sample',    description: 'Sample of training materials or curriculum', required: false, acceptedFormats: ['pdf'], maxAgeDays: 365 },
    ],
    connectorTests: [],
    tags: ['training', 'awareness', 'phishing', 'personnel'],
    createdAt: '2025-01-01T00:00:00Z',
    updatedAt: '2025-01-01T00:00:00Z',
  },

  // ── BUSINESS CONTINUITY ────────────────────────────────────────────────────

  {
    _id: 'pcf:bc:backup-recovery',
    domain: 'business-continuity',
    subdomain: 'Backup',
    title: 'Data backup and recovery testing',
    statement: 'Critical data is backed up daily. Backups are stored in a separate location. Recovery is tested at least annually with documented RTO and RPO.',
    objective: 'Ensure data can be recovered in the event of loss or corruption.',
    implementationGuidance: 'Enable automated daily backups on all databases. Store backups in a separate account/region. Define RTO (Recovery Time Objective) and RPO (Recovery Point Objective). Test recovery at least annually and document results.',
    testProcedure: 'Review backup configuration. Verify daily backups are enabled. Confirm backups are in a separate location. Review most recent recovery test report with RTO/RPO results.',
    remediationGuidance: 'Enable automated backups immediately. Run a recovery test and document results. Define RTO/RPO and confirm backups meet RPO target.',
    evidenceTypes: [
      { id: 'backup-config',  label: 'Backup configuration', description: 'Screenshot showing automated backups enabled with retention settings', required: true, acceptedFormats: ['png','pdf'], maxAgeDays: 90 },
      { id: 'recovery-test',  label: 'Recovery test results', description: 'Documentation of most recent recovery test with RTO/RPO outcomes', required: true, acceptedFormats: ['pdf'], maxAgeDays: 365 },
    ],
    connectorTests: [
      { connectorType: 'aws', testId: 'aws:rds:automated-backups', description: 'RDS automated backups enabled with 7+ day retention', passCriteria: 'backupRetentionPeriod >= 7 for all RDS instances' },
    ],
    tags: ['backup', 'recovery', 'rto', 'rpo'],
    createdAt: '2025-01-01T00:00:00Z',
    updatedAt: '2025-01-01T00:00:00Z',
  },

  // ── AI GOVERNANCE ──────────────────────────────────────────────────────────

  {
    _id: 'pcf:ai:ai-usage-policy',
    domain: 'ai-governance',
    subdomain: 'Policy',
    title: 'AI usage policy',
    statement: 'An AI usage policy exists, is communicated to all staff, and covers permitted and prohibited uses of AI tools including generative AI.',
    objective: 'Prevent inappropriate use of AI that could expose confidential data or introduce risk.',
    implementationGuidance: 'Define permitted AI tools. Prohibit use of personal AI accounts for company data. Require corporate AI accounts with data protection agreements. Address code generation, content generation, and data analysis use cases.',
    testProcedure: 'Review AI usage policy. Verify it covers generative AI. Confirm staff have acknowledged the policy. Check that approved AI tools have appropriate data protection terms.',
    remediationGuidance: 'Draft and publish AI usage policy. Conduct staff communication and acknowledgement. Review AI tool vendor agreements for data handling terms.',
    evidenceTypes: [
      { id: 'ai-policy',     label: 'AI usage policy', description: 'Current AI usage policy document', required: true, acceptedFormats: ['pdf','docx'], maxAgeDays: 365 },
      { id: 'ai-acknowledgement', label: 'Staff acknowledgement', description: 'Evidence that staff have acknowledged the AI policy', required: false, acceptedFormats: ['pdf','xlsx'], maxAgeDays: 365 },
    ],
    connectorTests: [],
    tags: ['ai', 'generative-ai', 'policy'],
    createdAt: '2025-01-01T00:00:00Z',
    updatedAt: '2025-01-01T00:00:00Z',
  },
]
