# Cloudflare Access — Preview URL Gate
# Run these steps ONCE in the Cloudflare dashboard to block *.pages.dev preview URLs

## What this protects
# prvis-web.pages.dev        → only prvis.com should be public
# prvis-identity.pages.dev   → only login.prvis.com should be public
# prvis-grc.pages.dev        → only grc.prvis.com should be public
# prvis-account.pages.dev    → only account.prvis.com should be public

## Steps (Cloudflare dashboard)
# 1. dash.cloudflare.com → Zero Trust → Access → Applications → Add an application
# 2. Choose "Self-hosted"
# 3. Application name: "Preview URLs (internal only)"
# 4. Application domain: *.pages.dev (add each subdomain separately)
#    - prvis-web.pages.dev
#    - prvis-identity.pages.dev
#    - prvis-grc.pages.dev
#    - prvis-account.pages.dev
# 5. Policy: Allow → Emails ending in @prvis.com (or specific Google Workspace group)
# 6. Save — preview URLs now require login with a @prvis.com account

## AI crawler blocking
# Cloudflare dashboard → Security → Bots → Block AI scrapers and crawlers → Enable
# This blocks: GPTBot, ClaudeBot, CCBot, PerplexityBot, etc.

## Branch protection (GitHub)
# Settings → Branches → Add rule for: main, staging
# - Require pull request before merging
# - Require 1 approving review
# - Require status checks to pass (GitHub Actions deploy workflows)
# dev branch: no restrictions (Claude Code can push directly)
