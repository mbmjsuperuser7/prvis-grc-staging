#!/usr/bin/env bash
# prvis-grc — sync-from-prvis.sh
#
# Syncs app/ from the current state of apps/grc in the prvis monorepo, then
# automatically reapplies the fixes that only make sense in this standalone repo
# (git-dependency package.json entries, the real .env.example) -- a blind copy
# has overwritten these THREE separate times before this script existed. Real
# fix, not just a reminder: automate the step that kept getting forgotten.
set -euo pipefail
PRVIS_REPO="${1:-../prvis-repo}"

if [ ! -d "$PRVIS_REPO/apps/grc" ]; then
  echo "[sync] Can't find apps/grc at $PRVIS_REPO/apps/grc -- pass the prvis repo path as an argument."
  exit 1
fi

echo "[sync] Copying app/ from $PRVIS_REPO/apps/grc ..."
rm -rf app
cp -r "$PRVIS_REPO/apps/grc" app
rm -rf app/node_modules

echo "[sync] Restoring the vendored-package (file:) entries in package.json -- source repo's"
echo "       version has '*', which never works standalone; git+https was tried and"
echo "       abandoned due to npm's known ssh-rewrite bug (see Dockerfile comment) ..."
python3 - << 'PYEOF'
import json
path = "app/package.json"
d = json.load(open(path))
d["dependencies"]["@prvis/db"] = "file:./packages/db"
d["dependencies"]["@prvis/entitlements"] = "file:./packages/entitlements"
d["dependencies"]["@prvis/pbac"] = "file:./packages/pbac"
d["dependencies"]["@prvis/storage"] = "file:./packages/storage"
d["dependencies"]["@prvis/kc-multi-region"] = "file:./packages/kc-multi-region"
# @prvis/storage's own package.json needs these -- vendoring as plain files doesn't
# auto-install a package's own transitive dependencies the way a real npm workspace
# would, so they have to be declared directly here too. Real build failure without
# this, found and fixed once already -- capturing it in the sync script itself now
# so it doesn't get silently lost on the next sync.
d["dependencies"]["@aws-sdk/s3-request-presigner"] = d["dependencies"].get("@aws-sdk/client-s3", "^3.1066.0")
json.dump(d, open(path, "w"), indent=2)
PYEOF

echo "[sync] Restoring this repo's own real .env.example (source repo's copy is stale/pre-Keycloak) ..."
git checkout HEAD -- app/.env.example

echo "[sync] Syncing vendored packages (db, pbac, entitlements, storage) -- these are now"
echo "       local files nested inside app/packages/ (see the git+https ssh-rewrite bug"
echo "       noted in the Dockerfile), so they need this same explicit re-sync whenever"
echo "       the source changes."
for pkg in db pbac entitlements storage kc-multi-region; do
  rm -rf "app/packages/$pkg"
  mkdir -p "app/packages"
  cp -r "$PRVIS_REPO/packages/$pkg" "app/packages/$pkg"
  rm -rf "app/packages/$pkg/node_modules"
done

echo "[sync] Done. Review 'git status'/'git diff' before committing."
