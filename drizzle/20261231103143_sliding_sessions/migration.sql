ALTER TABLE "sessions" ADD COLUMN "last_activity_at" timestamp with time zone;
--> statement-breakpoint
-- Sessions carry no role snapshot. Even changes made outside the auth service
-- must require fresh credentials before the new privileges can be used.
CREATE FUNCTION public.revoke_sessions_on_account_change() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
    UPDATE public.sessions
       SET revoked_at = clock_timestamp()
     WHERE user_id = NEW.id AND revoked_at IS NULL;
    RETURN NEW;
END;
$$;
--> statement-breakpoint
CREATE TRIGGER revoke_sessions_on_account_change
AFTER UPDATE ON public.users
FOR EACH ROW WHEN (
    OLD.role IS DISTINCT FROM NEW.role
    OR OLD.password_hash IS DISTINCT FROM NEW.password_hash
    OR (OLD.is_active AND NOT NEW.is_active)
)
EXECUTE FUNCTION public.revoke_sessions_on_account_change();
