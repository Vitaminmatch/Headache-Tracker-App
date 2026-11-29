/*
# Add multi-user support: profiles table + user_id on headache_logs

## Changes

1. New Tables
- `profiles`
  - `id` (uuid, primary key, references auth.users)
  - `display_name` (text, user's display name)
  - `created_at` (timestamptz)

2. Modified Tables
- `headache_logs`: add `user_id` column (uuid, NOT NULL, defaults to auth.uid(), references auth.users)

3. Security
- Enable RLS on `profiles`.
- Grant SELECT, INSERT, UPDATE on `profiles` to `authenticated`.
- Owner-scoped CRUD policies on `profiles`.
- Replace anon policies on `headache_logs` with owner-scoped `authenticated` policies.
- Grant CRUD on `headache_logs` to `authenticated` only.
- Add index on `headache_logs(user_id, occurred_at DESC)`.
*/

CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name text NOT NULL DEFAULT '',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE ON profiles TO authenticated;

DROP POLICY IF EXISTS "select_own_profile" ON profiles;
CREATE POLICY "select_own_profile" ON profiles FOR SELECT
TO authenticated USING (auth.uid() = id);

DROP POLICY IF EXISTS "insert_own_profile" ON profiles;
CREATE POLICY "insert_own_profile" ON profiles FOR INSERT
TO authenticated WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "update_own_profile" ON profiles;
CREATE POLICY "update_own_profile" ON profiles FOR UPDATE
TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

-- Add user_id column to headache_logs
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'headache_logs' AND column_name = 'user_id') THEN
    ALTER TABLE headache_logs ADD COLUMN user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE;
  END IF;
END $$;

-- Replace anon policies with authenticated owner-scoped policies
DROP POLICY IF EXISTS "anon_select_headache_logs" ON headache_logs;
DROP POLICY IF EXISTS "anon_insert_headache_logs" ON headache_logs;
DROP POLICY IF EXISTS "anon_update_headache_logs" ON headache_logs;
DROP POLICY IF EXISTS "anon_delete_headache_logs" ON headache_logs;

DROP POLICY IF EXISTS "select_own_headache_logs" ON headache_logs;
CREATE POLICY "select_own_headache_logs" ON headache_logs FOR SELECT
TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_headache_logs" ON headache_logs;
CREATE POLICY "insert_own_headache_logs" ON headache_logs FOR INSERT
TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_headache_logs" ON headache_logs;
CREATE POLICY "update_own_headache_logs" ON headache_logs FOR UPDATE
TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_headache_logs" ON headache_logs;
CREATE POLICY "delete_own_headache_logs" ON headache_logs FOR DELETE
TO authenticated USING (auth.uid() = user_id);

-- Revoke anon access, grant authenticated only
REVOKE SELECT, INSERT, UPDATE, DELETE ON headache_logs FROM anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON headache_logs TO authenticated;

CREATE INDEX IF NOT EXISTS idx_headache_logs_user_occurred ON headache_logs(user_id, occurred_at DESC);
