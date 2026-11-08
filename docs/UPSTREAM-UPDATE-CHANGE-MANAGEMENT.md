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
