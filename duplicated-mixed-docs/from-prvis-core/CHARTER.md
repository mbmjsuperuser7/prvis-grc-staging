# prvis-core — Charter & Architecture

> Authoritative source of truth for prvis-core. Reason from this before any build or task.
> Companion planning docs live in `prvis-ai/docs/` (GOALS, decisions, tech-stack, strip-down-plan, upstreams, business-requirements). This document is the prvis-core-specific charter.

---

## 1. What prvis-core IS

prvis-core is the **server-side security product** of the prvis platform: a curated set of best-in-class open-source security tools, each **forked and stripped to barebones**, then **married as ONE prvis-branded product** with entitlement-gated information flow. Hosted as **SaaS (prvis-hosted)**.

The customer interacts with it **only through prvis** — dashboards, UI, reports, operations. **Nobody ever logs into Wazuh, DefectDojo, or any underlying tool.** The tools are headless engines behind a prvis façade.

**Not** prvis-ai (Aria, brain-gateway, OpenHands, mem0, voice — separate, prvis-hosted, called outbound). **Not** the prvis SaaS web app (login/account/grc/marketing). Those are separate projects/repos.

## 2. Position in the data flow

```
Uniper (endpoint agent, on customer devices; a bundle of agent modules)
   │        Uniper loads only the tool-agents the customer is entitled to
   ▼
Uni (per-customer server-side relay)
   │
   ▼
prvis-core (this repo — the married OSS stack + shared infra + prvis layer)
```

- **Uniper** = endpoint agent (Win/Lin/macOS). A *combination of multiple agents* — it loads the Wazuh agent, MDM agent, etc., gated by entitlement. Deployable customer-side or prvis-side.
- **Uni** = per-customer server-side relay. WebSocket mTLS. Aggregates/forwards to core; pushes config/rules/certs/commands down.
- **prvis-core** = SaaS. Where the tools live, married.

## 3. The hard resource target (non-negotiable)

- **Box:** 8GB Hetzner, dedicated to prvis-core. host1 already runs prvis frontend + Keycloak; host2 runs only Aria + OpenProject (no impact on core).
- **Working set:** ~**5.6–6GB** for the full stack, leaving ~2GB for OS/Docker/burst.
- **Capacity:** **1,500–3,000 assets** full-stack (all tools active), stable.
- **10,000 assets (100×100 full subscription) = a future 16GB tier**, out of scope for this box.
- **Stability bar:** full crash-protection, no runtime OOM, no instability under load. This is a *design requirement*, enforced at the compose/resource layer (hard mem limits, reservations, restart policies, healthchecks, OpenSearch heap caps + circuit breakers, OOM/swap policy). Nothing may balloon and take the box down.

## 3.5 Tenancy model (DECIDED — supersedes earlier multi-tenant exploration)

**1 instance of Core per customer.** No shared-tools multi-tenancy. Isolation = the instance
boundary (absolute, EU/NAM-defensible; no tag-based cross-tenant risk). Shared kernel/hypervisor
is fine (standard SaaS); legal isolation = data residency/region + instance-level data isolation,
NOT physical hardware separation.

- **Core (per-customer, 8GB VM):** all tools + Uni + the CUSTOMER dashboard. Self-contained.
- **Elastic compute (R3 goal):** containerize Core so compute scales up/down with load. Hetzner
  VMs don't autoscale like AWS/Azure (would need full migration) — containerization is how Core
  gets elastic on Hetzner. Not R1; R1 runs on the 8GB VM.
- **Uni is a Core component**, per-customer. Large customers: multiple Uni — standard SOC collector
  topology: ~1 Uni per large subnet, 1 Uni shared across several small subnets. Small customers:
  1 Uni in-box.
- **Sizing:** size Core for ONE customer's asset count (not a shared 1.5-3k pool). The earlier
  multi-customer-per-box framing is retired.

## 3.6 Two dashboards, two products

- **Customer dashboard — INSIDE Core (8GB spec).** Each customer sees their own Wazuh + MDM +
  Vuln + all telemetry, unified in one view. Grafana (OSS), dashboards-as-code, parameterized so
  the same panels compose into the operator view.
- **prvis Operator Dashboard — SEPARATE PRODUCT, separate server** (the existing dashboard.prvis.com
  box). Breaks out of Core like Uni/Uniper — related, but separately programmed/deployed/maintained.
  Receives alerts/telemetry PUSHED UP from all Core instances into its OWN store (DB required),
  renders multi-customer SOC/MDM/Vuln expert panels. Plug-in-simple onboarding of each new Core
  instance so the prvis expert team monitors many customers (incl. dedicated large-customer
  instances) from one login. All OSS (Grafana AGPL + Postgres/OpenSearch), no license needed.
  This is what makes 1000 per-customer instances watchable by a small expert team: instances are
  isolated, observability is unified.

**Operator dashboard = render-on-Core, embed-on-operator. RAW DATA NEVER LEAVES THE TENANT — not
even for rendering.** Hard requirement. Data-to-pixels happens INSIDE each customer's Core; the
operator only ever receives an already-rendered view (embedded panels / server-rendered images),
never the dataset.

- Grafana lives IN Core (same instance that serves the customer dashboard). Core is the renderer.
- The operator dashboard is a THIN AGGREGATION SHELL: it embeds each Core's own rendered panels
  (iframe / Grafana server-side image rendering) from many customers into one operator view. Each
  tile is rendered by its own Core; the operator browser composites already-rendered tiles.
- The operator plane holds NO customer data, NO store, and — unlike datasource federation — NEVER
  pulls data onto an operator server. (Grafana datasource federation is REJECTED: it lands tenant
  data on the operator server, crossing the boundary.)
- Auth: the analyst has a scoped, read-only credential TO each Core; Core authorizes and renders
  what that analyst may see. The boundary holds because Core renders.
- Caveat (honest): the rendered representation (HTML/SVG/PNG) does reach the analyst's device — as
  with any remote dashboard, including the customer's own remote access. RAW telemetry/records never
  leave Core; only Core-rendered output does. This meets "no raw data leaves the tenant."

Onboarding a Core into the operator dashboard = PLUGIN-STYLE, one step: point the operator plane at
the Core (its address) + a scoped read-only operator token. Nothing else — the Core's servers,
endpoints, repo, stores, and Grafana are ALREADY onboarded inside Core by the time it exists. The
operator plane just needs to know the Core exists and be allowed to embed its rendered panels.

Dashboards-as-code, parameterized by DATA SOURCE: the same JSON renders (a) inside Core against
localhost stores = customer view, and (b) the SAME Core-rendered panels are embedded by the operator
shell = operator view of that customer. One panel spec, rendered once on Core, viewed in two places.

## 4. Objectives (Epics)

### OBJ 1 — Strip OSS to barebones (light & fast, full functionality)
Fork each tool, strip to minimum-viable RAM while retaining functionality. Remove bloat, not capability. Principle: "the Wazuh fork is not Wazuh — it is the prvis detection engine built on Wazuh internals." Methods: module-disable, code-removal, process-tuning (workers/threads/JVM heap/queues). Per-tool RAM targets in §8.

### OBJ 2 — Marry tools with entitlement-gated information flow
Tools connect so info flows between them per use case (MDM + EDR feed XDR), but **gated**: a customer with only EDR+MDM gets exactly that — no flow into unbought tools. The **communication path is the gate** (NOT a central Python router). Use each tool's REST API (mTLS) or event path; core opens/permits the path only for entitled data classes.

### OBJ 3 — Whitelabel to prvis (two layers)
**Layer 1 — Façade:** prvis is the only UI/auth surface. Tools are headless, API-only, accessed by prvis backend via service account (mTLS + key). Reads served from the prvis normalised store; user actions proxied to the owning tool's API; changes synced back.
**Layer 2 — OSS identity scrub:** "wazuh"/"defectdojo"/etc. must not appear on ANY customer-reachable surface — hostnames, logs, records, fields, CLI, process names, cert CNs, HTTP headers, API responses, error messages. Done at fork level (binaries/process names/log prefixes), normaliser (field/log scrub), and façade (error/header/API sanitize). Stricter tier for XL on-prem (customer controls the host → scrub filesystem paths, process names, binaries too).

### OBJ 4 — Dynamic gated activation + tamper-proofing
Entitlement changes (from grant) activate/deactivate capability live, no reinstall. Uniper downloads or activates dormant modules on entitlement. Gating cascade: dashboard tile → core → Uni → Uniper. Tamper-proofing (Uniper + XL on-prem core run on customer hardware): server-authoritative authz (never endpoint-trusted); signed + entitlement-bound packages; self-destruct of prvis custom code on tamper (OSS remains). See `prvis-ai/docs` + OP Epic 4 for the full Juniper-Olive-grounded direction.

### OBJ 5 — Control/Data plane (Juniper RE→PFE→ASIC) + edge intelligence
Two-connection model: control plane (signalling — entitlement, rules, logic push, commands, attestation) + data plane (telemetry, gated per entitlement). RE=core/ai, PFE=Uni, ASIC=Uniper (runs pushed intelligence locally, escalates only the unsolvable). One transport underpins gating (OBJ2), activation (OBJ4), and edge push. Terminology: Juniper=control/data plane; Zscaler/Forcepoint=signalling/data plane — same concept.

## 5. Data architecture (decided)

**Each OSS keeps its own DB/schema. Do NOT force a shared schema they read/write directly.**
- Tools' schemas are private contracts coupled to their code — sharing them = perpetual breakage on upgrade.
- They don't agree on engine (Wazuh→OpenSearch, DefectDojo→PostgreSQL, Fleet→MySQL/MariaDB).

**Three tiers:**
1. **Each tool → its own schema** (untouched, upgrade-safe).
2. **Shared DB *instances*** for RAM savings — one PostgreSQL process, one OpenSearch, etc., but each tool in its own indices/DBs/schemas (isolated, not shared tables).
3. **prvis normalised store** — the *marriage point*. The **normaliser** reads each tool's output (via API/events, never by sharing tables), maps to a common schema (ECS-aligned), keyed by canonical asset. **Posture, dashboards, gating, reports run off THIS store, never the tools' native DBs.**

**Central object / anchor:** the **asset (host)**. Every tool centers on its own native unit (Wazuh anchors on `agent.id` with `host.*` descriptor; DefectDojo on `finding` under product; Fleet on `device`; DepTrack on `component`) — but all ultimately describe **an asset and a finding/event about it**. There is **no shared asset key across tools** — prvis must construct one. **ECS (Elastic Common Schema)** is the normalisation target: Wazuh already emits ECS (WCS = ECS 9.1.0), so others map toward it.

**Asset identity / correlation (the layer that makes the marriage real):** the same device is a Wazuh host (agent.id/host), a Fleet device (uuid), maybe a scan IP. **Uniper stamps one stable prvis device-id on everything it ships**, so all tools' records for one device resolve to one canonical prvis asset. Without this, one endpoint fragments into N assets.

**Multi-source, one asset (worked example — MDM-only vs MDM+XDR):**
- Wazuh's model: **state indices** = one record per subject per `agent.id`, updated in place (the asset/inventory). **event/finding streams** = append-only, one row per event, all tagged with the same `agent.id`, distinguished by `event.module`.
- MDM-only: Wazuh may see passive/relayed logs under a logical agent.id. MDM+XDR: Wazuh sees passive (MDM-relayed) + active (direct) events for the *same* endpoint — multiple **sources**, not multiple **assets**, as long as both map to the same `agent.id`.
- **Requirement:** both flows must land under one agent.id (driven by Uniper's stamped device-id). More entitlements = more `event.module` sources on the same asset, more event rows — never more asset records.

## 6. Compliance scope (R1 = compliance-ready)

**In-core (R1):**
- **EDR + XDR** — Wazuh, with **FIM, SCA (config/CIS hardening), vulnerability-detection ON** (these are compliance-load-bearing — PCI-DSS requires FIM/SCA — DO NOT strip them).
- **Device management / MDM** — Fleet: USB block/DLP, disk-encryption status, patch/update status, OS posture.
- **Incident Response** — TheHive (case management).
- **PKI** — step-ca (optional per customer, not always mandatory).
- **Log retention** — Wazuh + capped OpenSearch retention (7-day hot; tune for cert needs).
- **Asset inventory** — the prvis normalised store (auditors always ask for it).
- **Reports + remediation** — prvis façade features (scheduled/exported reports are a prvis dashboard feature, NOT inherited from any tool).

**Out of R1 core (scoped out per product owner):**
- **Network vuln scanning (OpenVAS)** — heavy; not in 8GB. Wazuh vuln-*detection* (inventory vs CVE feeds) covers vuln-management evidence. OpenVAS = 16GB tier / add-on.
- **SBOM lifecycle platform (DependencyTrack)** — deferred. SBOM handled per §7.
- **Central log aggregation (SIEM-of-everything)** — not forced; source logs stay in Atlas/Vercel/etc. Auditors don't require a SOC/XDR-of-all-logs.
- **ZTNA / NetBird / segmentation** — Horizon, separate thread.
- **Backup/DR** — cloud-side, out of scope.

### R1.5 SOC expansion (see docs/R1.5-SOC-SCOPE.md)

Deferred SOC capabilities with rationale + OSS SOAR-vs-orchestrator delta recorded in
docs/R1.5-SOC-SCOPE.md: Threat Intel (MISP), network detection (Suricata/Zeek), active scanning
(OpenVAS/Greenbone -> DefectDojo; ASV note), IR case mgmt (DFIR-IRIS), CSPM covering public/
private/hybrid cloud, broader SIEM ingestion (NetFlow, OT logs, firewall/cloud/SaaS, agentless), and SOAR
(Shuffle, AGPLv3) as an enrichment/breadth sidecar feeding the orchestrator (orchestrator stays the
gated response authority). PAM (JumpServer CE, session recording disabled in R1.5) + a NON-NEGOTIABLE per-tenant secrets
vault (OpenBao, wired to Aria) are in the R1.5 build path — see docs/PAM-VAULT-DECISION.md.
Deception/honeypots and email/phishing-as-product are OUT (phishing consumed as a feed only).
Weight: these don't fit 8GB Core -> separate service nodes / larger tier (reinforces R3 containerize).

### IR case management (DEFERRED)

TheHive REJECTED — TheHive 5 is not open source (commercial license; Community license forbids
shipping in a product; MSSP use needs a paid license). Dropped from R1. IR trail for R1 comes from
the orchestrator action-audit + findings store. When full case management is added (R1.5/R2), use
**DFIR-IRIS** (LGPL, OSS). Full rationale: IR-CASE-MANAGEMENT-DECISION.md.

### PKI / CA (DEFERRED to R2)

PKI = R2 (EJBCA CE) — the only open-source multi-tenant CA — driven by a prvis wrapper over
its REST API, on a SEPARATE tier (JVM+DB, does not fit the 8GB R1 box). step-ca / OpenXPKI-CE
were rejected (single-tenant / multitenancy is EE-gated). PKI is "sometimes required, not
mandatory" for the cert, so it is OUT of the R1 compliance path. Internal service mTLS is a
separate, lightweight concern (not the customer CA). Full rationale: PKI-CA-DECISION.md.

### SBOM approach
Not just Dependabot (makeshift). **Ingest-from-all-sources model, two paths:**
1. prvis publishes a **recommended source list** the customer feeds (repos, registries, CI, cloud).
2. Customer wires **actual integrations via prvis-connectors** to pull SBOM/component data.
Generation where prvis scans directly: **Trivy** (or Syft+Grype) — light Go binaries, SBOM (CycloneDX/SPDX) + vuln in one, near-zero RAM. All normalized into the prvis store (components → assets). DependencyTrack only if lifecycle-SBOM/VEX is later demanded.

## 7. Onboarding — one per asset (product promise), 3 collection mechanisms (reality)

One canonical asset record + one enrollment flow, but backend collection differs:
- **Server / endpoint** → Uniper agent, full telemetry.
- **IoT** → usually can't run Uniper → **agentless** (network/syslog/passive/SSH) → thinner coverage (inventory/integrity, not full telemetry).
- **Serverless function** → no host for an agent → **cloud API / log ingestion** pipeline.
Unified only at the normalised-asset layer. IoT/serverless get shallower depth than agent-capable assets — fine for compliance inventory, not equal telemetry. State this openly; don't imply parity.

## 8. Component RAM budget (R1, stripped) — target ~5.6–6GB

| Component | Target | Key strip actions |
|---|---|---|
| OpenSearch (shared, one instance) | 1–1.5GB | HARD `-Xmx` cap; remove ML/anomaly/reports/notebooks plugins; **keep security-analytics? NO — Wazuh owns detection**; 1-day hot ILM; replicas 0; refresh 30s; best_compression; circuit breakers |
| Wazuh (detection engine) | 512MB–1GB | disable cloud-wodles/active-response bloat; **KEEP FIM, SCA, vuln-detection (compliance)**; API workers 4→2; analysisd threads→2; ruleset → vertical-relevant subset |
| DefectDojo | 768MB | gunicorn=2, celery=2; JIRA/GitHub/Sonarqube off |
| TheHive | 512MB | Xmx512m; MISP/Cortex off; reduced pools |
| PostgreSQL (shared) | 512MB | shared_buffers 128MB, work_mem tuned, max_conn 50 |
| MariaDB (Fleet) | 256MB | Fleet's DB |
| FleetDM | 256MB | vuln scan + ABM off; longer intervals; strip website/handbook |
| Grafana | 192MB | alerting/analytics off |
| Prometheus | 192MB | 7-day retention |
| Redis (shared) | 128MB | cache-only, no persistence |
| step-ca | 64MB | — |
| prvis services (normaliser/posture/notify/entitlement/facade...) | 64–96MB each | 1 uvicorn worker, 2-thread pool |
| **Est. total** | **~5.6–6GB** | + ~2GB headroom on 8GB box |

### ARCHITECTURE CORRECTION (Wazuh 5.0 — discovered at build)

Wazuh 5.0 moved detection INTO its own indexer (bundled Engine plugins). That indexer
CANNOT be replaced by a shared plain OpenSearch without losing detection. So the earlier
"one OpenSearch for everything" assumption is wrong for Wazuh 5.0.

**Decision (Option A): exactly ONE OpenSearch-family JVM = the Wazuh indexer.**
- Keep Wazuh's indexer (mandatory — it is the detection engine + Wazuh data store).
- DROP the separate shared OpenSearch.
- TheHive -> PostgreSQL. prvis normalised store -> PostgreSQL (already planned there).
- Result fits the 8GB box: ~6.16G hard ceiling, ~1.84G headroom.

Trade-off: TheHive/prvis-store lose OpenSearch full-text search; PostgreSQL is sufficient
at 1,500-3,000 assets. If full-text over normalised data is later required, that is the
16GB tier (add a second OpenSearch there).

Revised budget (hard limits): wazuh-indexer 1792 + wazuh-manager 1024 + PostgreSQL 896
+ DefectDojo 768 + TheHive 512 + MariaDB 384 + Fleet 256 + Redis 160 + step-ca 64
+ prvis layer ~448 = ~6.16G.

Three levers decide fit: (1) OpenSearch is ~80% of the fight — hard heap cap + kill plugins; (2) consolidate JVMs — ONE OpenSearch for all, not one per tool; (3) every JVM gets an explicit `-Xmx`.

## 8.5 RAM budget (revised: 1 Core per customer, no step-ca, no TheHive, +Uni, render-on-Core operator dashboard)

- **Small customer (<=100 assets): ~5.12G, 2.88G headroom** on 8GB. The typical customer. Tuned heaps:
  wazuh-indexer 1024, wazuh-manager 768, PostgreSQL 640, DefectDojo 512 + celery 256, MariaDB 320,
  Kong 256, Fleet 256, Uni 224, Redis 128, orchestrator/normaliser/entitlement/facade 112 each,
  posture 96, grafana(customer) 160, prometheus 160.
- **Large customer (1500-3000 assets): ~7.62G** with full heaps -> larger box / larger CONTAINER
  allocation, not the 8GB tier.
- **Customer dashboard (Grafana) is in Core; operator dashboard is OFF-budget** (separate, stateless).
- **Uni: 1 instance ships in Core** (Uniper works with it directly). More Uni = deliberate operator
  action (spin instances, reprogram Uniper to report to them), not default/out-of-box.
- **Containerize Core (R3):** most customers are small (~5G); packing many small Core CONTAINERS per
  host with per-container limits saves compute vs fixed 8GB VMs. Large customer = bigger container
  slice, not a VM migration. This is the elastic-compute payoff on Hetzner.

## 9. Build order

1. **Resource-governed compose baseline** — per-service mem_limit/reservations (~5.6–6GB total), restart:always, healthchecks, OpenSearch heap cap + breakers, OOM/swap policy. *The stability guarantee lives here.*
2. **Shared infra** — one PostgreSQL, one capped OpenSearch, Redis, MariaDB(Fleet) — own schemas, limits applied.
3. **Wazuh strip** — FIM/SCA/vuln-detection ON, bloat off, heap capped, whitelabel scrub in the fork.
4. **Fleet, TheHive, step-ca** — dropped into the governed frame, stripped.
5. **prvis layer** — normaliser (ECS, asset-keyed), posture, entitlement, notify, façade + action-mapping + write-back-sync.
6. **Whitelabel scrub pass** — across forks + normaliser + façade.

## 9.5 Release model (sealed product)

prvis-core is versioned and released as a self-contained product via **`versions.lock`** (repo root) — the sealed manifest and the ONLY inbound path for OSS change. No auto-sync to forks: upstream lands in the fork repos and stops; Core changes only when a human edits `versions.lock` and cuts a release. Forks pinned to exact commits; stock images to digests; each `core_release` is the immutable rollback unit (roll back to a prior Core, never to an OSS version). Full detail: [`RELEASE-MODEL.md`](RELEASE-MODEL.md).

## 10. Branching / release discipline

- **dev** — active build (this is where work happens).
- **staging** — features under test.
- **prod** — only tested features; what runs on prod/SaaS servers.
Flow: build in `dev` → test in `staging` → merge to `prod`. Never build directly on prod.

## 11. Out of scope for prvis-core

Aria / prvis-ai. The prvis SaaS web app. prvis-grc. Horizon/ZTNA. Mobile app. These are separate projects.
