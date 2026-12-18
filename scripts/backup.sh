#!/usr/bin/env bash
# Run only on a trusted host with PostgreSQL tools, an external volume and a public key.
set -euo pipefail
umask 077
export LC_ALL=C
: "${PGPASSFILE:?Private PostgreSQL password file required}"
: "${PGSSLROOTCERT:?CA certificate required}"
: "${BACKUP_DIR:?Protected external destination required}"
: "${BACKUP_CERT:?Pinned public recipient certificate required}"
[[ -d "$BACKUP_DIR" && "$BACKUP_DIR" = /* && -f "$PGPASSFILE" && -f "$PGSSLROOTCERT" ]]
[[ -f "$BACKUP_CERT" ]] || exit 2
command -v pg_dump >/dev/null
openssl x509 -in "$BACKUP_CERT" -checkend 0 -noout >/dev/null
unset PGSERVICE PGSERVICEFILE PGHOSTADDR PGOPTIONS PGPASSWORD
export PGSSLMODE=verify-full PGCONNECT_TIMEOUT=15
name="theyep-$(date -u +%Y%m%dT%H%M%SZ).dump.cms"
part=$(mktemp "$BACKUP_DIR/.partial.XXXXXXXX")
trap 'rm -f -- "$part"' EXIT
pg_dump -w -h db.bberhpcwqmaurifebswe.supabase.co -p 5432 -U postgres -d postgres \
  --format=custom --schema=public --schema=theyep_privacy --lock-wait-timeout=10s |
  openssl cms -encrypt -binary -stream -aes-256-gcm -outform DER -out "$part" "$BACKUP_CERT"
[[ -s "$part" ]]
# Publish atomically on a filesystem with hard links. Never overwrite another run.
ln -T -- "$part" "$BACKUP_DIR/$name"
printf '%s\n' "$name"
