# Prvis Changelog

All notable changes to this project are documented here.
Format: [version] — date — type (fix/feature/infra/security)

---

## [0.3.0] — 2026-05-17 — infra + fix

### Infrastructure
- **Keycloak deployed** as central IdP (`idp1.central.prvis.com`)
  - PostgreSQL backend (`idp1-db.central.prvis.com`)
  - `prvis-platform` realm with roles: global_admin, global_viewer, platform_admin, platform_support, grc_domain_admin, xdr_domain_admin, mdm_domain_admin
  - Clients: prvis-grc, prvis-account, prvis-xdr, prvis-kong
  - Google OAuth configured inside Keycloak
- **CoreDNS** deployed as enterprise DNS backbone
  - Zones: central.prvis.com, grc.prvis.com, xdr.prvis.com
  - Forwards external queries to Cloudflare DNS (1.1.1.1)
  - Removed old .internal zone files — all hostnames now under prvis.com
- **Kong API Gateway** (apigw1) replacing Caddy
  - DB-less mode with declarative config
  - Upstream health checks (TCP, auto-recovery)
  - Rate limiting, security headers, request tracing
  - Multi-homed: central (10.10.0.20) + grc (10.10.1.20) networks
- **Network segmentation**
  - central subnet: 10.10.0.0/24 (DNS, IdP, API GW)
  - grc subnet: 10.10.1.0/24 (app containers)
- **Cloudflare Tunnel** routing all traffic through Kong
  - Port 80 bound to localhost only (not exposed to internet)
  - SSH restricted to Tailscale interface only

### Bug Fixes
- **Auth loop fixed** — login page used `useRef` guard to prevent multiple redirects
- **Kong DNS resolution** — added `central.prvis.com` and `grc.prvis.com` to dns_search
- **Ring-balancer error** — Kong upstream targets now resolve correctly via CoreDNS
- **Onboard API** — now writes to correct regional MongoDB cluster (was always writing to Americas)
- **JWT update trigger** — `onboardedAt` re-fetched from MongoDB after onboard completes
- **Rate limit loop** — login page no longer hammers `/api/auth/session` repeatedly

### Auth Changes
- All apps migrated from Google/Azure/GitHub direct OAuth to **Keycloak provider**
- NextAuth still used as session layer (JWT strategy, `prvis-session` cookie)
- Cookie domain `.prvis.com` — shared across all subdomains
- JWT expiry: 24 hours. Session cookie: 7 days
- First login: user + org provisioned in regional MongoDB automatically
- `keycloakId` field added to user records for cross-reference

### New Scripts
- `deploy/hetzner-full-deploy.sh` — single script: pull, build, deploy, realm setup, user migration, sync
- `deploy/migrate-users-to-keycloak.sh` — migrate existing MongoDB users to Keycloak
- `deploy/diagnose.sh` — comprehensive system diagnostic

---

## [0.2.0] — 2026-05-05 — infra

### Infrastructure
- Hetzner CX32 server provisioned
- Docker deployment with docker-compose
- Cloudflare Tunnel for public ingress
- Tailscale for admin access
- MongoDB Atlas (3 regional clusters: EU, Americas, APAC)

### Features
- GRC app — questionnaires, documents, templates, risk register
- Identity app — login, onboard flow
- Account app — profile, org settings, entitlements
- Data residency — regional MongoDB routing based on CF-IPCountry
- PBAC policy engine (`@prvis/pbac`)
- Entitlements package (`@prvis/entitlements`)
- Geo-region detection (`@prvis/geo-region`)

---

## [0.1.0] — 2026-05-01 — initial

### Initial build
- Monorepo structure (apps/identity, apps/grc, apps/account, apps/web)
- Next.js 14 for all apps
- NextAuth with Google/Microsoft/GitHub providers
- MongoDB integration
- Basic GRC questionnaire flow
