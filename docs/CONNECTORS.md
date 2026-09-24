# Shared connector page

The new `/connectors` page is rendered by the shared `prvis-connectors` broker and
served through an authenticated server proxy. `/admin/connector-library` is a
global-admin entry. CCL navigation links to the tenant connection view.

Configure these **server-only** variables in the running GRC container:

```dotenv
CONNECTOR_BROKER_URL=http://connector-broker:8098
CONNECTOR_CLIENT_KEY=<GRC application key>
CONNECTOR_PUBLIC_ORIGIN=https://grc.prvis.com
```

Register the GRC key's SHA-256 digest as a human client in the broker. Use a
private Docker network or private TLS endpoint. Identity remains at login.prvis.com;
the broker checks the PRVIS session for each request. Grant remains the product
entitlement authority. A connection's access binding does not grant a product.

The connector portal uses the shared CCL styles and native forms with no browser
JavaScript. Provider calls, credentials, queries, preview rules, execution and audit
are server-side. Permission changes require explicit Save. `/api/connector-broker/*`
is the JSON interface for future GRC workflows; it never returns credentials.

See `prvis-connectors/docs/DEPLOY.md` and `docs/SHARED-BROKER.md` in that repository
for deployment, adapter limits and acceptance tests. Existing compliance scanning
is not silently migrated from its legacy credential path.

The existing Next.js pin was updated from 14.2.3 to the latest published 14.x
patch, 14.2.35. This is a compatibility patch, not a claim of current framework
support or a complete application security audit. Next.js now publishes security
fixes on 15.x/16.x; a tested major-version migration remains necessary.
Reference: https://nextjs.org/blog/july-2026-security-release
