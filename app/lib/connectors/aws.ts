/**
 * AWS connector scanner — real API calls via @aws-sdk
 * Checks security configurations against SOC 2 and ISO 27001 controls.
 * Credentials stored in MongoDB via account.prvis.com/connectors.
 */

import { CloudTrailClient, DescribeTrailsCommand, GetTrailStatusCommand } from '@aws-sdk/client-cloudtrail'
import { S3Client, GetPublicAccessBlockCommand, ListBucketsCommand, GetBucketEncryptionCommand } from '@aws-sdk/client-s3'
import { IAMClient, GetAccountSummaryCommand, GetAccountPasswordPolicyCommand, ListAccessKeysCommand, ListUsersCommand, GenerateCredentialReportCommand, GetCredentialReportCommand } from '@aws-sdk/client-iam'
import { EC2Client, DescribeSecurityGroupsCommand, DescribeVolumesCommand, DescribeVpcsCommand, DescribeFlowLogsCommand } from '@aws-sdk/client-ec2'
import { ConfigServiceClient, DescribeConfigurationRecordersCommand, DescribeConfigurationRecorderStatusCommand } from '@aws-sdk/client-config-service'
import { GuardDutyClient, ListDetectorsCommand, GetDetectorCommand } from '@aws-sdk/client-guardduty'

export type ConnectorFinding = {
  control:   string
  pass:      boolean
  message:   string
  evidence:  Record<string,any>
  severity?: 'critical' | 'high' | 'medium' | 'low'
}

function makeClients(accessKeyId: string, secretAccessKey: string, region: string) {
  const creds = { credentials: { accessKeyId, secretAccessKey }, region }
  return {
    cloudtrail: new CloudTrailClient(creds),
    s3:         new S3Client({ ...creds, region: 'us-east-1' }), // S3 is global
    iam:        new IAMClient({ ...creds, region: 'us-east-1' }), // IAM is global
    ec2:        new EC2Client(creds),
    config:     new ConfigServiceClient(creds),
    guardduty:  new GuardDutyClient(creds),
  }
}

export async function scanAWS(credentials: {
  accessKeyId:     string
  secretAccessKey: string
  region:          string
  accountId?:      string
}): Promise<ConnectorFinding[]> {
  const findings: ConnectorFinding[] = []
  const { accessKeyId, secretAccessKey, region } = credentials

  if (!accessKeyId || !secretAccessKey || !region) {
    return [{ control:'cc6.1', pass:false, message:'AWS credentials not configured', evidence:{}, severity:'critical' }]
  }

  const c = makeClients(accessKeyId, secretAccessKey, region)

  // ── CloudTrail — CC7.2, A8.15 ─────────────────────────────────────────────
  try {
    const trails = await c.cloudtrail.send(new DescribeTrailsCommand({ includeShadowTrails: false }))
    const multiRegion = (trails.trailList || []).filter(t => t.IsMultiRegionTrail)

    if (multiRegion.length === 0) {
      findings.push({
        control: 'a8.15', pass: false, severity: 'high',
        message: 'No multi-region CloudTrail trail found. Audit logs incomplete.',
        evidence: { trailCount: trails.trailList?.length || 0, region },
      })
    } else {
      // Check if trail is actually logging
      const trail     = multiRegion[0]
      const status    = await c.cloudtrail.send(new GetTrailStatusCommand({ Name: trail.TrailARN! }))
      const isLogging = status.IsLogging === true
      findings.push({
        control: 'a8.15', pass: isLogging, severity: 'high',
        message: isLogging
          ? `CloudTrail multi-region trail '${trail.Name}' is active and logging.`
          : `CloudTrail trail '${trail.Name}' exists but logging is DISABLED.`,
        evidence: { trailName: trail.Name, trailArn: trail.TrailARN, isLogging, region },
      })
    }
  } catch (e: any) {
    findings.push({ control:'a8.15', pass:false, severity:'medium',
      message: `CloudTrail check failed: ${String(e.message || e).slice(0,120)}`,
      evidence: { error: String(e.message || e) } })
  }

  // ── S3 public access block — CC6.1 ────────────────────────────────────────
  try {
    const block = await c.s3.send(new GetPublicAccessBlockCommand({ AccountId: credentials.accountId }))
    const cfg   = block.PublicAccessBlockConfiguration || {}
    const allBlocked = cfg.BlockPublicAcls && cfg.BlockPublicPolicy && cfg.IgnorePublicAcls && cfg.RestrictPublicBuckets
    findings.push({
      control: 'cc6.1', pass: !!allBlocked, severity: 'high',
      message: allBlocked
        ? 'S3 account-level public access block is fully enabled.'
        : `S3 public access block not fully enabled — ${[
            !cfg.BlockPublicAcls     && 'BlockPublicAcls',
            !cfg.BlockPublicPolicy   && 'BlockPublicPolicy',
            !cfg.IgnorePublicAcls    && 'IgnorePublicAcls',
            !cfg.RestrictPublicBuckets && 'RestrictPublicBuckets',
          ].filter(Boolean).join(', ')} disabled.`,
      evidence: { ...cfg },
    })
  } catch (e: any) {
    // AccountId not provided — check per-bucket
    try {
      const buckets = await c.s3.send(new ListBucketsCommand({}))
      let publicBuckets = 0
      const bucketResults: any[] = []
      for (const bucket of (buckets.Buckets || []).slice(0, 20)) {
        try {
          const b = await c.s3.send(new GetPublicAccessBlockCommand({ Bucket: bucket.Name }))
          const cfg = b.PublicAccessBlockConfiguration || {}
          const blocked = cfg.BlockPublicAcls && cfg.BlockPublicPolicy && cfg.IgnorePublicAcls && cfg.RestrictPublicBuckets
          if (!blocked) publicBuckets++
          bucketResults.push({ name: bucket.Name, blocked })
        } catch { bucketResults.push({ name: bucket.Name, blocked: false }); publicBuckets++ }
      }
      findings.push({
        control: 'cc6.1', pass: publicBuckets === 0, severity: 'high',
        message: publicBuckets === 0
          ? `All ${bucketResults.length} S3 buckets have public access blocked.`
          : `${publicBuckets} S3 bucket(s) do not have full public access blocking.`,
        evidence: { buckets: bucketResults, totalChecked: bucketResults.length },
      })
    } catch (e2: any) {
      findings.push({ control:'cc6.1', pass:false, severity:'high',
        message: `S3 check failed: ${String(e2.message||e2).slice(0,120)}`,
        evidence: { error: String(e2.message||e2) } })
    }
  }

  // ── IAM root MFA — CC6.3, A8.5 ────────────────────────────────────────────
  try {
    const summary = await c.iam.send(new GetAccountSummaryCommand({}))
    const map     = summary.SummaryMap || {}
    const rootMfa = (map['AccountMFAEnabled'] || 0) === 1
    findings.push({
      control: 'cc6.3', pass: rootMfa, severity: 'critical',
      message: rootMfa
        ? 'Root account MFA is enabled.'
        : 'Root account MFA is NOT enabled. This is a critical security gap.',
      evidence: { accountMFAEnabled: map['AccountMFAEnabled'], accountAccessKeysPresent: map['AccountAccessKeysPresent'] },
    })

    // Root access keys should not exist
    const rootKeys = (map['AccountAccessKeysPresent'] || 0) > 0
    findings.push({
      control: 'a8.5', pass: !rootKeys, severity: 'critical',
      message: rootKeys
        ? 'Root account has active access keys. These must be deleted immediately.'
        : 'Root account has no active access keys — good.',
      evidence: { accountAccessKeysPresent: map['AccountAccessKeysPresent'] },
    })
  } catch (e: any) {
    findings.push({ control:'cc6.3', pass:false, severity:'critical',
      message: `IAM root check failed: ${String(e.message||e).slice(0,120)}`,
      evidence: { error: String(e.message||e) } })
  }

  // ── IAM password policy — A8.5 ───────────────────────────────────────────
  try {
    const policy = await c.iam.send(new GetAccountPasswordPolicyCommand({}))
    const p      = policy.PasswordPolicy || {}
    const strong = (p.MinimumPasswordLength || 0) >= 12 && p.RequireUppercaseCharacters && p.RequireLowercaseCharacters && p.RequireNumbers
    findings.push({
      control: 'a8.5', pass: !!strong, severity: 'medium',
      message: strong
        ? `IAM password policy enforces complexity (min ${p.MinimumPasswordLength} chars, upper+lower+numbers).`
        : `IAM password policy is weak — min length: ${p.MinimumPasswordLength || 'not set'}.`,
      evidence: { ...p },
    })
  } catch (e: any) {
    findings.push({ control:'a8.5', pass:false, severity:'medium',
      message: 'IAM password policy not set — console password logins have no complexity requirements.',
      evidence: { error: String(e.message||e) } })
  }

  // ── EC2 security groups — no wide-open SSH/RDP — A8.20 ───────────────────
  try {
    const sgs  = await c.ec2.send(new DescribeSecurityGroupsCommand({ Filters: [{ Name:'ip-permission.cidr', Values:['0.0.0.0/0'] }] }))
    const risky: any[] = []
    for (const sg of (sgs.SecurityGroups || [])) {
      for (const perm of (sg.IpPermissions || [])) {
        const fromPort = perm.FromPort || 0
        const toPort   = perm.ToPort   || 0
        const openPorts = [22, 3389, 3306, 5432, 27017, 6379, 9200]
        const isRisky   = openPorts.some(p => fromPort <= p && toPort >= p)
        if (isRisky) {
          risky.push({ sgId: sg.GroupId, sgName: sg.GroupName, fromPort, toPort, protocol: perm.IpProtocol })
        }
      }
    }
    findings.push({
      control: 'a8.20', pass: risky.length === 0, severity: 'high',
      message: risky.length === 0
        ? 'No security groups expose SSH, RDP, or database ports to 0.0.0.0/0.'
        : `${risky.length} security group rule(s) expose sensitive ports to 0.0.0.0/0.`,
      evidence: { riskyRules: risky, region },
    })
  } catch (e: any) {
    findings.push({ control:'a8.20', pass:false, severity:'high',
      message: `EC2 security group check failed: ${String(e.message||e).slice(0,120)}`,
      evidence: { error: String(e.message||e) } })
  }

  // ── EBS encryption at rest — CC6.7, A8.24 ───────────────────────────────
  try {
    const vols    = await c.ec2.send(new DescribeVolumesCommand({ MaxResults: 100 }))
    const volumes = vols.Volumes || []
    const unencrypted = volumes.filter(v => !v.Encrypted)
    findings.push({
      control: 'a8.24', pass: unencrypted.length === 0, severity: 'high',
      message: unencrypted.length === 0
        ? `All ${volumes.length} EBS volumes are encrypted at rest.`
        : `${unencrypted.length} EBS volume(s) are NOT encrypted: ${unencrypted.slice(0,3).map(v=>v.VolumeId).join(', ')}`,
      evidence: { total: volumes.length, unencrypted: unencrypted.length, examples: unencrypted.slice(0,5).map(v=>v.VolumeId) },
    })
  } catch (e: any) {
    findings.push({ control:'a8.24', pass:false, severity:'high',
      message: `EBS encryption check failed: ${String(e.message||e).slice(0,120)}`,
      evidence: { error: String(e.message||e) } })
  }

  // ── VPC Flow Logs — A8.15 ────────────────────────────────────────────────
  try {
    const vpcs     = await c.ec2.send(new DescribeVpcsCommand({}))
    const vpcIds   = (vpcs.Vpcs || []).map(v => v.VpcId!)
    const flowLogs = await c.ec2.send(new DescribeFlowLogsCommand({ Filter: [{ Name:'resource-id', Values: vpcIds }] }))
    const covered  = new Set((flowLogs.FlowLogs||[]).filter(f=>f.FlowLogStatus==='ACTIVE').map(f=>f.ResourceId))
    const missing  = vpcIds.filter(id => !covered.has(id))
    findings.push({
      control: 'a8.15', pass: missing.length === 0, severity: 'medium',
      message: missing.length === 0
        ? `VPC Flow Logs enabled on all ${vpcIds.length} VPC(s).`
        : `${missing.length} VPC(s) have no Flow Logs: ${missing.join(', ')}`,
      evidence: { vpcCount: vpcIds.length, withFlowLogs: covered.size, missing },
    })
  } catch (e: any) {
    findings.push({ control:'a8.15', pass:false, severity:'medium',
      message: `VPC Flow Logs check failed: ${String(e.message||e).slice(0,120)}`,
      evidence: { error: String(e.message||e) } })
  }

  // ── AWS Config enabled — CC9.1 ───────────────────────────────────────────
  try {
    const recorders = await c.config.send(new DescribeConfigurationRecordersCommand({}))
    const statuses  = await c.config.send(new DescribeConfigurationRecorderStatusCommand({}))
    const recording = (statuses.ConfigurationRecordersStatus || []).some(s => s.recording)
    findings.push({
      control: 'cc9.1', pass: recording, severity: 'medium',
      message: recording
        ? 'AWS Config is enabled and recording.'
        : 'AWS Config is not enabled — configuration changes are not tracked.',
      evidence: { recorderCount: recorders.ConfigurationRecorders?.length || 0, recording },
    })
  } catch (e: any) {
    findings.push({ control:'cc9.1', pass:false, severity:'medium',
      message: `AWS Config check failed: ${String(e.message||e).slice(0,120)}`,
      evidence: { error: String(e.message||e) } })
  }

  // ── GuardDuty enabled — CC7.2 ───────────────────────────────────────────
  try {
    const detectors = await c.guardduty.send(new ListDetectorsCommand({}))
    const ids       = detectors.DetectorIds || []
    if (ids.length === 0) {
      findings.push({ control:'cc7.2', pass:false, severity:'high',
        message: 'GuardDuty is not enabled in this region.',
        evidence: { region } })
    } else {
      const detector = await c.guardduty.send(new GetDetectorCommand({ DetectorId: ids[0] }))
      const enabled  = detector.Status === 'ENABLED'
      findings.push({ control:'cc7.2', pass:enabled, severity:'high',
        message: enabled
          ? `GuardDuty is enabled (${detector.FindingPublishingFrequency}).`
          : 'GuardDuty detector exists but is DISABLED.',
        evidence: { detectorId: ids[0], status: detector.Status, frequency: detector.FindingPublishingFrequency },
      })
    }
  } catch (e: any) {
    findings.push({ control:'cc7.2', pass:false, severity:'high',
      message: `GuardDuty check failed: ${String(e.message||e).slice(0,120)}`,
      evidence: { error: String(e.message||e) } })
  }

  return findings
}
