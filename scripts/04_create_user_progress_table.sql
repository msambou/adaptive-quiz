-- Create user progress table to track aggregate statistics and current difficulty
CREATE TABLE IF NOT EXISTS user_progress (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  category VARCHAR(100) NOT NULL,
  current_difficulty INTEGER NOT NULL DEFAULT 5 CHECK (current_difficulty BETWEEN 1 AND 10),
  total_questions_answered INTEGER DEFAULT 0,
  total_correct_answers INTEGER DEFAULT 0,
  current_streak INTEGER DEFAULT 0,
  best_streak INTEGER DEFAULT 0,
  total_sessions INTEGER DEFAULT 0,
  average_score DECIMAL(5,2) DEFAULT 0.00,
  last_session_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, category)
);

-- Create indexes for leaderboard and analytics
CREATE INDEX IF NOT EXISTS idx_user_progress_user_id ON user_progress(user_id);
CREATE INDEX IF NOT EXISTS idx_user_progress_category ON user_progress(category);
CREATE INDEX IF NOT EXISTS idx_user_progress_difficulty ON user_progress(current_difficulty);
CREATE INDEX IF NOT EXISTS idx_user_progress_streak ON user_progress(best_streak);
