# 04 · Signup, login and recovery

Read the [backend agent prompt](README.md). Requires the [schema](01-schema.md), [contracts](02-contracts.md) and [sessions](03-sessions.md). Own `src/lib/server/modules/auth/auth.bl.ts`, `auth.crud.ts` and typed domain failures. Coordinate the rate-limit query exports with Step 03.

## Use cases

| Export                | Trusted inputs and behavior                                                                                                                                           |
| --------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `registerUser`        | Parsed signup fields. Persist only name, canonical phone and hash. Force role `user`, leave verification unset and create the Club session atomically.                |
| `loginUser`           | Parsed Club login. Match an active User by phone.                                                                                                                     |
| `loginAdmin`          | Parsed administrative login. Match an active Manager or Admin by username.                                                                                            |
| `getOwnProfile`       | Trusted User context. Query by the actor's ID only and return the approved projection.                                                                                |
| `issueMemberReset`    | Trusted Admin context and selected member ID after manual WhatsApp sender verification. Recheck current Admin authority, active target, User role and verified phone. |
| `resetMemberPassword` | Raw one-time token from trusted server transport, validated new password. Replace the member credential and revoke sessions.                                          |

## Requirements

- Accept parsed Zod output once. Explicitly pick writable fields, discarding confirmation before persistence. Keep `RequestEvent`, cookies and redirects outside business logic. Export explicit result types. Session issuance results are private to the server transport.
- Enforce Step 03 budgets before expensive hashing. The limiter reads the request IP internally. Use a database unique constraint for concurrent signup. Map only relevant conflicts to generic signup guidance. Never merge an existing membership, attach orders or mark a phone verified on registration.
- Use the same login error for unknown, inactive, wrong-role and wrong-password accounts. Perform comparable Argon2 verification work for missing credentials. After verification, recheck the current hash, role and active status under a row lock before issuing a fresh session. Avoid long transactions during password hashing.
- Recovery is manual. If the number cannot be verified, leave the account unchanged and direct the case to in-person review. Never accept name and birthday as proof. Do not send messages, create recovery endpoints or implement privileged-account recovery here.
- Serialize issuance per member. Invalidate prior unused links, generate an independent 32-byte random token and store only its digest with a 15-minute expiry. Audit issuance in the same transaction. Return the raw token once to the trusted Admin delivery boundary only.
- During reset, lock the target in consistent order, conditionally consume a still-valid unused token, update the hash and `updatedAt`, invalidate outstanding links and revoke sessions in one transaction. Concurrent or replayed submissions must fail without changing credentials. Require login after reset.
- Keep errors typed and secret-free. Distinguish invalid credentials, rejected registration, invalid reset, forbidden, throttled with retry seconds, and unavailable storage. Never pass raw database exceptions into a form response.

## Handoff

List function signatures and error variants for Step 05. Document the manual delivery boundary and any unimplemented operational prerequisites. Review transaction boundaries, explicit query projections and returned data. Run existing focused checks only.
