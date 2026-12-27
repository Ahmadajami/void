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

The [initial migration](../drizzle/20261227154132_operator_access/migration.sql) implements accounts, operators, grants, sessions and audit entries. Operators default to Staff with no grants. A composite foreign key restricts operator profiles to operator accounts. The application must enforce Owner-only grant changes and check current permissions on each protected operation.

| Table             | Main fields and constraints                                                                                                      |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| accounts          | unique login, password_hash, kind (member or operator), active, created_at                                                       |
| members           | account_id as key, name, normalized phone login, verified_at, optional birth_month and birth_day, subscribed_at, unsubscribed_at |
| operators         | account_id as key, role restricted to Owner or Staff                                                                             |
| grants            | operator_id and permission form the key, granted_by, granted_at. Start with no rows for Staff                                    |
| sessions          | account_id, unique token_digest, expires_at, revoked_at                                                                          |
| recovery_requests | account_id, unique token_digest, issued_by, expires_at, consumed_at                                                              |
| deletion_requests | member_id, requested_at, status, handled_by, completed_at                                                                        |
| audit_entries     | operator_id, action, resource type and ID, timestamp, reason. Exclude secrets and guest contact data                             |

Use the normalized phone as the member login with one authoritative stored value. Reserve previously verified memberships against unverified linking. Validate birthday fields together, including February 29. A member account grants no staff privileges. See the [permission list](PLAN.md#staff-access).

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
