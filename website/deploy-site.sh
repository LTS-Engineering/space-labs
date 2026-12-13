#!/usr/bin/env bash
set -euo pipefail

required=(
  IONOS_SFTP_HOST
  IONOS_SFTP_USERNAME
  IONOS_SFTP_PASSWORD
  IONOS_SFTP_KNOWN_HOSTS
  IONOS_EDU_REMOTE_PATH
)

for name in "${required[@]}"; do
  if [[ -z "${!name:-}" ]]; then
    printf 'Missing required GitHub secret: %s\n' "$name" >&2
    exit 1
  fi
done

if [[ ! "$IONOS_SFTP_HOST" =~ ^[A-Za-z0-9.-]+$ ]]; then
  echo 'IONOS_SFTP_HOST must be a hostname.' >&2
  exit 1
fi

if [[ ! "$IONOS_SFTP_USERNAME" =~ ^[A-Za-z0-9._-]+$ ]]; then
  echo 'IONOS_SFTP_USERNAME contains unsupported characters.' >&2
  exit 1
fi

if [[ ! "$IONOS_EDU_REMOTE_PATH" =~ ^/[A-Za-z0-9_-][A-Za-z0-9._-]*(/[A-Za-z0-9_-][A-Za-z0-9._-]*)*/?$ || "$IONOS_EDU_REMOTE_PATH" == *..* ]]; then
  echo 'IONOS_EDU_REMOTE_PATH must be an absolute webspace path without parent-directory segments.' >&2
  exit 1
fi

command -v sshpass >/dev/null || { echo 'sshpass is required.' >&2; exit 1; }

deploy_tmp="$(mktemp -d)"
trap 'rm -rf "$deploy_tmp"' EXIT
mkdir -p "$deploy_tmp/site" "$deploy_tmp/ssh"

# Only include the current catalogue and public assets.
cp exports/{LICENCES.md,LICENSE-MIT.txt} "$deploy_tmp/site/"
cp -R exports/site "$deploy_tmp/site/"
for fiche in presentations/*/fiche.json; do
  slug="$(basename "$(dirname "$fiche")")"
  [[ "$slug" =~ ^[a-z0-9]+(-[a-z0-9]+)*$ && -f "exports/$slug/index.html" ]] || exit 1
  mkdir "$deploy_tmp/site/$slug"
  cp -R "exports/$slug/"* "$deploy_tmp/site/$slug/"
done
[[ -s exports/index.html ]] || exit 1
if [[ -n "$(find "$deploy_tmp/site" -type l -print -quit)" ]]; then
  echo 'Unexpected symlink in publication.' >&2
  exit 1
fi

printf '%s\n' "$IONOS_SFTP_KNOWN_HOSTS" > "$deploy_tmp/ssh/known_hosts"
chmod 600 "$deploy_tmp/ssh/known_hosts"

if ! ssh-keygen -F "$IONOS_SFTP_HOST" -f "$deploy_tmp/ssh/known_hosts" >/dev/null 2>&1; then
  echo 'IONOS_SFTP_KNOWN_HOSTS has no host-key entry for IONOS_SFTP_HOST.' >&2
  exit 1
fi

export SSHPASS="$IONOS_SFTP_PASSWORD"

shopt -s nullglob
site_entries=("$deploy_tmp/site"/*)
if ((${#site_entries[@]} == 0)); then
  echo 'No website files were staged for deployment.' >&2
  exit 1
fi

target="${IONOS_SFTP_USERNAME}@${IONOS_SFTP_HOST}:${IONOS_EDU_REMOTE_PATH%/}/"
sshpass -e scp -r -o ConnectTimeout=20 -o BatchMode=no -o StrictHostKeyChecking=yes \
  -o "UserKnownHostsFile=$deploy_tmp/ssh/known_hosts" \
  "${site_entries[@]}" exports/index.html "$target"
