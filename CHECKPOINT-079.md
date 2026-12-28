# 079 — Restaurant operations (28 December 2026)
Branch from release/071-pro-launch at 4016de380d1799def907086811f23408947e233c. Not deployed. No production SQL executed.

- Staff/owner can add dine-in products, quantities and kitchen notes from table dialog. Server verifies merchant session and restaurant, computes price, uses existing order insertion and idempotence; not an impersonation of VIP customers.
- Confirm before deleting a free table; existing orders/visible confirmed reservations block deletion. Floor layout still uses device-local storage (existing limitation).
- Default phone prefix follows chosen language when phone input is empty, remains manually editable. English defaults to UK +44.
- Product publishing buttons display checkmarks and channel-specific labels, hidden irrelevant controls; existing product prices retained when deselected.
- Reservations: distinguish agenda date; optional per-weekday schedule, existing configuration fallback, manual named guest booking assigned to a table, no VIP account or marketing consent assumed. Weekly data and guest names require migration. Manual reservations check confirmed overlaps and capacity under advisory lock. No push to guests without an account. Existing client reservations unchanged.

Local checks: five targeted Node tests passed (prefixes, weekly validation, owner save, manual reservation isolation, owner slots). Node syntax checked API route and booking module. Full Next.js build and browser/device verification not run; SQL migration not executed or integration-tested. Before production: migration against disposable database with old and new fixtures, check triggers/permissions and retention of guest names, simultaneous reservation tests, build and test in preview, manually verify staff and owner ordering, catalogue and agenda, iOS/Android. No changes to logo or plans. 
