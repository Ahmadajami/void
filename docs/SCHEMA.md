# VOID PostgreSQL schema proposal

Logical schema for [the launch plan](PLAN.md). This is a design, not an applied migration. Use UUID primary keys unless a composite key is specified, foreign keys for references and timezone-aware timestamps. Display business times in Asia/Damascus. Use exact numeric amounts and explicit currency codes. Use checked status values. Index foreign keys and high-frequency lookups.

## Venue and catalog

| Table          | Main fields and constraints                                                                                                                   |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| venue          | name, timezone, public WhatsApp, map and social links, gaming_rates_visible                                                                   |
| opening_hours  | venue_id, weekday, opens, closes, spans_midnight                                                                                              |
| assets         | unique storage_key, width, height, alt_en, alt_ar                                                                                             |
| gallery        | venue_id, optional space_id, asset_id, position                                                                                               |
| spaces         | venue_id, unique stable spot_code, kind, number, localized name, description and equipment, active                                            |
| gaming_rates   | venue_id, optional space_id, optional player_count, hourly_syp, effective_at. Couch tiers quote a group total. VIP prices ignore player count |
| categories     | name_en, name_ar, position, visible                                                                                                           |
| products       | category_id, localized name and description, optional asset_id, available, visible, position                                                  |
| option_groups  | localized name, min_choices, max_choices, require 0 ≤ min ≤ max                                                                               |
| product_groups | product_id and group_id form the key, position                                                                                                |
| options        | group_id, localized label, available, position. Preset syrup recipes are selectable options                                                   |
| price_books    | effective_at, new_syp_per_usd, rounding_increment, published_by, status. Require positive rate and increment                                  |
| prices         | book_id, exactly one product_id or option_id, source_currency, source_amount, published_syp. Unique per book and target                       |

Publish a complete price book atomically. Keep fixed SYP entries unchanged. Store variants as required single-choice groups with price differences, and optional extras as additional selections. Validate that all selected options belong to the product. No stock counts or capacity fields.

## People and access

The [auth schema](../src/lib/server/db/schema/auth.ts) implements one role per user. `users` holds name, password hash, activation, creation and update times, unique nullable username and phone, and optional phone verification time. Users sign in with a Syrian E.164 phone. Managers and Admins use canonical usernames. Only Admins issue recovery links for verified Users.

- `sessions` references a user and stores a unique digest, creation, absolute expiry, nullable last activity and revocation times.
- `password_reset_tokens` references member and issuer and stores a unique digest, creation, expiry and use times.
- `audit_logs` records actor, action, resource type and text ID, optional reason and creation time.
- `auth_rate_limits` counts attempts by scope, library-generated key and fixed window start, with indexed expiry. The `key_digest` column holds the full `sveltekit-rate-limiter` key, including its plugin index and SHA-256 digest.

### Coordinated cutover

Keep the applied [operator migration](../drizzle/20261227154132_operator_access/migration.sql), then the pending [native UUIDv7 defaults](../drizzle/20261230151636_native_uuidv7/migration.sql), then the pending [role conversion](../drizzle/20261230153932_auth_roles/migration.sql). PostgreSQL 18 supplies independent IDs. Existing UUIDs, timestamps, activation, hashes and audit references survive conversion.

Before any approved cutover, pause writes, take a backup and verify restoration. Review every legacy ID. The original schema has no names. For populated databases separately stage actual reviewed names in nullable `accounts.name text` before conversion. Review operator profiles and canonical collisions. Validate phones against the shared parser and stage unambiguous digits with 0, +963 or 00963 prefix. The migration uses the Syrian numbering patterns from libphonenumber-js 1.13.19. Resolve missing or ambiguous data before retrying. Staff and grants block conversion pending separate owner-approved disposition and preservation of grant history.

Run the conversion as one transaction with exclusive locks in a coordinated server release. Owners become Admins, members become Users, phone verification stays unset and legacy sessions are revoked. Verify the new server before reopening traffic. Apply the [sliding session migration](../drizzle/20261231103143_sliding_sessions/migration.sql) after role conversion and before serving the new validator. Drain all old instances before resuming traffic. They ignore idle expiry.

The nullable `last_activity_at` has no backfill. Existing rows use creation time and may immediately require sign-in. The migration also adds a trigger that revokes outstanding sessions in the same transaction on password hash changes, role changes or disablement. Drizzle's snapshot represents the column only. Verify the SQL trigger `revoke_sessions_on_account_change` on `public.users` before reopening traffic, including after a restore or schema rebuild.

On rollback retain the idle check or revoke all outstanding sessions while traffic is paused before restoring a fixed-only validator. If restoring a backup, revoke those sessions after restoration and before reopening traffic. Keep the server compatible with the restored schema.

## Orders and rewards

| Table             | Main fields and constraints                                                                                                                         |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| visits            | space_id, optional member_id, started_at, paid_at, gaming_syp, recorded_by. One visit can have zero or many orders                                  |
| orders            | unique reference, unique request_key, space_id, optional visit_id, book_id, status, total_syp, created_at, expires_at, received_at, paid_at, source |
| order_lines       | order_id, product_id, quantity greater than zero, name and unit price snapshots, selected option snapshots                                          |
| order_corrections | order_id, actor_id, occurred_at, reason, before and after totals and changed lines                                                                  |
| point_rates       | effective_at unique, points_per_visit, owner_id                                                                                                     |
| point_entries     | member_id, optional visit_id, kind, signed delta, recorded_at, actor_id, reason, unique operation_key                                               |
| rewards           | localized title, point_cost, kind, birthday validity, active                                                                                        |
| redemptions       | member_id, reward_id, point_cost_snapshot, verified_by, redeemed_at, unique operation_key                                                           |

- Index orders by status and expiry and visits by member and service date. An unpaid order has no point credit. Keep the short reference separate from the retry key. Use the original reference when re-entering an expired sale.
- Group several payments from the same ordering member under one visit. Separate groups on the same couch can have different visits. Explicitly confirm a return visit. For gaming-only payments, link points directly to the visit.
- Enforce a partial unique index on visit_id for earning entries. Require a visit for those entries. Snapshot the actual award in the ledger. Use an atomic balance check and deduction for redemption. Record refunds as separate manual adjustments.
- On history expiry, detach the member from the visit and remove traceable visit references from the points ledger. Preserve the balance through an aggregate opening entry before removing old transaction links. Keep closed visits ineligible for new credits. Test for indirect links through audit records and backups.
- On account deletion, remove or anonymize identifying relationships according to the agreed policy. Expire pending requests independently of paid history. No live orders, guest details or credentials belong in fixtures.
