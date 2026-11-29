ALTER TABLE profiles
  ADD COLUMN IF NOT EXISTS user_type VARCHAR(20) NOT NULL DEFAULT 'student'
    CHECK (user_type IN ('student', 'professional')),
  ADD COLUMN IF NOT EXISTS current_position TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS years_experience NUMERIC NOT NULL DEFAULT 0
    CHECK (years_experience >= 0),
  ADD COLUMN IF NOT EXISTS career_goal TEXT NOT NULL DEFAULT '';
