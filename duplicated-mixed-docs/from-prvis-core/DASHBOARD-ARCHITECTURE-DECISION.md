# prvis — Dashboard architecture: analyze-first decision (should have existed before any dashboard code)

> Trigger: after building a custom dashboard incrementally and hitting repeated
> "why didn't you check X first" — Grafana's own capability, an existing
> unentitled Grafana asset, Fleet's native metrics, etc. This doc is the
> analysis that should have come FIRST: what every OSS tool in the stack
> actually offers natively, so the dashboard layer is architected once,
> not rewritten every time a new tool's real capability surfaces.

## 0. Verbatim ask (unedited)

> "ok, now to the analysis, WHILE BUILDING DASHBAORD, ANalyze fucking ALL OSS solutions, agreed and propsoed, and leanr from it the BEST way to architect teh dashbaord, else later, YOU WILL END UP REWRITING EVERY Fucking thing."

## 1. Per-tool reality, verified (not assumed) — the thing that should be checked before writing a line of dashboard code for any tool

| Tool | Capability | Native metrics/dashboard? | Real integration path | R1 status |
|---|---|---|---|---|
| **Wazuh** | XDR | No official Grafana integration | OpenSearch data source → `wazuh-idx` (already deployed) + community dashboards (Wazuh SIEM XDR, Wazuh Compliance) | ✅ datasource wired |
| **Fleet** | MDM | **Yes** — native `/metrics` (Prometheus) | Add scrape target, zero new components | ✅ done |
| **DefectDojo** | Vuln Mgmt | No (feature request closed "not planned") | 3rd-party exporter (`dojo_vulnerabilities_*` by product/severity) | ✅ exporter deployed, needs one-time token bootstrap |
| **OpenBao** | Secrets vault | **Yes** — native `/sys/metrics?format=prometheus` + **official** Grafana dashboard (#23725) | Scrape + import, best story of all seven |
| **JumpServer CE** | PAM | **Yes** — native `/api/prometheus/metrics/` (component health: CPU/load/storage) | Scrape target; note one GitHub issue shows a version-specific server error some users hit — verify against our deployed version before assuming zero friction |
| **EJBCA CE** | PKI | No — monitoring/automation explicitly gated to **Enterprise** edition | REST API exists (cert/CA data); would need a custom exporter, same pattern as DefectDojo |
| **DFIR-IRIS** | Case mgmt | No native metrics found | Own dashboard + REST API (cases/alerts); same custom-exporter pattern |

**Pattern that emerges**: three tools are trivial (Fleet, OpenBao, JumpServer — all native Prometheus, just wire scrape configs). One needs zero new components, just a data source (Wazuh, since `wazuh-idx` already runs). Three need a small custom exporter polling a REST API (DefectDojo has one ready-made; EJBCA and DFIR-IRIS would need one built). **This pattern should be checked for any future tool before writing a single dashboard panel by hand.**

## 2. The architecture this actually implies — two layers, not one

**Layer 1 — per-tool technical dashboards (Grafana).** Each tool's own metrics,
scraped/queried natively per §1, shown in Grafana. Audience: SOC analyst,
technical ops. This layer is *necessarily* per-product — a Grafana panel
sourced from `wazuh-idx` can never also show Fleet data in the same query.

**Layer 2 — unified cross-tool business layer (the custom app).** The thing
Grafana structurally cannot do, verified this session, not asserted:
1. **Cross-tool joins into one number.** "Posture score," "business unit
   rollup," "MITRE-correlated incident spanning an XDR alert + a compliance
   finding" — these need one query engine reading normalized data across all
   tools. No single tool's native metrics endpoint, and no per-tool Grafana
   dashboard, can do this by construction.
2. **Entitlement gating.** A customer who bought MDM+Vuln only must see zero
   XDR data, automatically, whatever combination they bought. This has to be
   enforced at the query layer against real entitlement state, not by hiding
   panels in a dashboard JSON file.
3. **Whitelabeling.** A customer must never see "Wazuh" — only "Endpoint
   Detection." Tool-native dashboards (Grafana community dashboards, each
   tool's own UI) show the tool's real name; that's fine for Layer 1
   (internal/technical audience) and disqualifying for Layer 2 (customer-facing).
4. **Actions.** "Approve & run" has to mutate backend state (isolate a host,
   fire a playbook). No dashboarding tool — Grafana or otherwise — does this;
   it needs an app with write access to the orchestrator.

**Rule going forward**: if a requirement is "show a number/trend/table," check
§1 first — it's almost certainly Layer 1, wire the native path, don't hand-build
it. If a requirement is "combine tools," "gate by what this customer bought,"
"hide which tool this came from," or "let the user act on it" — it's Layer 2,
build it in posture/facade, because nothing else in the stack can do those four
things.

## 3. The one existing gap this analysis surfaces (real, not hypothetical)

`build/grafana/dashboards/security-posture.json` already exists, already reads
the unified `prvis_normalised` Postgres store, already groups by the same
XDR/MDM/Vuln rows as the custom app — but every query hits `findings`/`assets`
directly with **zero entitlement filtering**. Because entitlement is enforced
at the API layer (normaliser/posture), not by refusing to store non-entitled
data, this dashboard as written would leak full XDR/Vuln data to an MDM-only
customer if ever shown to them. Layer 1 assets that read the *normalized*
store (not a single tool's own native metrics) need this same entitlement
check Layer 2 already has — this is the one place the two-layer split above
isn't yet actually enforced. Fix: filter every query by `allowed_classes`
sourced from the entitlement service, same mechanism already proven in
`normaliser`/`posture`.

## 5. The 200-customer problem — operator fleet view (verbatim ask, unedited)

> "far as I understood, there is nothing to take for EDR stack... ok, this means we need both tools, and they're in pipeline - is that interpretation correct? If so, architect your dashboard based on what you can easily take from OSS, and remember - this is JUST 1 DASH, There will be multiple clients - say 200 - then a PRVIS OPerator will have to see 200 DAHSBOARDS - WHICH IS NOT POSSIBLE. THAT is WHY, we had agreed upon using grafana earlier. every core - say, prvis-core Dash of Acme corp, beta corp, delta corp, will have a plugin taht will simply Integrate 1 OSS in prvis-Operator's dashboard - say Operator 1's XDR and EDR dash, Operator 2's GRC dash, Operator 3's MDM+Vul Mgmt Dash - for ALL 200 customers. Else, you will program this dash, and then you will program operator's dash, resulting in 6+ months of ONLY DASH PROGRAMMING - This is NOT acceptable."

Confirmed correct on both points:
1. Sigma + Velociraptor are real R1.5 pipeline items (§ in EDR-KERNEL-ENFORCEMENT-DECISION.md), not "nothing to take."
2. This is a **third layer**, distinct from both Layer 1 (per-tool technical, per-customer) and Layer 2 (unified per-customer, the custom app). Building a bespoke "operator sees 200 customers" app would be a second full dashboard-programming project — the exact 6-month trap. It doesn't need to be, because this exact problem (many per-tenant metrics sources → one central operator view) is a solved, textbook pattern:

**Prometheus federation / remote_write hierarchy** — the standard MSP/MSSP
architecture: each customer's own Prometheus (already running per-tenant, per
`build/grafana/prometheus.yml`) is a "leaf." A central **prvis-operator**
Prometheus either:
- **pulls** a narrow, pre-aggregated set of metrics from each leaf's
  `/federate` endpoint (classic federation — needs the operator to reach into
  each customer's network), or
- each leaf **pushes** to the central instance via `remote_write` (better fit
  if customer networks are firewalled/NATed and only allow outbound —
  consistent with how Uni already relays data outward rather than the
  operator reaching in)

Either way, every metric leaving a customer's leaf Prometheus carries a
`customer` external label (e.g. `customer="acme-corp"`). The central Grafana
then reuses the **same per-tool dashboards already planned for Layer 1**
(Wazuh community dashboard, Fleet/OpenBao/JumpServer native panels) with a
`$customer` template variable — exactly the mechanism the existing
`security-posture.json` dashboard already uses. "Operator 1's XDR+EDR dash,"
"Operator 2's GRC dash," "Operator 3's MDM+Vuln dash" are then just Grafana
folders/dashboards filtered by that variable, not separately programmed apps.

**Critical constraint from the research** (not optional): only federate/push
**aggregated, low-cardinality** metrics — counts, percentages, health status —
never raw per-finding/per-event detail. That keeps the central Prometheus's
load bounded regardless of whether there are 20 customers or 200, and it's
also the right privacy boundary: the operator's fleet view should show
"Acme: 3 critical XDR, 90% disk-encryption compliant," not stream Acme's raw
findings to a central store. Recording rules on each customer's own Prometheus
should compute these aggregates locally before federation/push, not push raw
series and aggregate centrally.

**Open item, not yet decided**: federation (pull) vs remote_write (push) —
depends on customer network posture (can the operator reach into 200
customer networks, or must data only flow outbound?). Needs a decision before
implementation, not an assumption.


## 6. What this prevents going forward
Before building any dashboard element for a tool not yet covered here: check
§1's table shape first (native Prometheus? OpenSearch/existing data source?
needs a small exporter?) before writing custom collection code. Before building
any cross-tool view: confirm it's genuinely Layer 2 (needs join, gating,
whitelabel, or action) rather than something a native per-tool path already
provides better. Before building anything for "the operator needs to see
across customers": it's Layer 3 (federation/remote_write + template variables
on top of Layer 1's existing per-tool dashboards), never a fourth bespoke app.

## 7. A third audience: the customer's OWN specialist admins (verbatim ask, unedited)

> "ok, do you mean to allow full grafana admin for prvis-operators? then that's fine.
> But what about the customer's users and customer's XDR Administrators - they need
> their dashbaord as well."

Real gap this surfaces: the audience model so far only accounted for two groups —
**prvis operators** (cross-customer, full technical depth, matches the standing
carve-out in `OSS-EXPOSURE-POLICY-DECISION.md`) and **the general customer-facing
summary** (facade's CISO/Ops dashboard, Layer 2). Missing: a customer's own
specialist — Acme's XDR Administrator, say — who genuinely needs Layer-1-style
technical depth (real Wazuh alert detail, not a summarized posture score), but:
- scoped to **only Acme's own data** — trivially satisfied already, since 1
  Core instance per customer means this Grafana never has another customer's
  data in it to begin with;
- scoped to **only the capability they're actually entitled/assigned to
  administer** — an XDR admin should never see MDM-specific panels unless
  they're also an MDM admin. This part is NOT automatically satisfied and would
  be a real gap if a customer specialist were just handed the same kind of
  broad Viewer/Admin account built for the operator.

**Resolution — not new mechanism, the one already designed**: Grafana supports
folder-level permissions (a Viewer/Editor can be scoped to specific folders, not
the whole instance). Combined with the Keycloak role-mapping reference
architecture from `UNIFIED-AUTH-GAP-DECISION.md` — Acme's `xdr_admin` role maps
to Grafana access scoped to an "XDR" folder only, `mdm_admin` to an "MDM" folder,
and so on — this resolves the same way every other role in that design does.

**What's NOT yet true, and is real follow-up work, not done here**: dashboards
currently live flat (one file, `security-posture.json`), not organized into
per-capability folders. Real per-tool Layer 1 content (the Wazuh/Fleet/DefectDojo
dashboards from §1's table) needs to actually exist, organized by folder matching
the role-mapping's own capability names, before this resolution is anything more
than a plan. Sequenced after the still-open whitelabel and navigation-flow items
from the same conversation — not dropped, just not next.

