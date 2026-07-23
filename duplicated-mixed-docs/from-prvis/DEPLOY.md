# Prvis — Deployment Guide
# Zero to live. ~90 minutes.
# Scripts handle everything automatable. Manual steps are clearly marked [MANUAL].

---

## OVERVIEW

What you're deploying:
  prvis.com          → Cloudflare Pages (static HTML)
  login.prvis.com    → Cloudflare Pages (Next.js — identity/SSO)
  grc.prvis.com      → Cloudflare Pages (Next.js — GRC portal)
  account.prvis.com  → Cloudflare Pages (Next.js — billing/settings)

Databases (MongoDB Atlas, free M0 tier):
  Americas cluster   → AWS us-east-1    → identity + GRC Americas data
  EU cluster         → AWS eu-west-1    → GRC EU data
  APAC cluster       → AWS ap-southeast-1 → GRC APAC data

---

## BEFORE YOU START — install prerequisites

Run this once on your machine:

  # macOS
  brew install node gh jq
  npm install -g wrangler

  # Check versions
  node --version     # need 20+
  gh --version       # GitHub CLI
  wrangler --version # Cloudflare CLI

---

## PHASE 1 — UNZIP AND PUSH TO GITHUB (5 minutes)

### 1.1 Unzip the project

  cd ~/Desktop  (or wherever you saved the zip)
  unzip prvis-platform-v2.zip
  cd prvis

### 1.2 Create GitHub repo and push

  [MANUAL] Go to github.com → New repository
    Name: prvis
    Visibility: Private
    Do NOT initialise with README
    Click "Create repository"

  Then run:

  git init
  git add .
  git commit -m "Initial platform"
  git branch -M main
  git remote add origin https://github.com/YOUR_GITHUB_USERNAME/prvis.git
  git push -u origin main

  Replace YOUR_GITHUB_USERNAME with your actual GitHub username.

---

## PHASE 2 — MONGODB ATLAS (20 minutes)

### 2.1 Create Atlas account

  [MANUAL] Go to https://cloud.mongodb.com
  Sign up → verify email → log in.
  Create an Organisation named "Prvis".

### 2.2 Get your Atlas API key

  [MANUAL] In Atlas:
  → Organisation Settings → API Keys → Create API Key
  → Description: "prvis-deploy"
  → Permission: "Organisation Owner"
  → Click Next → copy both the Public Key and Private Key
  → Add your current IP to the access list

  You'll need these for the script below.

### 2.3 Run the Atlas setup script

  This script creates all 3 projects, all 3 clusters, all 3 database users,
  and whitelists 0.0.0.0/0 (Cloudflare's IPs are dynamic — this is standard).

  cd ~/Desktop/prvis
  node scripts/01-setup-atlas.js

  It will prompt you for:
  - Atlas Public Key
  - Atlas Private Key
  - A database password (you choose — make it strong, save it)

  At the end it prints your 3 connection strings. Save them — you need them in Phase 4.

### 2.4 Run the database initialisation script

  Once the clusters are created (takes ~3 minutes to spin up),
  the script below creates all collections and indexes on all 3 clusters.

  node scripts/02-init-databases.js

  It will prompt you for the 3 connection strings from the previous step.

---

## PHASE 3 — OAUTH APPS (15 minutes)
# You need at least one. Google is easiest and covers most users.
# Microsoft and GitHub are optional — add them later if needed.

### 3.1 Google OAuth [MANUAL — 5 minutes]

  1. Go to https://console.cloud.google.com
  2. Create a new project named "Prvis"
  3. APIs & Services → OAuth consent screen
     → External → Fill in: App name "Prvis", support email, developer email → Save
  4. APIs & Services → Credentials → Create Credentials → OAuth 2.0 Client ID
     → Application type: Web application
     → Name: "Prvis Login"
     → Authorised redirect URIs — add ALL of these:
         https://login.prvis.com/api/auth/callback/google
         http://localhost:3001/api/auth/callback/google
     → Click Create
  5. Copy: Client ID and Client Secret

### 3.2 Microsoft OAuth [MANUAL — 5 minutes, optional]

  1. Go to https://portal.azure.com
  2. Azure Active Directory → App registrations → New registration
     → Name: "Prvis"
     → Supported account types: "Accounts in any organisational directory and personal Microsoft accounts"
     → Redirect URI: https://login.prvis.com/api/auth/callback/azure-ad
  3. After creation: copy the Application (client) ID
  4. Certificates & secrets → New client secret → copy the Value
  5. Save: Client ID and Client Secret

### 3.3 GitHub OAuth [MANUAL — 3 minutes, optional]

  1. github.com → Settings → Developer settings → OAuth Apps → New OAuth App
     → Application name: Prvis
     → Homepage URL: https://prvis.com
     → Authorization callback URL: https://login.prvis.com/api/auth/callback/github
  2. Click "Register application"
  3. Click "Generate a new client secret"
  4. Copy: Client ID and Client Secret

---

## PHASE 4 — SECRETS (5 minutes)
# This script sets all GitHub Actions secrets in one go.
# GitHub Actions uses these to build and deploy the apps.

  node scripts/03-set-secrets.js

  It will prompt you for:
  - GitHub username and repo name
  - GitHub personal access token (github.com → Settings → Developer settings → Personal access tokens → Tokens (classic) → Generate new token → check: repo, workflow)
  - Cloudflare API token (next step tells you how to get it)
  - Cloudflare Account ID
  - 3 MongoDB connection strings (from Phase 2)
  - Google Client ID and Secret
  - Microsoft Client ID, Secret, Tenant ID (optional — press Enter to skip)
  - GitHub OAuth Client ID and Secret (optional — press Enter to skip)

  Getting your Cloudflare credentials:
  - API Token: dash.cloudflare.com → My Profile → API Tokens → Create Token
    → Use template "Edit Cloudflare Workers" → Also add permission: Cloudflare Pages: Edit
    → Copy the token
  - Account ID: dash.cloudflare.com → right sidebar → Account ID (copy it)

---

## PHASE 5 — CLOUDFLARE PAGES PROJECTS (10 minutes)
# Creates the 4 Cloudflare Pages projects and sets environment variables on each.

  node scripts/04-setup-cloudflare.js

  This script:
  - Creates prvis-web, prvis-identity, prvis-grc, prvis-account projects
  - Sets all environment variables (MongoDB URIs, NextAuth secrets, URLs)
  - Connects each project to your GitHub repo

  After it runs, Cloudflare will trigger the first deployment automatically
  via GitHub Actions.

---

## PHASE 6 — CUSTOM DOMAINS (10 minutes)
# Attach your actual domains. Requires prvis.com to already be on Cloudflare.

  [MANUAL] For each app, in Cloudflare Pages:
  dash.cloudflare.com → Workers & Pages → [project] → Custom domains → Set up custom domain

  prvis-web     → prvis.com and www.prvis.com
  prvis-identity → login.prvis.com
  prvis-grc     → grc.prvis.com
  prvis-account → account.prvis.com

  Since your domain is already on Cloudflare DNS,
  it will auto-create the DNS records. Just click through.

---

## PHASE 7 — VERIFY DEPLOYMENT (5 minutes)

  node scripts/05-verify.js

  This script checks:
  - All 4 domains are reachable and returning 200
  - MongoDB connections on all 3 clusters are live
  - Identity collections and indexes exist
  - GRC collections and indexes exist
  - The /api/auth/providers endpoint on login.prvis.com returns configured providers

---

## PHASE 8 — CLOUDFLARE ACCESS (5 minutes, optional but recommended)
# Blocks *.pages.dev preview URLs from being publicly accessible.
# Read CLOUDFLARE_ACCESS_SETUP.md for the manual steps — takes 5 minutes in the dashboard.

---

## AFTER DEPLOYMENT — First login flow

  1. Go to grc.prvis.com
  2. You'll be redirected to login.prvis.com
  3. Sign in with Google (or Microsoft/GitHub)
  4. First login → onboard page → enter org name, pick region, pick access model
  5. Redirected to grc.prvis.com/dashboard
  6. Your compliance journey starts here.

---

## TROUBLESHOOTING

  Build failing in GitHub Actions?
  → Check Actions tab in your GitHub repo for the error
  → 99% of failures are missing secrets — run scripts/03-set-secrets.js again

  MongoDB connection refused?
  → Atlas → Network Access → confirm 0.0.0.0/0 is in the allowlist
  → Check the connection string format: mongodb+srv://USER:PASS@cluster.../

  Login not working?
  → Confirm OAuth redirect URI exactly matches what's in Google/Microsoft console
  → Must be: https://login.prvis.com/api/auth/callback/google (no trailing slash)

  Shared session not working across subdomains?
  → Confirm NEXTAUTH_SECRET is identical across all 3 apps in Cloudflare Pages
  → Run scripts/03-set-secrets.js again to reset

  Something else?
  → node scripts/05-verify.js — it will tell you what's wrong
