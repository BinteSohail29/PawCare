-- ===========================================================================
-- PawCare :: 004_lockdown
-- Supabase also publishes the public schema through its own REST API. PawCare
-- never uses that API, so it is closed: with row level security on and no
-- policies, only the database owner (this server) can touch these tables.
-- ===========================================================================
DO $$
DECLARE t record;
BEGIN
  FOR t IN SELECT tablename FROM pg_tables WHERE schemaname = 'public' LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t.tablename);
  END LOOP;
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
    REVOKE ALL ON ALL TABLES    IN SCHEMA public FROM anon, authenticated;
    REVOKE ALL ON ALL SEQUENCES IN SCHEMA public FROM anon, authenticated;
    ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON TABLES    FROM anon, authenticated;
    ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON SEQUENCES FROM anon, authenticated;
  END IF;
END $$;

-- One-time code that lets the owner create the first admin at /admin.html.
-- Only someone who can open this database can read it, and it is deleted the
-- moment it is used.
INSERT INTO app_meta (key, value)
SELECT 'setup_code', upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 16))
 WHERE NOT EXISTS (SELECT 1 FROM users)
ON CONFLICT (key) DO NOTHING;
