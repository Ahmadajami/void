CREATE TYPE "account_kind" AS ENUM('operator', 'member');--> statement-breakpoint
CREATE TYPE "operator_role" AS ENUM('owner', 'staff');--> statement-breakpoint
CREATE TYPE "permission" AS ENUM('orders.process', 'visits.record', 'menu.edit', 'pricing.publish', 'spaces.edit', 'venue.edit', 'history.read', 'orders.correct', 'points.adjust', 'points.transfer', 'rewards.redeem', 'accounts.recover', 'accounts.delete', 'gifts.manage');--> statement-breakpoint
CREATE TABLE "accounts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"login" text NOT NULL UNIQUE,
	"password_hash" text NOT NULL,
	"kind" "account_kind" NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "accounts_id_kind_unique" UNIQUE("id","kind"),
	CONSTRAINT "login_nonempty" CHECK (btrim("login") <> '')
);
--> statement-breakpoint
CREATE TABLE "audit_entries" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"operator_id" uuid NOT NULL,
	"action" text NOT NULL,
	"resource_type" text NOT NULL,
	"resource_id" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"reason" text
);
--> statement-breakpoint
CREATE TABLE "grants" (
	"operator_id" uuid,
	"permission" "permission",
	"granted_by" uuid NOT NULL,
	"granted_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "grants_pkey" PRIMARY KEY("operator_id","permission")
);
--> statement-breakpoint
CREATE TABLE "operators" (
	"account_id" uuid PRIMARY KEY,
	"kind" "account_kind" DEFAULT 'operator'::"account_kind" NOT NULL,
	"role" "operator_role" DEFAULT 'staff'::"operator_role" NOT NULL,
	CONSTRAINT "operator_kind_only" CHECK ("kind" = 'operator')
);
--> statement-breakpoint
CREATE TABLE "sessions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"account_id" uuid NOT NULL,
	"token_digest" text NOT NULL UNIQUE,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"revoked_at" timestamp with time zone,
	CONSTRAINT "session_positive_lifetime" CHECK ("expires_at" > "created_at")
);
--> statement-breakpoint
CREATE INDEX "audit_operator_time_idx" ON "audit_entries" ("operator_id","created_at");--> statement-breakpoint
CREATE INDEX "audit_resource_idx" ON "audit_entries" ("resource_type","resource_id");--> statement-breakpoint
CREATE INDEX "grants_granted_by_idx" ON "grants" ("granted_by");--> statement-breakpoint
CREATE INDEX "sessions_account_idx" ON "sessions" ("account_id");--> statement-breakpoint
CREATE INDEX "sessions_expiry_idx" ON "sessions" ("expires_at");--> statement-breakpoint
ALTER TABLE "audit_entries" ADD CONSTRAINT "audit_entries_operator_id_operators_account_id_fkey" FOREIGN KEY ("operator_id") REFERENCES "operators"("account_id");--> statement-breakpoint
ALTER TABLE "grants" ADD CONSTRAINT "grants_operator_id_operators_account_id_fkey" FOREIGN KEY ("operator_id") REFERENCES "operators"("account_id");--> statement-breakpoint
ALTER TABLE "grants" ADD CONSTRAINT "grants_granted_by_operators_account_id_fkey" FOREIGN KEY ("granted_by") REFERENCES "operators"("account_id");--> statement-breakpoint
ALTER TABLE "operators" ADD CONSTRAINT "operators_account_id_kind_accounts_id_kind_fkey" FOREIGN KEY ("account_id","kind") REFERENCES "accounts"("id","kind");--> statement-breakpoint
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_account_id_accounts_id_fkey" FOREIGN KEY ("account_id") REFERENCES "accounts"("id") ON DELETE CASCADE;