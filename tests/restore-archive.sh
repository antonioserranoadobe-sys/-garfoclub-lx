#!/usr/bin/env bash
# Synthetic data only. Private disposable PostgreSQL cluster on loopback with ephemeral SCRAM.
set -euo pipefail
umask 077
unset PGSERVICE PGSERVICEFILE PGHOSTADDR PGOPTIONS PGDATABASE PGPASSWORD PGPORT
tmp=$(mktemp -d /tmp/theyep.XXXXXXXX)
export PGHOST=127.0.0.1 PGUSER=postgres PGDATA="$tmp/db" PGPORT=55432
trap 'if [[ -f "$PGDATA/postmaster.pid" ]]; then pg_ctl -m immediate -w stop >/dev/null || exit 1; fi; rm -rf -- "$tmp"' EXIT
openssl rand -hex 32 >"$tmp/pass"
export PGPASSFILE="$tmp/pgpass"
printf '%s:%s:*:postgres:%s\n' "$PGHOST" "$PGPORT" "$(cat "$tmp/pass")" >"$PGPASSFILE"
initdb -U postgres -A scram-sha-256 --pwfile="$tmp/pass" --no-locale -E UTF8 >/dev/null
pg_ctl -l "$tmp/log" -o "-c listen_addresses=127.0.0.1 -c unix_socket_directories='' -p $PGPORT" -w start >/dev/null || { cat "$tmp/log"; exit 1; }
for db in original restored; do createdb "$db"; done
psqlq(){ psql -X -v ON_ERROR_STOP=1 -Atq -d "$@"; }
node --input-type=module <<'JS' | psqlq original
import {prepareDatabase} from './tests/local-stack.mjs';
await prepareDatabase({exec:async sql=>console.log(/^set local/i.test(sql)?'begin;\n'+sql+'\ncommit;':sql)});
JS
psqlq original <<'SQL'
insert into restaurants(id,name) values('one','Demo'),('two','Other');
insert into clients(restaurant_id,qr_code,full_name,points) values('one','card','Demo',9);
insert into orders(restaurant_id,client_qr,price,status) values('one','card',7,'Pending');
SQL
inventory(){
 { echo 'select row_to_json(i) from ('; sed 's/;$//' scripts/restore-check.sql; echo ') i;'; } | psqlq "$1"
}
inventory original >"$tmp/before"
openssl req -x509 -newkey rsa:3072 -nodes -days 1 -subj /CN=Fixture -keyout "$tmp/key" -out "$tmp/cert" 2>/dev/null
pg_dump -Fc -n public -n theyep_privacy original |
 openssl cms -encrypt -binary -stream -aes-256-gcm -outform DER -out "$tmp/copy" "$tmp/cert"
openssl cms -decrypt -binary -inform DER -inkey "$tmp/key" -recip "$tmp/cert" -in "$tmp/copy" -out "$tmp/dump"
psqlq restored -c "drop schema public;" # only the empty schema in the disposable cluster
pg_restore --exit-on-error --single-transaction -d restored "$tmp/dump"
inventory restored >"$tmp/after"
node scripts/compare-restore.mjs "$tmp/before" "$tmp/after"
[[ $(psqlq restored -c "select points from clients where restaurant_id='one' and qr_code='card'") == 9 ]]
psqlq restored -c "update restaurants set team_digest='demo'; update restaurants set session_version=session_version+1;"
[[ $(psqlq restored -c "select count(*) from restaurants where team_digest is null") == 2 ]]
psqlq restored -c "select theyep_privacy.maintain(true);"
[[ $(psqlq restored -c "select count(*) from orders where status='Pending' and price=7") == 1 ]]
echo 'OK encrypted dump, restore, inventory, revocation and open order'
