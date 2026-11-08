# PRVIS internal versioning guide (all PRVIS products)

INTERNAL — CONFIDENTIAL. Do not publish, do not copy into a public repository.
Created 2026-11-08. Every change is added as a dated increment at the end of this document.
Master copy: mbmjsuperuser7/prvis, docs/operations/INTERNAL-VERSIONING-GUIDE.md. Copies live in every
private prvis-* repository; when the master changes, the copies are updated in the same change.
Release-note contents, release gate and the EU Cyber Resilience Act rules are in
docs/operations/PRODUCT-RELEASE-STANDARD.md (prvis repository).

## 1. Two layers

| Layer | What it is | Who sees it |
|---|---|---|
| Component trains | Every upstream component a product ships, each with its own versions and its own support dates (for example an OS train, a detection train, a connectivity train). | Internal only. |
| PRVIS release train | The product as the customer receives it: one PRVIS release identifier, one set of PRVIS lifecycle dates. | Public. |

Customers never depend on a component train's dates. PRVIS absorbs every component train into its own
release train and answers for the result.

## 2. How component events become PRVIS releases

| Event in a component train | Becomes in the PRVIS train | Rule |
|---|---|---|
| Security patch (CVE, vendor bulletin) | PRVIS security patch release (new release identifier) | Triage at once: does it affect the product as shipped? If yes, release without undue delay; if no, the reason is recorded in the internal note and the fix goes into the next release anyway. A security patch release contains only security fixes and what they strictly need. |
| Regular update (bug fixes) | Next PRVIS regular update or feature release | Bundled; never released on its own to customers. |
| Feature release or major version (for example Zeek 9.0 LTS, Ubuntu 26.04 LTS) | PRVIS feature release | Full test suite; compatibility and data migration checked; never inside a security patch release. |
| End of upstream support | PRVIS feature release that moves the train | Must ship before the upstream end date. If it cannot, PRVIS buys extended maintenance or shortens its own promise, and records the decision before the release that would be affected. |

A PRVIS promise (security patches until, regular updates until, feature releases until) may only be made
if every component train is covered until that date, by upstream support, by a planned train move, or
by paid extended maintenance.

## 3. Release identifier

`<Product> <YYYY.MM.N>`: year and month of the release, N counts releases within that month from 0.
The identifier appears in artefact names, on the installed system, on its console and in what it
reports to Horizon, so pre-patch and post-patch installations can always be told apart.

## 4. Two release notes per release

| | Public release note | Internal / confidential release note |
|---|---|---|
| Release identifier, date, artefacts, SHA-256, signature | yes | yes |
| PRVIS lifecycle dates (feature releases until, regular updates until, security patches until, end of life) | yes | yes |
| Security fixes with CVE / bulletin identifiers and whether the product was exposed | yes | yes, plus the triage reasoning |
| Changes, known issues, compatibility, install and upgrade | yes | yes |
| Component trains: exact versions, upstream support dates, open gaps and how they are covered | no (SBOM on request) | yes |
| Decisions taken (extended maintenance bought, promise shortened, train move planned) | no | yes |

## 5. Component trains per product (2026-11-08)

| Product | Trains |
|---|---|
| Oziroh appliance | OS (Ubuntu 24.04 LTS); detection (Zeek LTS and the OT protocol parsers); connectivity (Tailscale open source client); PRVIS appliance code |
| Horizon | control (Headscale open source); relay; identity (Keycloak); PRVIS Horizon code |
| Other PRVIS products | list their trains here before their first customer release |

## Increment 2026-11-08 (2)

The rule on applying upstream updates as upgrades was moved to UPSTREAM-UPDATE-CHANGE-MANAGEMENT.md
(same folder); it governs change management, not versioning.

## Increment 2026-11-08 (3) — source statements, verbatim

This guide comes from these statements by Vikas Sinha on 2026-11-08, quoted exactly as written. Where a summary above
and a statement below differ, the statement decides.

> if not versioned today, at least date it and add a release note that this release, has security patches till when, regular updates till when, feature release till when (DO YOU EVEN FUCKING KNOW WHAT IS NEEDED FOR A PRODUCT RELEASE, AND IF NOT FUCKING RESEARCH AND DOCUMENT FOR YOUR REFERENCE THAN LOOKING UP MY ASSHOLE FOR THESE THINGS. THESE ARE NOT FUCKING NEW THINGS. THEY'RE THERE SINCE AGES)

> Good for internal documentation and Internal/confidentail release notes. For public release notes, all these are supposed to be Independent Feature trains (detection, connectivity, OS, etc.). Their security patches become OUR security patches, their regular updates and feature release feed into OUR feature releases.  Yes?
> Docment this as Internal versioning guide for ALL prvis products and put a copy of this in ALL repo that starts with /prvis-***

> Ok, record my verbatim as well, as your summarization has the tendency to loose the context and the reasoning and making it all shit for reference.
