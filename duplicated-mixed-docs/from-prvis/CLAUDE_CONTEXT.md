# Prvis — Product Decisions Context
# Claude: read this at the start of every session before writing any code or making suggestions.

---

## Products

### Prvis Personal (free, always)
- Social auth: Google, Microsoft, GitHub — personal accounts welcome
- 2 vendor assessments per quarter — standard templates only, no customisation
- 1 recipient email per questionnaire
- No Prvis team support on these
- Public profile at prvis.com/@handle
- Network with others on platform
- Read free articles and blog posts
- No org creation, no enterprise features
- Personal accounts stay personal — no upgrade path to enterprise

### Prvis Enterprise (paid, entitlement-based)
- Work email + TOTP only — no social auth for enterprise accounts
- Invite-only or self-register with work email domain
- Every feature is an entitlement — scoped and purchased
- Example: customer buys 2 compliance standards + 12 vendor questionnaires/year — they get exactly that, nothing more
- Vendor questionnaires are significant work — always scoped and purchased, never unlimited by default
- Org-scoped, regional data residency, full audit trail
- Prvis consultant support included on appropriate tiers

### Two separate identities
- vikas@gmail.com = Prvis Personal account
- vikas@acme.com = Prvis Enterprise account (invited by org admin)
- Both can exist simultaneously — context switcher on dashboard shows both
- No merging, no upgrading — they are separate

---

## Entitlement model
- Entitlement-based licensing — NOT tiered SaaS with unlimited features
- Admin configures each customer's entitlements individually
- Stripe generates payment link → webhook activates entitlements
- Each entitlement: product, feature, quantity, validFrom, validUntil
- Quantity is enforced — customer with 12 questionnaires/year gets 12, counter increments on each creation
- Standard packs exist for self-service but enterprise bundles are always admin-configured

---

## Auth rules
- Prvis Personal: social auth (Google/MS/GitHub) — personal Gmail, Outlook etc. welcome
- Prvis Enterprise: work email + TOTP mandatory — social auth NOT allowed for enterprise orgs
- Personal email domains blocked from org creation and org invites by default
- Org admin can explicitly allow specific personal email domains (toggle in org settings)
- No password — passwordless by design

---

## Infrastructure
- Single server: Hetzner host1 (vikas@100.106.142.39 via Tailscale)
- Repo: git@github.com:mbmjsuperuser7/prvis.git (SSH, deploy keys on host1)
- 9 containers: identity, grc, account, landing, marketing, idp1, idp1-db, cloudflared, apigw1
- KC 26.5.7 owns ALL auth flows — magic link, recovery, TOTP, passkey, OAuth
- App never sends emails — KC calls SMTP directly
- SMTP pending: add KC_SMTP_HOST/USER/PASS to .env, run setup-realm.sh
- Deploy: sudo bash /opt/prvis/deploy/deploy.sh [app|--all]
- Rollback: sudo bash /opt/prvis/deploy/rollback.sh [app]

---


---

## Kong — decision record

Kong is the API gateway for **external API exposure only**. It is NOT a reverse proxy for the web apps.

Web apps (identity, grc, account, landing, marketing, book) are routed **directly** from the Cloudflare Tunnel to each container by IP:port. Each app gets its own Public Hostname entry in Cloudflare Zero Trust pointing directly to its container.

Kong sits at `localhost:80` / `apigw1.prvis.com:8000` and is only used when Prvis exposes APIs externally (e.g. `api.prvis.com`). Do NOT add web app routes to Kong.

## What is NOT built yet (requires credentials from Vikas)
- SMTP: Vikas adds KC_SMTP_HOST/USER/PASS to .env
- GitHub OAuth: Vikas registers app, adds GITHUB_CLIENT_ID/SECRET to .env
- Microsoft OAuth: Vikas registers app, adds MICROSOFT_CLIENT_ID/SECRET to .env
- Stripe: Vikas adds STRIPE_SECRET_KEY + STRIPE_WEBHOOK_SECRET to .env
- MongoDB Atlas 3 regional clusters: Vikas provisions M0 clusters
- Dev server host2: Vikas provisions Hetzner CX21
- UFW rules: run setup-ufw.sh when ready
- GitHub Actions secrets: PROD_HOST, PROD_USER, PROD_SSH_KEY


---

## GRC Product Vision — CRITICAL READ BEFORE ANY GRC CODE

The GRC product is a compliance OUTCOME ENGINE, not a compliance tracker.

**Read before writing any GRC code:**
- prvis-grc-product-vision.md — full product vision, automation strategy, compliance journey
- prvis-spec-soc2.md — SOC 2 Type II full control decomposition
- prvis-spec-iso27001.md — ISO 27001:2022 full control decomposition  
- prvis-spec-frameworks.md — FedRAMP, HIPAA, NIS2, GDPR, PCI DSS, CE Plus, ISO 42001, DPDP

**What the product is NOT:**
- NOT a checklist tool
- NOT a document template library
- NOT a place to upload screenshots

**What the product IS:**
- Takes organisation context (company, customers, geography, data, obligations, timeline)
- Auto-collects evidence from connectors (AWS, GitHub, Okta etc.)
- Generates AI artefacts specific to the organisation (policies, risk assessments, threat models)
- Tabletop exercise engine — scenarios from actual threat model and technology stack
- ISMS management review workflow — agenda, minutes, action tracking
- Sequenced remediation path to certification — not a flat list of controls
- Auditor-ready package generation

**Automation tiers:**
- 🟢 Auto — connector collects evidence, control evaluated automatically
- 🟡 AI-gen — Prvis generates artefact from context, human reviews and approves
- 🔵 Structured — human-led, Prvis structures and captures output
- 🔴 Manual — cannot automate currently, future capability documented

**Data model needed (not yet built):**
- frameworks — control catalogue per framework
- controls — individual control records with requirement, test procedure, evidence spec, automation tier
- org_controls — per-org instance with status, owner, evidence, comments
- evidence — versioned evidence items linked to controls, with expiry
- control_tests — automated test results from connector runs
- remediation_tasks — step-by-step queue for failing controls



---

## End-to-end UI test — goals

Status: 📋 NOT YET BUILT

Goal: A Playwright test suite that walks every page of every app as a real user would, clicks every link, button, and input, submits every form, and reports anything broken — wrong URL, wrong output, 404, unhandled error, broken redirect, empty page, console error.

### What it must cover

**prvis.com (marketing)**
- Home page loads, all nav links resolve, no broken hrefs
- Contact form — fill and submit, verify success state
- Help pages — all 4 load, all anchor links work
- SalesChat widget — opens, work email gate works, personal email blocked, chat sends

**login.prvis.com (identity)**
- /login — both tabs render (Personal / Enterprise), social auth buttons present
- /register — form renders, validation fires on empty submit
- /recovery — form renders
- /admin — redirects non-admin to login
- /admin/platform — loads for global_admin, all 4 tabs render, tables populate
- /staff — renders for staff role
- /user (profile) — all sub-pages: /auth, /linked-accounts, /recovery, /security, /notifications, /danger

**grc.prvis.com**
- /dashboard — loads, all sidebar links resolve
- /onboarding — all 6 steps navigate, back/forward works, final save triggers
- /questionnaire — list loads, create form renders, all fields validate
- /questionnaire/[id] — detail loads, AI analysis button, export link
- /vendor/[token] — public page loads with valid token, form submits
- /compliance — framework list loads, all framework links resolve
- /compliance/soc2 — control list, family filter, control detail expand
- /compliance/iso27001 — same
- /compliance/connectors — connector list, scan buttons
- /compliance/personnel — team list, policy table
- /compliance/tabletop — scenario selector, generate button, step navigation
- /documents — list loads, new button
- /documents/new — form renders, template selector works
- /templates — all templates listed, each slug loads
- /settings/team — renders
- /settings/risk-methodology — renders

**account.prvis.com**
- /dashboard — loads
- /connectors — all 7 categories tab, all 23 connectors listed, connect modal opens per connector
- /team — renders
- /entitlements — renders
- /sso — renders
- /org-settings — renders

### What it reports per finding
- Page URL
- Element (selector or description)
- What was expected
- What actually happened
- Screenshot path

### How to run
```bash
node tests/e2e-full-ui.mjs --env=prod    # against live Hetzner
node tests/e2e-full-ui.mjs --env=local   # against localhost
```

Outputs: `tests/reports/e2e-YYYY-MM-DD.html` — full report with screenshots of every failure.

### File to create
`tests/e2e-full-ui.mjs` — Playwright-based, uses chromium, authenticated session via cookie injection, covers all pages and interactions above.

---

## Platform Admin Dashboard
- URL: login.prvis.com/admin/platform (global_admin only)
- Tabs: Overview (stats), Users & Orgs (Personal vs Enterprise split), Security Alerts (geo anomaly, concurrent sessions), AI Usage (tokens per user, flag unusual patterns)
- APIs: /api/admin/platform/{stats,users,security-alerts,ai-usage}
- AI usage logged to identity Atlas collection 'ai_usage_log' on every generate call
- Security alerts pulled from 'audit_events' collection (eventType: 'suspicious')

---

## Vendor Questionnaire Flow — Status
- Create: ✅ POST /api/questionnaire
- Token/share link: ✅ POST /api/vendor-token
- Vendor fill page: ✅ /vendor/[token] (no auth required)
- Vendor submit: ✅ POST /api/vendor-token/[token]/submit (risk score now calculated on submit)
- Customer notification: ❌ NOT BUILT — needs SMTP first (KC sends email when token submitted)
- AI analysis: ✅ POST /api/questionnaire/[id]/analyse (Claude API analyses responses)
- Export: ✅ GET /api/questionnaire/[id]/export (HTML report with risk score + AI analysis)
- Vendor registration/profile: ❌ NOT BUILT — vendors are anonymous, no account

---

## Website Visibility Plan
- Full plan: docs/specs/prvis-visibility-plan.md
- SEO metadata: ✅ marketing home page, layout with JSON-LD structured data
- Sitemap: ✅ apps/marketing/app/sitemap.ts
- Robots: ✅ apps/marketing/app/robots.ts (blocks AI crawlers, allows Perplexity)
- Help section: ✅ 4 indexed guide pages
- Blog/guides route: ❌ NOT BUILT — needed for content programme
- G2/Capterra listings: Vikas action (free, high-authority backlinks)
- Google Search Console: Vikas action (verify domain, submit sitemap)


---

## Pending code (not yet built)
- Personal account quarterly usage enforcement in questionnaire creation API
- Login page split — two clear paths: Personal (social) vs Enterprise (work email)
- Org creation blocked for personal email accounts
- Region display + user-initiated region change in user.prvis.com
- GRC templates: SOC 2, HIPAA, ISO 42001, DPDP Act
- Contact form on prvis.com
- AI pre-qualification chat + Cal.com self-hosted for sales
- Risk methodology CSV import
- Mobile app (spec at /mnt/user-data/outputs/prvis-mobile-app-spec.md) — after server-side complete

---

## Sales / marketing decisions
- AI chat widget on prvis.com qualifies prospects before booking
- Cal.com self-hosted on Hetzner (calendar.prvis.com) — NOT paid Cal.com cloud
- Work email required to start AI sales chat (enterprise intent signal)
- Social auth users (personal) directed to docs/help, not sales chat
- Prvis team available via AI chat → Cal.com for pre-qualified enterprise prospects only

---

## Mobile app
- Status: planned, spec complete at /mnt/user-data/outputs/prvis-mobile-app-spec.md
- Build after server-side feature-complete
- Layer 1: Prvis Authenticator (TOTP, push approve/deny, Bluetooth proximity)
- Layer 2: Companion dashboard (GRC actions, pending items, notifications)
- PWA first, then React Native
- Two server endpoints still needed: /api/auth/push-response, /api/auth/bluetooth-token
