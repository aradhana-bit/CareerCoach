ALTER TABLE profiles ADD COLUMN IF NOT EXISTS user_type VARCHAR(20) NOT NULL DEFAULT 'student';
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS current_position TEXT NOT NULL DEFAULT '';
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS years_experience NUMERIC(5,2) NOT NULL DEFAULT 0;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS career_goal TEXT NOT NULL DEFAULT '';
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'profiles_user_type_check') THEN
    ALTER TABLE profiles ADD CONSTRAINT profiles_user_type_check CHECK (user_type IN ('student', 'professional'));
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'profiles_years_experience_check') THEN
    ALTER TABLE profiles ADD CONSTRAINT profiles_years_experience_check CHECK (years_experience >= 0);
  END IF;
END $$;
