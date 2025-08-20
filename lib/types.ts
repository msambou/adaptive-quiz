export interface Question {
  id: string
  question_text: string
  option_a: string
  option_b: string
  option_c: string
  option_d: string
  correct_answer: "A" | "B" | "C" | "D"
  difficulty_level: number
  category: string
  explanation?: string
}

export interface QuizSession {
  id: string
  user_id: string
  category: string
  start_time: string
  end_time?: string
  total_questions: number
  correct_answers: number
  starting_difficulty: number
  ending_difficulty?: number
  session_score: number
  is_completed: boolean
}

export interface UserAnswer {
  id: string
  session_id: string
  question_id: string
  user_answer: "A" | "B" | "C" | "D"
  is_correct: boolean
  question_difficulty: number
  time_taken_seconds?: number
}

export interface UserProgress {
  id: string
  user_id: string
  category: string
  current_difficulty: number
  total_questions_answered: number
  total_correct_answers: number
  current_streak: number
  best_streak: number
  total_sessions: number
  average_score: number
  last_session_at?: string
}

export interface Achievement {
  id: string
  name: string
  description: string
  icon: string
  category?: string
  requirement_type: string
  requirement_value: number
  points: number
  is_active: boolean
}

export interface AdaptiveQuizState {
  currentDifficulty: number
  streak: number
  questionsAnswered: number
  correctAnswers: number
  recentPerformance: boolean[] // Track last 5 answers
}
