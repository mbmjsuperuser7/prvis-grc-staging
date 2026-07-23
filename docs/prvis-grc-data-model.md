# Prvis GRC — Data Model, Evidence Architecture & Storage Design

**Version:** 2.0  
**Date:** June 2026  
**Status:** Implemented — see implementation notes  
**Owner:** Vikas K.

---

## 1. Purpose

This document defines:
- The complete GRC data model for Prvis (multitenant, region-enforced)
- The evidence traceability chain: Framework → Requirement → PCF Control → Evidence File
- Storage architecture for evidence files
- FR (Functional Requirements), NFR (Non-Functional Requirements)
- Migration path from current MinIO containers to production Atlas/object storage

---

## 2. The Evidence Traceability Chain

Every evidence file in Prvis must be traceable through this exact chain:

```
Purchased Framework (e.g. ISO 27001)
  └── Framework Requirement (e.g. A.8.5 — Secure authentication)
       └── PCF Control (e.g. pcf:ac:mfa-privileged — MFA for privileged access)
            └── Evidence Item (e.g. "Okta MFA enforcement report — 19 Jun 2026")
                 ├── Storage: MinIO/S3 → bucket/orgId/controlId/evidenceId/filename.pdf
                 ├── Metadata: Atlas grc_evidence_registry collection
                 └── Audit trail: who uploaded, when, reviewed by whom, expiry
```

**Why this matters:**
- An auditor asking "prove you satisfy ISO 27001 A.8.5" must be able to trace directly to specific evidence files
- One evidence file can satisfy multiple requirements across multiple frameworks (define once, reuse everywhere)
- Evidence expiry is tracked — a screenshot from 18 months ago does not satisfy a control requiring evidence < 90 days old

### 2.1 Example Trace

| Layer | Value |
|---|---|
| Framework purchased | ISO 27001:2022 |
| Framework requirement | A.8.5 — Secure authentication |
| Mapped PCF control | `pcf:ac:mfa-privileged` |
| Evidence item title | Okta MFA enforcement report |
| Evidence type | `auto_collected` (via Okta connector) |
| Storage key | `org_abc123/pcf:ac:mfa-privileged/evid_xyz/okta-mfa-report-2026-06.pdf` |
| MinIO bucket | `prvis-evidence-eu` (org is EU-region) |
| Atlas registry | `grc_evidence_registry` collection, `orgId: "org_abc123"` |
| Status | `valid` — collected 2026-06-19, expires 2026-09-17 (90 days) |
| Also satisfies | SOC 2 CC6.1, SOC 2 CC6.3, HIPAA 164.312(d), NIS2 Art.21(2)(i) |

---

## 3. System Architecture — Storage Layers

### 3.1 Three Storage Layers

```
┌─────────────────────────────────────────────────────────────────┐
│  Layer 1: System Data (Prvis-owned, shared, no tenant data)     │
│  MongoDB Atlas — prvis_system DB (Americas cluster)             │
│  Collections:                                                   │
│    frameworks          — framework catalogue                    │
│    framework_requirements — raw clauses/criteria/articles       │
│    pcf_controls        — Prvis Control Framework (PCF)          │
│    control_req_map     — PCF control → framework requirement    │
│    policy_templates    — policy document templates              │
│    test_definitions    — automated test definitions             │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│  Layer 2: Tenant Metadata (per-org, region-enforced)            │
│  MongoDB Atlas — grc DB (US / EU / APAC cluster per org)        │
│  ALL documents have orgId. Queried via getOrgCollection().      │
│  Collections:                                                   │
│    grc_controls        — org's control statuses + owners        │
│    grc_evidence_registry — evidence file metadata               │
│    grc_policies        — org's policy documents                 │
│    grc_remediation_tasks — tasks from failing controls          │
│    grc_test_results    — automated test outcomes                │
│    grc_soa             — ISO 27001 Statement of Applicability   │
│    grc_ropa            — GDPR Records of Processing Activities  │
│    grc_dpias           — GDPR Data Protection Impact Assessments│
│    grc_baa_inventory   — HIPAA Business Associate Agreements    │
│    grc_risk_register   — org risk register                      │
│    grc_trust_center    — trust center config + documents        │
│    grc_audit_engagements — external auditor workspace           │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│  Layer 3: Evidence Files (binary, per-org, region-enforced)     │
│  Current: MinIO (Docker containers on host1)                    │
│  Future:  Hetzner Object Storage (S3-compatible, same API)      │
│  Buckets:                                                       │
│    prvis-evidence-us   — Americas tenants                       │
│    prvis-evidence-eu   — EU/EMEA tenants                        │
│    prvis-evidence-apac — APAC tenants                           │
│  Key structure: {orgId}/{pcfControlId}/{evidenceId}/{filename}  │
│  Access: presigned URLs only (server generates, never proxies)  │
│  Retention: 7 years minimum (audit requirement)                 │
│  Versioning: enabled (evidence cannot be silently overwritten)  │
└─────────────────────────────────────────────────────────────────┘
```

### 3.2 Current vs Future Storage

| | Current (MVP) | Future (scale) |
|---|---|---|
| Evidence files | MinIO in Docker (host1) | Hetzner Object Storage (S3-compatible) |
| Code change needed | None — same API | Change 3 env vars per region |
| Cost | Included in server cost | €6.49/month per region bucket |
| Capacity | Limited to host1 disk | Unlimited |
| Trigger | When host1 disk > 70% | Or when first paying customer |

**Migration plan (zero downtime):**
1. Create Hetzner Object Storage buckets (3 regions)
2. Update env vars: `MINIO_ENDPOINT_*` → Hetzner endpoints
3. Run `migrate-evidence.sh` (sync existing objects via `mc mirror`)
4. Verify checksums
5. Remove MinIO containers

---

## 4. Multitenant Isolation — How It Works

### 4.1 At the Database Layer

All tenant GRC collections go through `getOrgCollection(region, collection, orgId)` which returns a wrapped MongoDB collection that injects `orgId` into every query automatically:

```typescript
// EVERY operation automatically scoped to orgId
const col = await getOrgCollection(region, 'controls', orgId)

col.find({ frameworkId: 'soc2' })
// → db.grc_controls.find({ orgId: 'org_abc', frameworkId: 'soc2' })

col.insertOne({ pcfControlId: 'pcf:ac:mfa', status: 'passing' })
// → db.grc_controls.insertOne({ orgId: 'org_abc', pcfControlId: '...', ... })
```

A developer cannot accidentally query without orgId — the helper enforces it.

### 4.2 At the Storage Layer

Evidence file keys are prefixed with orgId:
```
org_abc123/pcf:ac:mfa-privileged/evid_xyz789/okta-mfa-report.pdf
```

Presigned URL generation checks `key.startsWith(orgId + '/')` before signing. An API cannot generate a presigned URL for another org's files — enforced in `@prvis/storage`:

```typescript
// In getPresignedDownloadUrl():
if (!key.startsWith(`${orgId}/`)) {
  throw new Error(`Access denied: key does not belong to org ${orgId}`)
}
```

### 4.3 At the API Layer

Every GRC API route:
1. Extracts `orgId` from the verified session claims
2. Passes `orgId` to `getOrgCollection()` 
3. Never accepts `orgId` from the request body/params

---

## 5. Functional Requirements (FR)

### FR-GRC-001: Framework Traceability
Every evidence file MUST be linked to at least one PCF control, which MUST be mapped to at least one framework requirement. Orphaned evidence (not linked to any control) is invalid.

### FR-GRC-002: Cross-Framework Mapping
A single PCF control MUST be able to satisfy requirements across multiple frameworks. Example: `pcf:ac:mfa-privileged` satisfies SOC 2 CC6.3, ISO 27001 A.8.5, HIPAA 164.312(d), NIS2 Art.21(2)(i), and FedRAMP IA-2 simultaneously.

### FR-GRC-003: Evidence Expiry
Every evidence item MUST have a `maxAgeDays` per evidence type. The system MUST flag evidence as `expired` when `collectedAt + maxAgeDays < today`. Expired evidence does NOT count toward control status.

### FR-GRC-004: Control Status Computation
Control status MUST be computed, not manually set. Status = `passing` only when:
- At least one non-expired evidence item exists for each required evidence type, OR
- All applicable automated connector tests are passing
Manual override allowed only with documented justification.

### FR-GRC-005: Org Data Residency
Evidence files MUST be stored in the bucket matching the org's chosen region. The API MUST reject evidence uploads if the requested region does not match the org's configured region.

### FR-GRC-006: Evidence Versioning
Evidence files MUST be versioned. Uploading a new version does not delete the previous version. Auditors can request specific historical versions.

### FR-GRC-007: Audit Trail
Every change to control status, evidence upload/deletion, and policy approval MUST be recorded with timestamp, actor (kcUserId), and action. Audit trail is immutable — append only.

### FR-GRC-008: Statement of Applicability (ISO 27001)
For ISO 27001, a Statement of Applicability page MUST exist per org. Every Annex A control (93 controls) MUST have: included/excluded status, justification, implementation status, owner. SoA must be exportable as PDF.

### FR-GRC-009: ROPA (GDPR)
For GDPR, a Records of Processing Activities register MUST exist per org. Each entry covers: processing activity, purpose, lawful basis, data categories, data subjects, processors, third-country transfers, retention period, DPIA required.

### FR-GRC-010: Trust Center
Every org MUST be able to publish a trust center at `trust.prvis.com/[org-slug]`. Trust center shows: certifications, subprocessors, security overview, documents (gated by access level: public / email / NDA).

---

## 6. Non-Functional Requirements (NFR)

### NFR-GRC-001: Isolation — Zero Cross-Tenant Data Access
No API call MUST ever return data from a different org. Enforced at: DB query layer (getOrgCollection), storage layer (key prefix check), API layer (orgId from session only). Verified by automated tests.

### NFR-GRC-002: Data Residency — Legally Enforceable
EU org evidence MUST only ever touch the EU MinIO/S3 bucket. APAC org evidence MUST only touch APAC bucket. Region is set at org creation and CANNOT be changed without a formal migration process with data verification.

### NFR-GRC-003: Evidence Immutability
Once evidence is uploaded and linked to a control, it MUST NOT be deletable without an audit record. Physical deletion requires admin + justification. Soft-delete (status: `superseded`) is the default path.

### NFR-GRC-004: Performance
- Control list page (all requirements for a framework): < 500ms
- Evidence upload (presigned URL generation): < 200ms
- Automated test run (per connector, per org): < 30s

### NFR-GRC-005: Storage Migration Path
The storage layer MUST be swappable from MinIO to Hetzner Object Storage (or any S3-compatible service) by changing environment variables only. Zero code changes required.

### NFR-GRC-006: 7-Year Retention
Evidence files MUST be retained for 7 years minimum (2,555 days). This is enforced at the bucket lifecycle policy level, not application level.

### NFR-GRC-007: Audit Log Immutability
Audit log entries MUST be append-only. No UPDATE or DELETE operations on audit log collections. Enforced by MongoDB collection-level write rules.

---

## 7. Atlas Collections — MongoDB Index Requirements

### grc_controls
```javascript
{ orgId: 1, frameworkId: 1, pcfControlId: 1 }  // unique composite
{ orgId: 1, status: 1 }                          // status dashboard queries
{ orgId: 1, ownerId: 1 }                         // owner workload queries
```

### grc_evidence_registry
```javascript
{ orgId: 1, controlIds: 1 }  // evidence per control
{ orgId: 1, status: 1 }       // expired evidence queries
{ orgId: 1, expiresAt: 1 }    // expiry monitoring
```

### grc_remediation_tasks
```javascript
{ orgId: 1, status: 1, priority: 1 }  // task dashboard
{ orgId: 1, pcfControlId: 1 }          // tasks per control
{ orgId: 1, assigneeId: 1 }            // assigned tasks per user
```

---

## 8. ⚠️ Migration Notes

### 8.1 MinIO Containers → Atlas Object Storage

**Current state:** Three MinIO Docker containers running on host1 (10.10.0.110/111/112).

**These containers are temporary.** They exist to unblock development without requiring Hetzner Object Storage provisioning. When to migrate:
- When host1 disk usage exceeds 70%, OR
- When first paying enterprise customer onboards, OR
- Before any SOC 2 or ISO 27001 audit engagement

**Migration steps:**
```bash
# 1. Provision Hetzner Object Storage buckets (3 regions)
# 2. Update .env:
MINIO_ENDPOINT_US=https://[bucket].fsn1.your-objectstorage.com
MINIO_ENDPOINT_EU=https://[bucket].hel1.your-objectstorage.com
MINIO_ENDPOINT_APAC=https://[bucket].sin1.your-objectstorage.com
# 3. Sync existing data (mc mirror from MinIO to Hetzner)
# 4. Verify checksums
# 5. docker compose stop minio-us minio-eu minio-apac
# 6. Remove MinIO service definitions from docker-compose.yml
```

Zero application code changes required.

### 8.2 System DB Seeding

Before the GRC compliance engine is usable, the system DB must be seeded:
```bash
cd /opt/prvis
npx ts-node scripts/seed-grc-system.ts
```

This populates `prvis_system` with frameworks, PCF controls, and mappings. Safe to re-run — uses upsert.

---

## 9. PCF Control Library — Current State

15 controls across 14 domains as of June 2026. Target: 60+ controls covering all domains with full connector test coverage.

| Domain | Controls Built | Target |
|---|---|---|
| Access Control | 3 | 8 |
| Change Management | 2 | 5 |
| Risk Management | 1 | 3 |
| Incident Response | 1 | 4 |
| Vulnerability Management | 1 | 3 |
| Data Protection | 2 | 5 |
| Monitoring & Logging | 1 | 3 |
| Vendor Management | 1 | 3 |
| Personnel Security | 1 | 3 |
| Business Continuity | 1 | 3 |
| AI Governance | 1 | 4 |
| Network Security | 0 | 4 |
| Physical Security | 0 | 2 |
| Cryptography | 0 | 3 |
| Compliance Governance | 0 | 3 |

---

## 10. Outstanding Items

| Item | Priority | Notes |
|---|---|---|
| Evidence upload API + UI | P0 | Users cannot upload evidence yet |
| Control detail page | P0 | Shows statement, evidence, tests, tasks |
| Remediation task creation from failing controls | P0 | Core workflow |
| Automated connector tests (AWS, Okta, GitHub) | P1 | Currently stubs |
| SoA page (ISO 27001) | P1 | Required for certification |
| ROPA page (GDPR) | P1 | Required for GDPR compliance |
| Policy library + generation | P1 | Templates exist, UI not built |
| Trust center | P2 | Revenue driver |
| Auditor workspace | P2 | External auditor access |
| PCF control expansion (60+ controls) | P1 | 15 built, 45+ needed |
| System DB seeder run on Hetzner | P0 | Must run before GRC is usable |
| MinIO → Hetzner Object Storage migration | When needed | See §8.1 |
