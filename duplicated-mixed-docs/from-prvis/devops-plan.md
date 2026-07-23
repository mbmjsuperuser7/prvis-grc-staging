# Prvis DevOps Plan — Dev Environment + Zero-Downtime Deployment

## Current state (problem)
- Single Hetzner server running production
- All changes deployed directly to production
- Container restarts = downtime for users
- No way to test changes before they hit users
- No rollback mechanism

---

## Phase 1 — Zero-downtime deployment on existing server (immediate)

### Strategy: Blue-Green per container
Each app runs two instances — blue (live) and green (staging).
Cloudflare Tunnel routes to blue. Deploy to green, test, switch tunnel to green. Blue becomes the new standby.

### Implementation

**docker-compose changes:**
- Add `-blue` and `-green` variants per app
- Each on different ports:
  - identity-blue: 3001, identity-green: 3011
  - grc-blue: 3002, grc-green: 3012
  - account-blue: 3003, account-green: 3013
  - landing-blue: 3004, landing-green: 3014
  - marketing-blue: 3005, marketing-green: 3015

**Cloudflare Tunnel:**
- Each public hostname has a primary and standby service
- Switch is instant — no DNS propagation wait
- Cloudflare handles it in under 1 second

**Deploy script (`deploy.sh`):**
```bash
#!/bin/bash
APP=$1  # e.g. grc
# 1. Pull latest
git pull origin main
# 2. Build green
docker compose build --no-cache ${APP}-green
# 3. Start green
docker compose up -d ${APP}-green
# 4. Health check green
sleep 10 && curl -f http://localhost:${GREEN_PORT}/api/health || exit 1
# 5. Switch CF tunnel to green (via CF API)
./scripts/cf-switch.sh ${APP} green
# 6. Wait 30s, verify
sleep 30 && curl -f https://${APP}.prvis.com/api/health || ./scripts/cf-switch.sh ${APP} blue
# 7. Stop old blue
docker compose stop ${APP}-blue
# 8. Rename: green → blue
docker compose rename ${APP}-green ${APP}-blue
```

**Cloudflare API switch script (`cf-switch.sh`):**
```bash
# Uses CF API to update tunnel public hostname service URL
# Switches from http://app-blue:PORT to http://app-green:PORT instantly
# No user-visible downtime
```

---

## Phase 2 — Development environment (second Hetzner server)

### New server: host2
- Hetzner CX21 (4GB RAM, ~€6/month)
- Same stack as production: Docker Compose, Keycloak, MongoDB (dev Atlas cluster)
- Separate CF Tunnel: dev.prvis.com, dev-grc.prvis.com, etc.
- Tailscale: accessible internally only (no public access except via CF Tunnel)

### Dev subdomains
| Production | Dev |
|---|---|
| prvis.com | dev.prvis.com |
| login.prvis.com | login.dev.prvis.com |
| grc.prvis.com | grc.dev.prvis.com |
| account.prvis.com | account.dev.prvis.com |
| landing.prvis.com | landing.dev.prvis.com |
| sso.prvis.com | sso.dev.prvis.com |

### Dev Atlas cluster
- Separate M0 free tier cluster: prvis-dev
- Americas only (no regional split needed for dev)
- Seeded with synthetic test data

### GitHub branch strategy
```
main        → production (host1) — protected, requires PR
staging     → staging on host1 green slots — auto-deploy on merge
dev         → dev server (host2) — auto-deploy on push
feature/*   → local only, PR to dev
```

### CI/CD pipeline (GitHub Actions)
```yaml
# On push to dev branch → deploy to host2
# On merge to staging → deploy to host1 green slot
# On merge to main → blue-green swap on host1
# On rollback tag → revert to previous blue
```

---

## Phase 3 — Proper staging on host1 (when load warrants)

Once paying customers exist:
- host1: production only (blue containers)
- host1 green slots: staging (internal access only via Tailscale)
- host2: development
- All three environments run identical infrastructure

### Promotion flow
```
feature/* → dev (host2) → staging (host1 green) → production (host1 blue swap)
```

Each promotion requires:
- Passing automated tests
- Manual approval for staging → production

---

## Immediate tasks (before first customer)

1. **Set up blue-green ports in docker-compose** — 1 day
2. **Write deploy.sh script** — 1 day  
3. **Write cf-switch.sh using CF API** — half day
4. **Branch protection on GitHub** — 1 hour
   - main: require PR + 1 review
   - staging: require PR
   - dev: open
5. **GitHub Actions: deploy on push to dev** — 1 day
6. **Provision host2 (dev server)** — half day
7. **Seed dev Atlas cluster with test data** — 1 day

**Total: ~1 week of infrastructure work**

---

## Rollback procedure (today, manual)

Until proper blue-green is implemented:
```bash
# On host1 — rollback to previous image
docker compose stop grc
docker tag deploy-grc:previous deploy-grc:latest
docker compose up -d grc

# Tag previous image before every deploy
docker tag deploy-grc:latest deploy-grc:previous
```

Add this tagging step to every deploy command immediately.
