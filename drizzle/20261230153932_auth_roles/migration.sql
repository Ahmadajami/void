CREATE TYPE "user_role" AS ENUM('user', 'manager', 'admin');--> statement-breakpoint
CREATE TABLE "auth_rate_limits" (
	"scope" text,
	"key_digest" text,
	"window_start" timestamp with time zone,
	"attempts" integer NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	CONSTRAINT "auth_rate_limits_pkey" PRIMARY KEY("scope","key_digest","window_start")
);
--> statement-breakpoint
CREATE TABLE "password_reset_tokens" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7(),
	"user_id" uuid NOT NULL,
	"issued_by" uuid NOT NULL,
	"token_hash" text NOT NULL UNIQUE,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"used_at" timestamp with time zone,
	CONSTRAINT "reset_positive_lifetime" CHECK ("expires_at" > "created_at")
);
--> statement-breakpoint
-- Run as one Drizzle transaction. A reviewed name must be staged for each legacy ID.
LOCK TABLE accounts, operators, grants, sessions, audit_entries IN ACCESS EXCLUSIVE MODE;
--> statement-breakpoint
ALTER TABLE accounts ADD COLUMN IF NOT EXISTS name text;
--> statement-breakpoint
DO $$
BEGIN
  IF EXISTS (SELECT FROM grants) OR EXISTS (SELECT FROM operators WHERE role = 'staff') THEN
    RAISE EXCEPTION 'Staff or grants require separate review and preservation';
  END IF;
  IF EXISTS (
    SELECT FROM accounts a LEFT JOIN operators o ON o.account_id = a.id
    WHERE a.name IS NULL OR a.name !~ '[^[:space:]]'
       OR (a.kind = 'operator' AND (o.role IS DISTINCT FROM 'owner'
           OR btrim(a.login) COLLATE "C" !~ '^[A-Za-z][A-Za-z0-9._-]{2,63}$'))
       OR (a.kind = 'member' AND (o.account_id IS NOT NULL
           OR btrim(a.login) !~ '^([+]963|00963|0)((1([1478][0-9]|[2356])|21[0-9]|3([13][0-9]|4)|4[134]|5[1-3]|2[1-5])[0-9]{6}|(50|9[03-689])[0-9]{7})$'))
  ) THEN
    RAISE EXCEPTION 'Review missing names, profiles or ambiguous login identifiers';
  END IF;
END $$;
--> statement-breakpoint
ALTER TABLE "audit_entries" RENAME TO "audit_logs";--> statement-breakpoint
ALTER TABLE "accounts" RENAME TO "users";--> statement-breakpoint
ALTER TABLE "audit_logs" RENAME COLUMN "operator_id" TO "actor_id";--> statement-breakpoint
ALTER TABLE "sessions" RENAME COLUMN "account_id" TO "user_id";--> statement-breakpoint
ALTER TABLE "sessions" RENAME COLUMN "token_digest" TO "token_hash";--> statement-breakpoint
ALTER TABLE "users" RENAME COLUMN "active" TO "is_active";--> statement-breakpoint
ALTER INDEX "audit_operator_time_idx" RENAME TO "audit_actor_time_idx";--> statement-breakpoint
ALTER INDEX "sessions_account_idx" RENAME TO "sessions_user_idx";--> statement-breakpoint
ALTER TABLE "users" ALTER COLUMN "name" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "username" text;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "phone" text;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "role" "user_role" DEFAULT 'user'::"user_role" NOT NULL;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "phone_verified_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "updated_at" timestamp with time zone DEFAULT now() NOT NULL;--> statement-breakpoint
UPDATE users SET
  role = CASE WHEN kind = 'operator' THEN 'admin' ELSE 'user' END::user_role,
  username = CASE WHEN kind = 'operator' THEN lower(btrim(login) COLLATE "C") END,
  phone = CASE WHEN kind = 'member' THEN regexp_replace(btrim(login), '^([+]963|00963|0)', '+963') END,
  updated_at = created_at;
--> statement-breakpoint
DO $$
BEGIN
  IF EXISTS (SELECT FROM users WHERE username IS NOT NULL GROUP BY username HAVING count(*) > 1)
     OR EXISTS (SELECT FROM users WHERE phone IS NOT NULL GROUP BY phone HAVING count(*) > 1) THEN
    RAISE EXCEPTION 'Resolve canonical login collisions before cutover';
  END IF;
END $$;
--> statement-breakpoint
UPDATE sessions SET revoked_at = clock_timestamp() WHERE revoked_at IS NULL;
--> statement-breakpoint
ALTER TABLE users RENAME CONSTRAINT accounts_pkey TO users_pkey;
ALTER TABLE audit_logs RENAME CONSTRAINT audit_entries_pkey TO audit_logs_pkey;
ALTER TABLE sessions RENAME CONSTRAINT sessions_token_digest_key TO sessions_token_hash_key;
ALTER TABLE sessions RENAME CONSTRAINT sessions_account_id_accounts_id_fkey TO sessions_user_id_users_id_fkey;
--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "users_username_key" UNIQUE("username");--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "users_phone_key" UNIQUE("phone");--> statement-breakpoint
CREATE INDEX "rate_expiry_idx" ON "auth_rate_limits" ("expires_at");--> statement-breakpoint
CREATE INDEX "reset_user_idx" ON "password_reset_tokens" ("user_id");--> statement-breakpoint
CREATE INDEX "reset_issuer_idx" ON "password_reset_tokens" ("issued_by");--> statement-breakpoint
CREATE INDEX "reset_expiry_idx" ON "password_reset_tokens" ("expires_at");--> statement-breakpoint
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_actor_id_users_id_fkey" FOREIGN KEY ("actor_id") REFERENCES "users"("id");--> statement-breakpoint
ALTER TABLE "password_reset_tokens" ADD CONSTRAINT "password_reset_tokens_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id");--> statement-breakpoint
ALTER TABLE "password_reset_tokens" ADD CONSTRAINT "password_reset_tokens_issued_by_users_id_fkey" FOREIGN KEY ("issued_by") REFERENCES "users"("id");--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "name_required" CHECK ("name" ~ '[^[:space:]]');--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "username_format" CHECK ("username" COLLATE "C" ~ '^[a-z][a-z0-9._-]{2,63}$');--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "phone_format" CHECK ("phone" ~ '^[+]963[1-9][0-9]{7,8}$');--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "role_identity" CHECK (case when "role"='user' then "phone" is not null else "username" is not null end);--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "verified_phone_present" CHECK ("phone_verified_at" is null or "phone" is not null);--> statement-breakpoint
ALTER TABLE "audit_logs" DROP CONSTRAINT "audit_entries_operator_id_operators_account_id_fkey";--> statement-breakpoint
ALTER TABLE "grants" DROP CONSTRAINT "grants_operator_id_operators_account_id_fkey";--> statement-breakpoint
ALTER TABLE "grants" DROP CONSTRAINT "grants_granted_by_operators_account_id_fkey";--> statement-breakpoint
DROP TABLE "grants";--> statement-breakpoint
DROP TABLE "operators";--> statement-breakpoint
ALTER TABLE "users" DROP CONSTRAINT "accounts_id_kind_unique";--> statement-breakpoint
ALTER TABLE "users" DROP CONSTRAINT "accounts_login_key";--> statement-breakpoint
ALTER TABLE "users" DROP CONSTRAINT "login_nonempty";--> statement-breakpoint
ALTER TABLE "users" DROP COLUMN "login";--> statement-breakpoint
ALTER TABLE "users" DROP COLUMN "kind";--> statement-breakpoint
DROP TYPE "account_kind";--> statement-breakpoint
DROP TYPE "operator_role";--> statement-breakpoint
DROP TYPE "permission";