#!/usr/bin/env bash
# Synthetic pipe test only. The stub always precedes real programs on PATH.
set -euo pipefail
umask 077
tmp=$(mktemp -d)
export BACKUP_CERT="$tmp/recipient.pem" BACKUP_DIR="$tmp/archive"
trap 'rm -rf -- "$tmp"' EXIT
mkdir "$BACKUP_DIR"
export PGPASSFILE="$tmp/pass" PGSSLROOTCERT="$tmp/ca"
touch "$PGPASSFILE" "$PGSSLROOTCERT"
openssl req -x509 -newkey rsa:3072 -nodes -days 1 -subj /CN=Fixture -keyout "$tmp/key" -out "$BACKUP_CERT" 2>/dev/null
printf '%s\n' '#!/bin/sh' 'test "$PGSSLMODE" = verify-full || exit 5' 'printf "synthetic-only"' 'exit "${STUB_EXIT:-0}"' >"$tmp/pg_dump"
chmod 700 "$tmp/pg_dump"
export PATH="$tmp:$PATH"
[[ "$(command -v pg_dump)" = "$tmp/pg_dump" ]]
if STUB_EXIT=1 bash scripts/backup.sh; then exit 1; fi
[[ -z "$(ls -A "$BACKUP_DIR")" ]]
name=$(bash scripts/backup.sh)
[[ "$(openssl cms -decrypt -binary -inform DER -inkey "$tmp/key" -recip "$BACKUP_CERT" -in "$BACKUP_DIR/$name")" = synthetic-only ]]
[[ "$(stat -c %a "$BACKUP_DIR/$name")" = 600 ]]
head -c -40 "$BACKUP_DIR/$name" >"$tmp/cut"
if openssl cms -decrypt -binary -inform DER -inkey "$tmp/key" -recip "$BACKUP_CERT" -in "$tmp/cut" >/dev/null 2>&1; then exit 1; fi
printf 'OK encrypted stream, decryption, permissions, failed export cleanup\n'
