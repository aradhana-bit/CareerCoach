-- CareerCoach student platform expansion. Safe to run more than once.
UPDATE profiles SET user_type = 'student' WHERE user_type <> 'student';
DO $$
DECLARE constraint_name TEXT;
BEGIN
  FOR constraint_name IN
    SELECT conname FROM pg_constraint
    WHERE conrelid = 'profiles'::regclass AND contype = 'c' AND pg_get_constraintdef(oid) ILIKE '%user_type%'
  LOOP
    EXECUTE format('ALTER TABLE profiles DROP CONSTRAINT %I', constraint_name);
  END LOOP;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'profiles_student_only_check') THEN
    ALTER TABLE profiles ADD CONSTRAINT profiles_student_only_check CHECK (user_type = 'student');
  END IF;
END $$;
CREATE TABLE IF NOT EXISTS student_workspace_data (
  user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  data JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_student_workspace_data_updated ON student_workspace_data(updated_at DESC);
