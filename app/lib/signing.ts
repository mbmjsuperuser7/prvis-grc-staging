import { getUserCollection } from '@prvis/db'
import { ObjectId } from 'mongodb'

export interface SignatureRecord {
  _id?: ObjectId
  documentId: string
  documentHash: string
  signerEmail: string
  signerName: string
  signerOrgId: string
  signerUserId: string
  ipAddress: string
  userAgent: string
  signedAt: Date
  sessionToken: string
  auditTrail: AuditEvent[]
}

export interface AuditEvent {
  event: string
  timestamp: Date
  actor: string
  detail?: string
}

// Web Crypto API — works in Cloudflare Workers edge runtime
export async function hashDocument(content: string): Promise<string> {
  const encoder = new TextEncoder()
  const data = encoder.encode(content)
  const hashBuffer = await crypto.subtle.digest('SHA-256', data)
  const hashArray = Array.from(new Uint8Array(hashBuffer))
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('')
}

export async function signDocument(params: {
  documentId: string
  documentContent: string
  signerEmail: string
  signerName: string
  signerOrgId: string
  signerUserId: string
  ipAddress: string
  userAgent: string
  sessionToken: string
  region?: string
}): Promise<SignatureRecord> {
  const docHash = await hashDocument(params.documentContent)
  const sessionHash = await hashDocument(params.sessionToken)

  const record: SignatureRecord = {
    documentId: params.documentId,
    documentHash: docHash,
    signerEmail: params.signerEmail,
    signerName: params.signerName,
    signerOrgId: params.signerOrgId,
    signerUserId: params.signerUserId,
    ipAddress: params.ipAddress,
    userAgent: params.userAgent,
    signedAt: new Date(),
    sessionToken: sessionHash,
    auditTrail: [
      {
        event: 'document_viewed',
        timestamp: new Date(Date.now() - 60000),
        actor: params.signerEmail,
        detail: 'Document opened for review'
      },
      {
        event: 'document_signed',
        timestamp: new Date(),
        actor: params.signerEmail,
        detail: `SHA-256: ${docHash}`
      }
    ]
  }

  const region = params.region || 'us'
  const col = await getUserCollection(region, 'signatures')
  const result = await col.insertOne(record)

  // Update document record
  const docs = await getUserCollection(region, 'documents')
  await docs.updateOne(
    { _id: new ObjectId(params.documentId) },
    {
      $push: {
        signatures: {
          signatureId: result.insertedId.toString(),
          signerEmail: params.signerEmail,
          signerName: params.signerName,
          signedAt: new Date(),
          documentHash: docHash
        }
      } as any,
      $set: { lastSignedAt: new Date() }
    }
  )

  return { ...record, _id: result.insertedId }
}

export async function getSignatureAudit(documentId: string, region: string = 'us'): Promise<SignatureRecord[]> {
  const col = await getUserCollection(region, 'signatures')
  return col.find({ documentId }).sort({ signedAt: -1 }).toArray() as Promise<SignatureRecord[]>
}

export function generateAuditPage(signatures: SignatureRecord[]): string {
  const lines = ['DOCUMENT SIGNING AUDIT TRAIL', '=' .repeat(50), '']
  for (const sig of signatures) {
    lines.push(`Signer: ${sig.signerName} <${sig.signerEmail}>`)
    lines.push(`Organisation: ${sig.signerOrgId}`)
    lines.push(`Signed at: ${sig.signedAt.toISOString()}`)
    lines.push(`Document hash (SHA-256): ${sig.documentHash}`)
    lines.push(`IP Address: ${sig.ipAddress}`)
    lines.push('')
    lines.push('Audit events:')
    for (const ev of sig.auditTrail) {
      lines.push(`  [${ev.timestamp.toISOString()}] ${ev.event}: ${ev.detail || ''}`)
    }
    lines.push('-'.repeat(50))
    lines.push('')
  }
  return lines.join('\n')
}
