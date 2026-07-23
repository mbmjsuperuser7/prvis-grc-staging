// prvis-grc — setup-grc-client.js
//
// Creates the prvis-grc Keycloak client (if it doesn't already exist) and fetches its
// real generated secret. Run with: node setup-grc-client.js
//
// Requires KC_ADMIN_USER and KC_ADMIN_PASSWORD as environment variables (passed in via
// `docker exec -e ...`, read from the server's own /opt/prvis/deploy/.env -- never typed
// in manually).

(async () => {
  const base = "http://idp1.prvis.com:8080/sso";

  const tokenRes = await fetch(base + "/realms/master/protocol/openid-connect/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: "admin-cli",
      username: process.env.KC_ADMIN_USER,
      password: process.env.KC_ADMIN_PASSWORD,
      grant_type: "password",
    }),
  });
  const tokenData = await tokenRes.json();
  if (!tokenData.access_token) {
    console.log("TOKEN FAILED:", JSON.stringify(tokenData));
    process.exit(1);
  }
  const auth = { Authorization: "Bearer " + tokenData.access_token, "Content-Type": "application/json" };

  const lookupRes = await fetch(base + "/admin/realms/prvis/clients?clientId=prvis-grc", { headers: auth });
  const existing = await lookupRes.json();

  let clientUuid;
  if (existing.length > 0) {
    clientUuid = existing[0].id;
    console.log("client already exists, uuid:", clientUuid);
  } else {
    const clientDef = {
      clientId: "prvis-grc",
      name: "Prvis GRC Portal",
      enabled: true,
      publicClient: false,
      standardFlowEnabled: true,
      redirectUris: ["https://grc.prvis.com/*"],
      webOrigins: ["https://grc.prvis.com"],
      protocol: "openid-connect",
      protocolMappers: [
        { name: "orgId", protocol: "openid-connect", protocolMapper: "oidc-usermodel-attribute-mapper",
          config: { "user.attribute": "orgId", "claim.name": "orgId", "jsonType.label": "String",
                    "id.token.claim": "true", "access.token.claim": "true" } },
        { name: "region", protocol: "openid-connect", protocolMapper: "oidc-usermodel-attribute-mapper",
          config: { "user.attribute": "region", "claim.name": "region", "jsonType.label": "String",
                    "id.token.claim": "true", "access.token.claim": "true" } },
        { name: "accountType", protocol: "openid-connect", protocolMapper: "oidc-usermodel-attribute-mapper",
          config: { "user.attribute": "accountType", "claim.name": "accountType", "jsonType.label": "String",
                    "id.token.claim": "true", "access.token.claim": "true" } },
      ],
    };
    const createRes = await fetch(base + "/admin/realms/prvis/clients", {
      method: "POST", headers: auth, body: JSON.stringify(clientDef),
    });
    console.log("create status:", createRes.status);
    if (createRes.status !== 201) {
      console.log(await createRes.text());
      process.exit(1);
    }
    clientUuid = createRes.headers.get("location").split("/").pop();
    console.log("created, uuid:", clientUuid);
  }

  const secretRes = await fetch(base + "/admin/realms/prvis/clients/" + clientUuid + "/client-secret", { headers: auth });
  const secretData = await secretRes.json();
  console.log("SECRET_VALUE_MARKER:" + secretData.value);
})();
