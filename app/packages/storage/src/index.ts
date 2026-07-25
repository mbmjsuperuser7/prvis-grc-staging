/**
 * @prvis/storage
 * S3-compatible evidence storage — MinIO in dev/prod (same VM)
 * Swap to Hetzner Object Storage by changing env vars only, zero code change.
 *
 * DATA RESIDENCY ENFORCED HERE:
 * Every operation requires a region. The region determines which MinIO instance
 * is used. Evidence for an EU tenant NEVER touches the US or APAC instance.
 */

import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
  HeadObjectCommand,
  ListObjectsV2Command,
} from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'
import { randomUUID } from 'crypto'

export type StorageRegion = 'us' | 'eu' | 'apac'

// ── Region → endpoint + bucket mapping ──────────────────────────────────────
function getConfig(region: StorageRegion): { endpoint: string; bucket: string } {
  const configs: Record<StorageRegion, { endpoint: string; bucket: string }> = {
    us:   {
      endpoint: process.env.MINIO_ENDPOINT_US   || 'http://minio-us.prvis.com:9000',
      bucket:   process.env.MINIO_BUCKET_US     || 'prvis-evidence-us',
    },
    eu:   {
      endpoint: process.env.MINIO_ENDPOINT_EU   || 'http://minio-eu.prvis.com:9000',
      bucket:   process.env.MINIO_BUCKET_EU     || 'prvis-evidence-eu',
    },
    apac: {
      endpoint: process.env.MINIO_ENDPOINT_APAC || 'http://minio-apac.prvis.com:9000',
      bucket:   process.env.MINIO_BUCKET_APAC   || 'prvis-evidence-apac',
    },
  }
  return configs[region]
}

function getClient(region: StorageRegion): S3Client {
  const { endpoint } = getConfig(region)
  return new S3Client({
    endpoint,
    region:                    region === 'eu' ? 'eu-west-1' : region === 'apac' ? 'ap-southeast-1' : 'us-east-1',
    credentials: {
      accessKeyId:     process.env.MINIO_ROOT_USER     || 'prvis',
      secretAccessKey: process.env.MINIO_ROOT_PASSWORD || '',
    },
    forcePathStyle: true, // required for MinIO
  })
}

// ── Key structure: orgId/controlId/evidenceId/filename ──────────────────────
// Strict per-org isolation — no cross-org key access possible
export function buildKey(orgId: string, controlId: string, evidenceId: string, filename: string): string {
  // Sanitise each segment — no path traversal possible
  const safe = (s: string) => s.replace(/[^a-zA-Z0-9_\-\.]/g, '_').slice(0, 100)
  return `${safe(orgId)}/${safe(controlId)}/${safe(evidenceId)}/${safe(filename)}`
}

// ── Upload evidence file ─────────────────────────────────────────────────────
export async function uploadEvidence(params: {
  orgId:       string
  controlId:   string
  region:      StorageRegion
  filename:    string
  contentType: string
  body:        Buffer | Uint8Array | string
  metadata?:   Record<string, string>
}): Promise<{ evidenceId: string; key: string; size: number }> {
  const { orgId, controlId, region, filename, contentType, body, metadata } = params
  const { bucket } = getConfig(region)
  const client      = getClient(region)
  const evidenceId  = randomUUID()
  const key         = buildKey(orgId, controlId, evidenceId, filename)
  const size        = Buffer.isBuffer(body) ? body.length : Buffer.from(body).length

  await client.send(new PutObjectCommand({
    Bucket:      bucket,
    Key:         key,
    Body:        body,
    ContentType: contentType,
    Metadata: {
      orgId,
      controlId,
      uploadedAt: new Date().toISOString(),
      ...metadata,
    },
  }))

  return { evidenceId, key, size }
}

// ── Generate presigned upload URL (client uploads directly, no server proxy) ─
export async function getPresignedUploadUrl(params: {
  orgId:       string
  controlId:   string
  region:      StorageRegion
  filename:    string
  contentType: string
  expiresIn?:  number // seconds, default 15 min
}): Promise<{ url: string; evidenceId: string; key: string }> {
  const { orgId, controlId, region, filename, contentType, expiresIn = 900 } = params
  const { bucket } = getConfig(region)
  const client     = getClient(region)
  const evidenceId = randomUUID()
  const key        = buildKey(orgId, controlId, evidenceId, filename)

  const url = await getSignedUrl(
    client,
    new PutObjectCommand({
      Bucket:      bucket,
      Key:         key,
      ContentType: contentType,
      Metadata: { orgId, controlId, uploadedAt: new Date().toISOString() },
    }),
    { expiresIn }
  )

  return { url, evidenceId, key }
}

// ── Generate presigned download URL ─────────────────────────────────────────
export async function getPresignedDownloadUrl(params: {
  orgId:      string  // enforced — must match key prefix
  region:     StorageRegion
  key:        string
  filename?:  string
  expiresIn?: number
}): Promise<string> {
  const { orgId, region, key, filename, expiresIn = 3600 } = params
  const { bucket } = getConfig(region)
  const client     = getClient(region)

  // ENFORCE: key must start with orgId/ — prevent cross-org access
  if (!key.startsWith(`${orgId}/`)) {
    throw new Error(`Access denied: key does not belong to org ${orgId}`)
  }

  return getSignedUrl(
    client,
    new GetObjectCommand({
      Bucket:                     bucket,
      Key:                        key,
      ResponseContentDisposition: filename ? `attachment; filename="${filename}"` : undefined,
    }),
    { expiresIn }
  )
}

// ── Delete evidence file ─────────────────────────────────────────────────────
export async function deleteEvidence(params: {
  orgId:  string
  region: StorageRegion
  key:    string
}): Promise<void> {
  const { orgId, region, key } = params
  const { bucket } = getConfig(region)
  const client     = getClient(region)

  if (!key.startsWith(`${orgId}/`)) {
    throw new Error(`Access denied: key does not belong to org ${orgId}`)
  }

  await client.send(new DeleteObjectCommand({ Bucket: bucket, Key: key }))
}

// ── Check file exists ────────────────────────────────────────────────────────
export async function evidenceExists(params: {
  orgId:  string
  region: StorageRegion
  key:    string
}): Promise<boolean> {
  const { orgId, region, key } = params
  if (!key.startsWith(`${orgId}/`)) return false
  const { bucket } = getConfig(region)
  const client     = getClient(region)
  try {
    await client.send(new HeadObjectCommand({ Bucket: bucket, Key: key }))
    return true
  } catch {
    return false
  }
}

// ── List org's evidence files (for audit/export) ─────────────────────────────
export async function listOrgEvidence(params: {
  orgId:  string
  region: StorageRegion
}): Promise<{ key: string; size: number; lastModified: Date }[]> {
  const { orgId, region } = params
  const { bucket } = getConfig(region)
  const client     = getClient(region)

  const res = await client.send(new ListObjectsV2Command({
    Bucket: bucket,
    Prefix: `${orgId}/`,
  }))

  return (res.Contents || []).map(obj => ({
    key:          obj.Key!,
    size:         obj.Size || 0,
    lastModified: obj.LastModified || new Date(),
  }))
}
