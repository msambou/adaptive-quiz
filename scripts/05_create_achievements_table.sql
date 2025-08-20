-- Create achievements table to define available badges and achievements
CREATE TABLE IF NOT EXISTS achievements (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  description TEXT NOT NULL,
  icon VARCHAR(50) NOT NULL DEFAULT 'trophy',
  category VARCHAR(100),
  requirement_type VARCHAR(50) NOT NULL, -- 'streak', 'total_correct', 'difficulty_reached', 'sessions_completed'
  requirement_value INTEGER NOT NULL,
  points INTEGER DEFAULT 10,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index for efficient querying
CREATE INDEX IF NOT EXISTS idx_achievements_category ON achievements(category);
CREATE INDEX IF NOT EXISTS idx_achievements_type ON achievements(requirement_type);
