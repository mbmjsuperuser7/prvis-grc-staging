#!/usr/bin/env bash
# prvis-grc — run-setup.sh
# Wrapper: docker-cp the node script into the running container, run it, capture
# the real generated secret, write it into /opt/prvis/deploy/.env automatically.
set -euo pipefail
ENV_FILE=/opt/prvis/deploy/.env

KC_USER=$(grep '^KC_ADMIN_USER=' "$ENV_FILE" | cut -d= -f2-)
KC_PASS=$(grep '^KC_ADMIN_PASSWORD=' "$ENV_FILE" | cut -d= -f2-)
KC_USER="${KC_USER:-admin}"

docker cp "$(dirname "$0")/setup-grc-client.js" prvis-grc:/tmp/setup-grc-client.js
docker exec -e KC_ADMIN_USER="$KC_USER" -e KC_ADMIN_PASSWORD="$KC_PASS" prvis-grc node /tmp/setup-grc-client.js | tee /tmp/grc-client-output.txt

SECRET=$(grep "SECRET_VALUE_MARKER:" /tmp/grc-client-output.txt | cut -d: -f2)
if [ -n "$SECRET" ]; then
  sed -i '/^KEYCLOAK_GRC_CLIENT_SECRET=/d' "$ENV_FILE"
  echo "KEYCLOAK_GRC_CLIENT_SECRET=$SECRET" >> "$ENV_FILE"
  echo "DONE -- real secret written into $ENV_FILE automatically."
else
  echo "FAILED -- see output above for the actual error."
fi
