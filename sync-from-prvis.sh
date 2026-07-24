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

echo "[sync] Restoring the git-dependency package.json entries (source repo has '*', which never works standalone) ..."
python3 - << 'PYEOF'
import json
path = "app/package.json"
d = json.load(open(path))
for pkg in ["db", "entitlements", "pbac", "storage"]:
    d["dependencies"][f"@prvis/{pkg}"] = f"git+https://github.com/mbmjsuperuser7/prvis-pkg-{pkg}.git"
json.dump(d, open(path, "w"), indent=2)
PYEOF

echo "[sync] Restoring this repo's own real .env.example (source repo's copy is stale/pre-Keycloak) ..."
git checkout HEAD -- app/.env.example

echo "[sync] Done. Review 'git status'/'git diff' before committing."
