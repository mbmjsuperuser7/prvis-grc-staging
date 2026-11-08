# PRVIS upstream update and change management

INTERNAL — CONFIDENTIAL. Do not publish, do not copy into a public repository.
Created 2026-11-08. Every change is added as a dated increment at the end of this document.
Master copy: mbmjsuperuser7/prvis, docs/operations/UPSTREAM-UPDATE-CHANGE-MANAGEMENT.md. Copies live in every
private prvis-* repository and are updated in the same change as the master.
Related: INTERNAL-VERSIONING-GUIDE.md (how a change becomes a PRVIS release identifier and release notes),
PRODUCT-RELEASE-STANDARD.md (release-note contents, release gate, EU Cyber Resilience Act).

## 1. Scope

Every change to a component a PRVIS product ships (operating system packages, detection, connectivity,
identity, libraries, and PRVIS's own code) from the moment it is known until it reaches customers.

## 2. Intake and triage

1. Upstream advisories, changelogs and releases of every component train are watched; each relevant item
   is recorded as a change with its source and date.
2. Triage: security patch, regular update or feature/major release; whether the product as shipped is
   affected and why; urgency (a security patch that affects the shipped product goes first).
3. The decision and its reason are recorded before work starts.

## 3. Applying an upstream update: upgrade, not ground-up rebuild

1. An upstream update never triggers a ground-up rebuild by itself. Work starts from the last released
   build state and updates only the affected packages and their dependencies.
2. Then the full test suite runs on the result: everything is tested, not only the updated component.
3. If everything passes, the result goes to release (new release identifier and release notes).
4. If an interoperability problem shows up, only the affected component and the components related to it
   are rebuilt, patched or repaired, and the full test suite runs again.
5. A ground-up rebuild is the exception: only when the base itself changes (for example a new OS release
   such as Ubuntu 26.04 LTS) or when the last build state cannot be trusted. The reason is recorded.

## 4. Record and rollback

1. Every change keeps: what changed (component, from-version, to-version), why, test report, result.
2. The previous released build state stays available, so a failed change is rolled back by returning to it,
   not by rebuilding.
3. The customer always receives a new, versioned and dated artefact with release notes; this note governs
   how PRVIS produces it, not what the customer gets.

## Increment 2026-11-08 (2) — presence decides, not use

Replaces the triage rule in section 2 point 2 and in INTERNAL-VERSIONING-GUIDE.md section 2 where they make the
response depend on whether the product uses the vulnerable part.

1. If a vulnerable package, driver, file or library is present in a shipped artefact, it is updated in a PRVIS
   security patch release, whether or not the product uses it. Whether it is used only goes into the release
   note as information; it never delays or skips the update.
2. Every upgrade also applies all pending security updates of the operating system packages present in the
   artefact, not only the component that triggered the change.

## Increment 2026-11-08 (3) — dev, test, then prod

1. Every upgrade and change goes into the dev branch first (`dev`), never directly into prod (`main`).
2. The full test suite runs on what dev produces (for an image: the artefact built or upgraded from dev).
3. Only when everything passes is dev merged into prod. The merge records the test report it is based on.
4. A failed test sends the change back to dev; prod is never used to try things out.
5. Releases (PRVIS release identifier, release notes) are cut from prod only.
Documents (standards, guides, release notes) are not code changes and are committed directly to prod.

## Increment 2026-11-08 (4) — component categories for software maintenance

Every component of a shipped artefact is in exactly one category, decided from the SBOM of the built artefact:

| Category | Definition |
|---|---|
| OS | the operating system: base system, kernel, boot; its own train (patches, security updates, feature updates, bug fixes) |
| Major | software that adds a feature to the product |
| Minor | software a major component needs to work |
| Dependency | software the major and minor components need to work |
| Miscellaneous | anything else; reviewed regularly and either justified or removed |

1. The category decides how a component is maintained: each category has its own script for deploying, updating
   and removing its components, and only that script touches them.
2. Functional needs the package manager does not declare (for example 'Recommends' that a feature cannot work
   without) are recorded in the product's feature map, so the classification is complete.
3. The category never decides the security response. A component with a high or critical vulnerability is updated
   in a PRVIS security patch release without undue delay, whatever its category (section 2 and increment (2)).

## Increment 2026-11-08 (5) — source statements, verbatim

The rules in this note come from these statements by Vikas Sinha on 2026-11-08, quoted exactly as written. They are kept
here because a summary loses context and reasoning; where a summary above and a statement below differ, the statement
decides.

> learn to upgrade rather than fucking rebuild. this way you will keep fucking building till I die 50 years later

> you are fucking idiot. FOR YOUR BUILD IT SHOULD BE AN UPGRADE. FOR PRVIS CUSTOMERS IT MUST BE A NEW, VERSIONED ISO ELSE HOW THE FUCK WILL THEY TELL WHICH ONE IS PRE-PATCH AND WHICH ONE IS POST-PATCH? ALSO ADD A RELEASE FUCKING NOTE

> now that you have the documentation, ALSO note that UPSTREAM UPDATES MUST NOT ALWAYS TRIGGER A GROUND-UP REBUILD, BUT INSTEAD UPDATE THE RELEVANT PACKAGES AND DEPENDENCIES. THEN TEST EVERYTHING IF IT WORKS, OR IF AN INTEROP ISSUE IS SEEN, ONLY THAT COMPONENT AND RELEVANT/RELATED COMPONENT IS REBUILT/PATCHES/REPAIRED.

> THIS IS NOT A VERSIONING NOTE, THIS IS A PRVIS PRODUCT UPSTREAM UPDATE/CHG MGMT NOTE.

> I don't care if Oziroh uses or not, if the package, the drivers, the sw files, teh libraries exist, Up-fucking-date them.

> follow the path. all upgrade/change goes into dev, then gets tested, and if all works, it gets merged into prod

> WHY A FUCKING DOCUMENT IS A PR?

> I guess you're fucking up many things at once. The OS needs to be seperate, coming from the tempalte. Once you harden, create a fucking oziroh hardened template that you can use everytime.
> then you're left with what needs to be ON the OS. You have root in sbx, Install the sw-packages on top of it. save it in the backup drive. The SW-build lives there. The hardened OS lives as template. I am sure you're not hardening OS params or changing it at each turn, or even in 50 turns. maybe 1 or 2 changes in 100 turns? if so, template is right place. If NOt, then you need BOTh to be on the backup. then increase your backup drive size to 10GB.

> WHY are you mixing all of it in test? Is this HOW the prod will run?

> at the end of your tests, I will need 1 final appliance. OS components seperate, zeek components seperate, other dependencies and app seperate, your script should work like that. OS, major sw, minior sw, dependencies, and then config changes-- > these are the categories you should have diff scripts to address.

> TS should be a major sw, why is it a minor sw?

> bro, your sbom is shit. Create a fucking sbom first.
> ALL sw, that add a feature to the product is major sw.
> ALL sw, that are needed by the major sw to work, are minor sw.
> ALL sw, that are needed for the major and minor sw to work, are fucking dependencies.
> OS, it's patches, its security updates, feature updates, bug fixes, are it's own train.
> anything miscleneous, MUST also be in a seperate script for regular review and update.

> ok, I agree. I want to stress that this is for your script, deploy, update, remove - ALL SW maintenance and mgmt tasks.
>
> this doesn't mean a dependency with High/critical vul is considered misc.

> Ok, record my verbatim as well, as your summarization has the tendency to loose the context and the reasoning and making it all shit for reference.

## Increment 2026-11-08 (6) — editions and stages before production

1. Internal build edition: the product with all its build tools (compilers, packaging and signing tools, package
   managers). It is the basis for every upgrade, rebuild, bug fix and investigation. INTERNAL only, never shipped.
2. Stage 1, build test: the full test suite runs on the build edition.
3. Stage 2, final test: when stage 1 passes, the build tools and everything miscellaneous are removed (GA edition),
   and the full test suite runs again on exactly that artefact.
4. Stage 3, staging: the GA edition goes to staging for functional and integration tests (with the other PRVIS
   products it works with) before it goes into production.
5. Stage 4, production: only an artefact that passed stages 1 to 3 is released and deployed.

Source statements, verbatim (Vikas Sinha, 2026-11-08):

> do you need this in future, for next build, etc.? If yes, then you're talking about two things - 1) final build that goes to customer - remove these items, AND 2)the build edition, not GA, but INTERNAL only, where these tools live, for future development, bug fixes, etc.

> ok, good. in this case, your build version can be used for testing. once testing is succesful, remove the build tools and perform a final test. then move it to staging for functional test, integration test, before it goes into production.

## Increment 2026-11-08 (7) — where the stages run

Build, stage 1 (build test), stage 2 (final test) and stage 3 (staging) run on PRVIS's own Proxmox infrastructure;
staging has its own instances of the PRVIS products it integrates with. Production runs on Hetzner. Nothing is tried
out on Hetzner.

Source statement, verbatim (Vikas Sinha, 2026-11-08):

> till staging everything is on proxmox. prod is on hetzner

## Increment 2026-11-08 (7) — environments; pre-market shortest path

1. Up to and including staging, everything runs on Proxmox. Production runs on Hetzner.
2. Purpose of the stages: build and test must never impact production.
3. As of 2026-11-08 the solution is pre-market: there is no production and no customer. Until the first customer,
   the shortest path to deployment that still follows these practices is taken; each shortcut is recorded with the
   condition under which it ends (at the latest: the first customer).

Source statements, verbatim (Vikas Sinha, 2026-11-08):

> till staging everything is on proxmox. prod is on hetzner

> for current one, use the best practices, but find the shortest path to deployment while using best practices. ALL THIS, IS TO ENSRUE TAHT BUILD AND TEST DOES NOT IMPACT PRODUCTION. THERE IS NO PRODUCTION CURRENTLY as the tool/solution is PRE_MARKET. NO CUSTOMER ON IT.
