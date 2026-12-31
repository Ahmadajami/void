# 01 · Schema and migration

Read the [backend agent prompt](README.md) first. Own the Drizzle schema, relations, migration and corresponding schema documentation. Start with [current auth tables](../../../src/lib/server/db/schema/auth.ts), [column helpers](../../../src/lib/server/db/schema/columns.ts) and [migration history](../../../drizzle/).

## Tasks

1. Preserve the applied operator migration and the pending UUIDv7 migration. Confirm their order and snapshot lineage. Generate a follow-up migration with `pnpm db:generate` and review SQL manually. Never edit applied history or run `db:migrate`.
2. Export `userRole` as a PostgreSQL enum with `user`, `manager`, `admin`. Derive `UserRole` from it. Default to `user`. Use `primaryId()` for independent IDs, native UUID references without defaults, and `.returning()` for generated values. Keep existing UUIDv4 references valid. Maintain separate timezone-aware creation and update times for mutable records.
3. Implement these five tables and update relations and exports. Retain useful indexes and constraints.

| Table                   | Columns and invariants                                                                                                                                                                                                                           |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `users`                 | `id`, nonempty `name`, unique nullable `username` and `phone`, `password_hash`, `role`, `is_active`, nullable `phone_verified_at`, `created_at`, `updated_at`. Require a canonical phone for users and a canonical username for managers/admins. |
| `sessions`              | `id`, `user_id` FK, unique `token_hash`, `created_at`, `expires_at`, nullable `revoked_at`. Index user and expiry. Require positive lifetime.                                                                                                    |
| `password_reset_tokens` | `id`, `user_id` and `issued_by` FKs to users, unique `token_hash`, `created_at`, `expires_at`, nullable `used_at`. Index user and expiry.                                                                                                        |
| `audit_logs`            | `id`, `actor_id` FK to users, `action`, `resource_type`, `resource_id` text, nullable `reason`, `created_at`. Preserve actor and resource indexes.                                                                                               |
| `auth_rate_limits`      | Composite key on `scope`, `key_digest`, `window_start`. Store `attempts` and indexed `expires_at`. No additional ID.                                                                                                                             |

## Migration safety

- Rename accounts to users, audit entries to audit logs and corresponding reference columns without dropping records. Preserve hashes, activation state, audit history and timestamps. Backfill operator usernames from validated logins and member phones only from canonicalizable numbers. Keep phone verification unset without proof. Revoke all legacy sessions at cutover.
- Map Owner to Admin and member to User. Never map Staff to Manager automatically. Before destructive changes, include a transactional precondition that aborts on Staff, grants, ambiguous identities, missing profile data, collisions or missing required names. Document the review needed for any such rows. Do not fabricate identities or discard grant history.
- Remove legacy constraints, tables and enums only after safe conversion and validation. Review Drizzle's rename proposals and generated snapshot. Document migration order, a backup/restore checkpoint and the need for coordinated deployment with the new server code.
- Update the obsolete grant-based rule in [architecture](../../../.agents/rules/architecture.md) and [schema notes](../../SCHEMA.md). Keep old migration files as historical evidence.

## Handoff

Run `pnpm db:check` and inspect generated SQL for unexpected drops or rewritten IDs. Identify any TypeScript consumers still referencing the old schema for Step 03. Hand off exact table exports and migration paths. This step alone is not deployable.
