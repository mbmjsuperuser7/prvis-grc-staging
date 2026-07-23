# Prvis — Website Visibility & Organic Growth Plan

**Version:** 1.0  
**Date:** June 2026  
**Goal:** Build organic search visibility for Prvis with zero paid advertising spend until first 10 paying customers.

---

## The constraint

Paid search in GRC/compliance is expensive. "SOC 2 software" CPCs run £40-120 per click. "ISO 27001 certification" is similar. Vanta and Drata spend millions on this. We do not compete on paid until we have revenue.

The opportunity: Vanta and Drata have almost no useful free content. Their blogs are marketing copy. Their help docs are locked behind login. The space is wide open for genuinely useful, specific, technical content that ranks.

---

## Strategy: Content-led organic, zero paid

The core insight: the people who buy GRC software are the same people who search "how do I get SOC 2 certified" and "what is FedRAMP Moderate". They are searching for answers, not products. Give them the best answers on the internet, and Prvis is the natural next step.

Three channels, all free:

1. **Technical content on prvis.com** — articles that answer specific compliance questions better than anything else on the internet
2. **Structured data and technical SEO** — ensure Google understands what Prvis is
3. **Community presence** — answer questions on Reddit, HN, LinkedIn where buyers already are

---

## Phase 1 — Technical SEO foundation (built now)

These are already implemented or in this commit:

### Metadata and structured data (✅ done)
- Full Open Graph metadata on all marketing pages
- `SoftwareApplication` JSON-LD schema on homepage
- `FAQPage` JSON-LD schema with high-value questions
- Canonical URLs on all pages
- Sitemap at prvis.com/sitemap.xml
- robots.txt blocking AI training crawlers, allowing Perplexity (B2B traffic driver)

### Keywords already on the page (✅ done)
Primary: GRC software, compliance automation, SOC 2 automation, ISO 27001 certification  
Framework-specific: all 10 frameworks named explicitly  
Competitor terms: "Vanta alternative", "Drata alternative" (these rank well — buyers comparing)  
Geographic: "compliance platform UK", "GRC platform Europe"  
Long-tail: "how to get SOC 2 certified", "ISO 27001 implementation tool"

### Help section (✅ done)
Four indexed pages at prvis.com/help/ covering:
- Enterprise SSO integration (searches: "how to set up SSO", "Okta enterprise SSO")
- Vendor assessments (searches: "vendor security questionnaire template")
- User management (searches: "compliance user management")  
- Security at Prvis (trust signal — buyers research this)

---

## Phase 2 — Content programme (plan, zero cost to execute)

### Target: 2 articles per week, 20-30 articles over 3 months

Each article targets a specific search query with clear buyer intent. Written by Claude (zero cost), reviewed by Vikas (30 min per article), published at prvis.com/blog or prvis.com/guides.

**Tier 1 — High intent, moderate competition (start here)**

| Target query | Article title | Monthly searches |
|---|---|---|
| soc 2 certification checklist | SOC 2 Type II: The Complete Certification Checklist for SaaS Companies (2026) | 1,200/mo |
| iso 27001 implementation guide | ISO 27001:2022 Implementation Guide: From Zero to Certified in 90 Days | 900/mo |
| vendor security questionnaire template | Free Vendor Security Questionnaire Templates (SOC 2, ISO 27001, NIS2) | 800/mo |
| fedramp moderate requirements | FedRAMP Moderate: Complete Requirements Checklist and ATO Guide | 600/mo |
| hipaa security rule checklist | HIPAA Security Rule: Complete Technical Safeguards Checklist | 700/mo |
| nis2 directive requirements | NIS2 Directive: What UK and EU Companies Must Do Before October 2024 | 1,100/mo |
| gdpr article 30 template | GDPR Article 30 Record of Processing Activities: Free Template | 400/mo |
| vanta vs drata | Vanta vs Drata vs Prvis: GRC Platform Comparison (2026) | 500/mo |
| soc 2 vs iso 27001 | SOC 2 vs ISO 27001: Which Certification Does Your Company Need? | 1,800/mo |

**Tier 2 — Lower competition, clear buyer intent**

| Target query | Article title |
|---|---|
| what is a tabletop exercise security | Security Tabletop Exercises: How to Run One That Actually Prepares Your Team |
| iso 27001 statement of applicability | ISO 27001 Statement of Applicability (SoA): What It Is and How to Write One |
| how long does soc 2 take | How Long Does SOC 2 Take? (Honest Timeline for SaaS Companies) |
| cyber essentials plus vs iso 27001 | Cyber Essentials Plus vs ISO 27001: Which Do You Need for UK Government Contracts? |
| fedramp authorization process | FedRAMP Authorization Process: Agency ATO vs JAB P-ATO Explained |
| isms management review agenda | ISMS Management Review: Agenda Template and What Auditors Check |
| vendor risk assessment methodology | Vendor Risk Assessment: How to Build a Methodology That Satisfies SOC 2 and ISO 27001 |

**Content format that works for this audience:**
- Long (2,000-4,000 words) — compliance buyers want complete answers
- Specific — "here is the exact evidence an auditor wants for CC6.3" not "security is important"
- Downloadable — offer a template or checklist at the end, capture email
- Updated date visible — compliance content needs to be current

### Content production workflow (zero cost)
1. Pick target query from list
2. Brief: "Write a 2,500 word guide targeting '[query]' for a technical CISO or compliance lead at a 10-100 person SaaS company. Be specific, include exact evidence requirements, reference Prvis where relevant but don't make it an ad. End with a CTA to try Prvis free."
3. Claude drafts → Vikas reviews (add one real-world observation or data point per article)
4. Publish on prvis.com/guides/[slug]
5. Share on LinkedIn (Vikas's profile — personal reach converts better than company page for B2B)

---

## Phase 3 — Community presence (free, ongoing)

**Where compliance buyers ask questions:**

**Reddit:**
- r/sysadmin — 800k members, regular compliance questions
- r/netsec — 400k members, security professionals
- r/gdpr — 45k members, specific regulatory questions
- r/aws, r/devops — FedRAMP and cloud compliance questions

Strategy: Answer questions genuinely, mention Prvis only when directly relevant. Never spam. Build a reputation as knowledgeable, then Prvis becomes a natural mention.

**Hacker News:**
- Show HN post when Prvis is ready for public beta: "Show HN: We built a GRC platform that generates context-specific policies instead of templates"
- The HN audience is skeptical but influential — technical founders trust HN recommendations

**LinkedIn:**
- Vikas posts: "3 things I learned getting SOC 2 certified" / "Why most ISO 27001 implementations fail in year 2" — educational, builds following
- Tag relevant people (CISOs, compliance leads) when content is genuinely useful to them
- Engage in GRC/compliance LinkedIn groups

**Stack Overflow / security.stackexchange.com:**
- Answer questions about compliance automation, GDPR technical implementation, HIPAA security rule
- Profile links back to prvis.com

---

## Phase 4 — Partnerships and backlinks (free but requires outreach)

**Target backlinks from high-authority sources:**

| Source | How to get the link | DA |
|---|---|---|
| NCSC (ncsc.gov.uk) | Cyber Essentials Plus resource listing — apply to be listed | 80 |
| IASME | CE Plus partner listing | 55 |
| ICO (ico.org.uk) | GDPR tool listing — submit tool for consideration | 78 |
| Clutch.co | Create free profile as GRC software vendor | 70 |
| G2 | Create free product listing | 91 |
| Capterra | Create free product listing | 88 |
| Product Hunt | Launch when public beta is ready | 88 |
| TechCrunch / The Register | Startup pitch when first paying customer milestone hit | 92 |
| ISACA blog | Submit a guest article on GRC automation | 65 |
| (ISC)² community | Contribute to community articles | 60 |

**Easiest wins (do first):**
1. G2 listing — 30 minutes, immediate domain authority from one of the highest-DA sites
2. Capterra listing — same
3. Product Hunt — schedule for when feature-complete (drives a day of high-quality traffic, permanent profile)
4. Clutch — 30 minutes, requires one client review eventually

---

## Phase 5 — Technical SEO maintenance (ongoing)

**Monthly tasks (30 minutes each):**
- Check Google Search Console for indexing issues
- Review which articles are ranking (positions 5-15 are the targets to push to 1-3)
- Update any content that references regulations with version numbers that change
- Add internal links from new articles to old ones

**One-time tasks:**
- Submit sitemap to Google Search Console
- Verify prvis.com in Google Search Console
- Set up Bing Webmaster Tools (10% of B2B search is Bing, especially enterprise)
- Create prvis.com/blog RSS feed for syndication

---

## Cost summary

| Item | Cost |
|---|---|
| Technical SEO implementation | £0 (already built) |
| Content production (Claude) | £0 |
| Vikas review time | 30 min per article |
| G2 / Capterra listings | £0 |
| Product Hunt launch | £0 |
| Community engagement | 30 min per day |
| **Total monthly cash cost** | **£0** |
| **Total monthly time cost** | **~5-8 hours** |

The only paid spend that makes sense before 10 paying customers:
- None. Organic and community is sufficient for early stage.

After 10 paying customers, revisit:
- LinkedIn Sponsored Content targeting CISOs at 50-500 person SaaS companies (£800-1,500/month, measurable)
- Retargeting visitors who visited prvis.com but didn't register (£200-400/month, high ROI)

---

## Success metrics (3-month targets)

| Metric | Target |
|---|---|
| Organic search impressions | 5,000/month |
| Organic clicks | 300/month |
| Help page views | 500/month |
| G2/Capterra profile visits | 200/month |
| Demo requests (contact form) | 10/month |
| Free tier signups from organic | 50/month |

---

## Links to goals and code

- Marketing home: `apps/marketing/app/page.tsx` — SEO metadata, structured data ✅
- Marketing layout: `apps/marketing/app/layout.tsx` — JSON-LD schemas ✅
- Sitemap: `apps/marketing/app/sitemap.ts` ✅
- Robots: `apps/marketing/app/robots.ts` ✅
- Help section: `apps/marketing/app/help/` — 4 indexed guides ✅
- Blog/guides: **not yet built** — needed for content programme
- Contact form: `apps/identity/app/api/contact/route.ts` ✅

**Pending (add to goals):**
- `apps/marketing/app/guides/` — article/guide route for content programme
- `apps/marketing/app/guides/[slug]/page.tsx` — individual guide pages
- Email capture on guide pages (offer downloadable template in exchange for email)
- G2 and Capterra listings (Vikas action)
- Google Search Console verification (Vikas action)
