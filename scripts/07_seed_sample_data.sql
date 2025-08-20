-- Insert sample achievements
INSERT INTO achievements (name, description, icon, category, requirement_type, requirement_value, points) VALUES
('First Steps', 'Complete your first quiz session', 'star', 'General', 'sessions_completed', 1, 10),
('Quick Learner', 'Answer 5 questions correctly in a row', 'zap', 'General', 'streak', 5, 25),
('Persistent', 'Complete 10 quiz sessions', 'target', 'General', 'sessions_completed', 10, 50),
('Accuracy Master', 'Answer 100 questions correctly', 'bullseye', 'General', 'total_correct', 100, 75),
('Difficulty Climber', 'Reach difficulty level 8', 'mountain', 'General', 'difficulty_reached', 8, 100),
('Streak Champion', 'Get a 15-question correct streak', 'flame', 'General', 'streak', 15, 150),
('Quiz Master', 'Complete 50 quiz sessions', 'crown', 'General', 'sessions_completed', 50, 200),
('Perfectionist', 'Answer 500 questions correctly', 'gem', 'General', 'total_correct', 500, 300)
ON CONFLICT (name) DO NOTHING;

-- Insert sample questions across different difficulty levels
INSERT INTO questions (question_text, option_a, option_b, option_c, option_d, correct_answer, difficulty_level, category, explanation) VALUES
-- Easy questions (difficulty 1-3)
('What is 2 + 2?', '3', '4', '5', '6', 'B', 1, 'Mathematics', 'Basic addition: 2 + 2 = 4'),
('What color do you get when you mix red and blue?', 'Green', 'Purple', 'Orange', 'Yellow', 'B', 1, 'Science', 'Red and blue combine to make purple'),
('How many days are in a week?', '6', '7', '8', '9', 'B', 1, 'General Knowledge', 'A week has 7 days'),
('What is the capital of France?', 'London', 'Berlin', 'Paris', 'Madrid', 'C', 2, 'Geography', 'Paris is the capital and largest city of France'),
('Which planet is closest to the Sun?', 'Venus', 'Mercury', 'Earth', 'Mars', 'B', 2, 'Science', 'Mercury is the innermost planet in our solar system'),

-- Medium questions (difficulty 4-6)
('What is 15 × 8?', '120', '125', '115', '130', 'A', 4, 'Mathematics', '15 × 8 = 120'),
('Who wrote "Romeo and Juliet"?', 'Charles Dickens', 'William Shakespeare', 'Jane Austen', 'Mark Twain', 'B', 4, 'Literature', 'William Shakespeare wrote this famous tragedy'),
('What is the chemical symbol for gold?', 'Go', 'Gd', 'Au', 'Ag', 'C', 5, 'Science', 'Au comes from the Latin word "aurum" meaning gold'),
('In which year did World War II end?', '1944', '1945', '1946', '1947', 'B', 5, 'History', 'World War II ended in 1945'),

-- Hard questions (difficulty 7-10)
('What is the square root of 169?', '12', '13', '14', '15', 'B', 7, 'Mathematics', '13² = 169, so √169 = 13'),
('Which element has the atomic number 79?', 'Silver', 'Platinum', 'Gold', 'Mercury', 'C', 8, 'Science', 'Gold has atomic number 79 on the periodic table'),
('Who composed "The Four Seasons"?', 'Bach', 'Mozart', 'Vivaldi', 'Beethoven', 'C', 8, 'Music', 'Antonio Vivaldi composed "The Four Seasons" concertos'),
('What is the derivative of x³?', '3x²', '3x', 'x²', '3x³', 'A', 9, 'Mathematics', 'Using the power rule: d/dx(x³) = 3x²')
ON CONFLICT DO NOTHING;
