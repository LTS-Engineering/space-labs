#!/usr/bin/env bash
set -euo pipefail

required=(
  IONOS_SFTP_HOST
  IONOS_SFTP_USERNAME
  IONOS_SFTP_PASSWORD
  IONOS_SFTP_KNOWN_HOSTS
  IONOS_REMOTE_PATH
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

# Accept an SFTP home directory or a path relative to it.
IONOS_REMOTE_PATH="${IONOS_REMOTE_PATH//$'\r'/}"
IONOS_REMOTE_PATH="${IONOS_REMOTE_PATH%$'\n'}"
if [[ "$IONOS_REMOTE_PATH" != / && "$IONOS_REMOTE_PATH" != . && "$IONOS_REMOTE_PATH" != ./ &&
      ! "$IONOS_REMOTE_PATH" =~ ^(\./|/)?[A-Za-z0-9_][A-Za-z0-9._-]*(/[A-Za-z0-9_][A-Za-z0-9._-]*)*/?$ ]]; then
  echo 'Invalid SFTP path. Use slash-separated directory names without spaces or parent segments.' >&2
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

remote="${IONOS_SFTP_USERNAME}@${IONOS_SFTP_HOST}"
dest="${IONOS_REMOTE_PATH%/}/"
options=(-o BatchMode=no -o ConnectTimeout=20 -o StrictHostKeyChecking=yes
         -o "UserKnownHostsFile=$deploy_tmp/ssh/known_hosts")
# Prove that the selected directory serves the education domain before replacing files.
probe="space-labs-$(openssl rand -hex 16).txt"
openssl rand -hex 24 > "$deploy_tmp/$probe"
transfer() {
  sshpass -e sftp "${options[@]}" -b - "$remote" <<< "$1"
}
# Create a missing publication directory, but never change its parent.
if [[ "$dest" != / && "$dest" != ./ ]]; then
  transfer "-mkdir ${dest%/}
cd $dest"
fi
verify_destination() {
  local verified=no
  transfer "put $deploy_tmp/$probe ${dest}$probe" || return 1
  if curl -fsS --max-time 20 --retry 2 "https://edu.lts-dev.org/$probe" | cmp -s - "$deploy_tmp/$probe"; then
    verified=yes
  fi
  local main_status
  main_status=$(curl -sS --max-time 20 -o "$deploy_tmp/main" -w '%{http_code}' "https://lts-dev.org/$probe") || verified=no
  transfer "rm ${dest}$probe" || exit 1
  [[ "$verified" == yes && "$main_status" == 404 ]]
}
if ! verify_destination; then
  echo 'Checking whether the SFTP account is already scoped to the education domain.'
  dest=./
  if ! verify_destination; then
    echo 'No verified destination exclusive to edu.lts-dev.org. Publication stopped.' >&2
    exit 1
  fi
fi
sshpass -e scp -r "${options[@]}" "${site_entries[@]}" exports/index.html "$remote:$dest"
