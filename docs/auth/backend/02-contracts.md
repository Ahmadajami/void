# 02 · Shared contracts and credentials

Read the [backend agent prompt](README.md), [form rules](../../../.agents/rules/superforms.md) and [localization rules](../../../.agents/rules/localization.md). This step can start independently of the database migration.

## Tasks

1. Under `src/lib/schemas/auth/`, export browser-safe, localized Zod 4 factories. Resolve messages per request and update both source message catalogs. Share field validators and export types using `ReturnType`, `z.input` and `z.output`. Keep database types server-only.
2. Define the following strict input allowlists. Reject unexpected authority fields. Form actions will validate with Superforms on the server and remove all password fields before returning failures.

| Factory                 | Accepted fields                                |
| ----------------------- | ---------------------------------------------- |
| `signupSchema()`        | `name`, `phone`, `password`, `confirmPassword` |
| `loginSchema()`         | `phone`, `password`                            |
| `adminLoginSchema()`    | `username`, `password`                         |
| `resetPasswordSchema()` | `password`, `confirmPassword`                  |

3. Trim and require a nonempty name. Normalize Arabic and Western digits, accept Syrian national and international phone formats, validate with `libphonenumber-js` and store E.164. Reuse the existing operator username rules, trimming and lowercasing 3–64 ASCII characters starting with a letter, followed by letters, digits, dots, underscores or hyphens.
4. Require matching confirmation for signup and reset. Allow 15–128 Unicode code points for new passwords. Never trim, normalize or silently truncate passwords. Separate credential verification from new-password policy so a future policy change cannot lock out existing accounts. Validate the raw reset token separately in the server transport. Never expose it through form data.
5. Keep password hashing and verification in [security.ts](../../../src/lib/server/modules/auth/security.ts). Delegate to `hash(password)` and `verify(encoded, password)` from `@node-rs/argon2`. Let the package generate salts and parse encoded hashes. When upgrading, confirm that defaults still use Argon2id with at least 19 MiB of memory, two passes, parallelism one and a fresh random salt per hash. Check compatibility with existing hashes and the deployment runtime.
6. Define a safe profile projection of `id` and `name`. Use `z.uuid()` for mixed UUID versions. Use inferred SvelteKit page types for normal loads and explicit Zod output contracts only for real serialization boundaries. Never expose an inferred database user as a public result.

## Handoff

Give Step 04 the actual imports, parsed field types, canonicalization rules and credential API. Report any dependency or runtime changes. Verify catalog parity, build after message changes and run focused formatting and type checks. Keep authentication pages out of this step.
