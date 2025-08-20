import { createServerClient } from "@supabase/ssr"
import { cookies } from "next/headers"
import type { Question, QuizSession, UserProgress, AdaptiveQuizState } from "./types"
import { AdaptiveQuizEngine } from "./adaptive-algorithm"
import { AchievementService } from "./achievement-service"

export class QuizService {
  private supabase
  private achievementService

  constructor() {
    const cookieStore = cookies()
    this.supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() {
            return cookieStore.getAll()
          },
          setAll(cookiesToSet) {
            try {
              cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options))
            } catch {
              // The `setAll` method was called from a Server Component.
            }
          },
        },
      },
    )
    this.achievementService = new AchievementService()
  }

  /**
   * Start a new quiz session
   */
  async startQuizSession(userId: string, category: string): Promise<QuizSession | null> {
    try {
      // Get user's current progress for this category
      const progress = await this.getUserProgress(userId, category)
      const startingDifficulty = progress?.current_difficulty || AdaptiveQuizEngine.getStartingDifficulty()

      // Create new quiz session
      const { data, error } = await this.supabase
        .from("quiz_sessions")
        .insert({
          user_id: userId,
          category,
          starting_difficulty: startingDifficulty,
        })
        .select()
        .single()

      if (error) throw error
      return data
    } catch (error) {
      console.error("Error starting quiz session:", error)
      return null
    }
  }

  /**
   * Get next question based on current difficulty
   */
  async getNextQuestion(category: string, difficulty: number, excludeIds: string[] = []): Promise<Question | null> {
    try {
      let query = this.supabase
        .from("questions")
        .select("*")
        .eq("category", category)
        .eq("difficulty_level", difficulty)

      if (excludeIds.length > 0) {
        query = query.not("id", "in", `(${excludeIds.join(",")})`)
      }

      const { data, error } = await query.order("created_at", { ascending: false }).limit(1)

      if (error) throw error

      // If no questions at exact difficulty, try nearby levels
      if (!data || data.length === 0) {
        return await this.getQuestionNearDifficulty(category, difficulty, excludeIds)
      }

      return data[0]
    } catch (error) {
      console.error("Error getting next question:", error)
      return null
    }
  }

  /**
   * Get question near target difficulty if exact match not found
   */
  private async getQuestionNearDifficulty(
    category: string,
    targetDifficulty: number,
    excludeIds: string[],
  ): Promise<Question | null> {
    const searchRange = [targetDifficulty - 1, targetDifficulty + 1, targetDifficulty - 2, targetDifficulty + 2]

    for (const difficulty of searchRange) {
      if (difficulty < 1 || difficulty > 10) continue

      let query = this.supabase
        .from("questions")
        .select("*")
        .eq("category", category)
        .eq("difficulty_level", difficulty)

      if (excludeIds.length > 0) {
        query = query.not("id", "in", `(${excludeIds.join(",")})`)
      }

      const { data, error } = await query.limit(1)

      if (!error && data && data.length > 0) {
        return data[0]
      }
    }

    return null
  }

  /**
   * Submit answer and update adaptive state
   */
  async submitAnswer(
    sessionId: string,
    questionId: string,
    userAnswer: "A" | "B" | "C" | "D",
    timeTaken?: number,
  ): Promise<{ isCorrect: boolean; nextDifficulty: number; explanation?: string } | null> {
    try {
      // Get question details
      const { data: question, error: questionError } = await this.supabase
        .from("questions")
        .select("*")
        .eq("id", questionId)
        .single()

      if (questionError || !question) throw questionError

      const isCorrect = question.correct_answer === userAnswer

      // Record the answer
      const { error: answerError } = await this.supabase.from("user_answers").insert({
        session_id: sessionId,
        question_id: questionId,
        user_answer: userAnswer,
        is_correct: isCorrect,
        question_difficulty: question.difficulty_level,
        time_taken_seconds: timeTaken,
      })

      if (answerError) throw answerError

      // Get current session state
      const sessionState = await this.getSessionState(sessionId)
      if (!sessionState) throw new Error("Session not found")

      // Calculate next difficulty using adaptive algorithm
      const nextDifficulty = AdaptiveQuizEngine.calculateNextDifficulty(sessionState, isCorrect)

      // Update session statistics
      await this.updateSessionStats(sessionId, isCorrect)

      return {
        isCorrect,
        nextDifficulty,
        explanation: question.explanation,
      }
    } catch (error) {
      console.error("Error submitting answer:", error)
      return null
    }
  }

  /**
   * Get current session adaptive state
   */
  private async getSessionState(sessionId: string): Promise<AdaptiveQuizState | null> {
    try {
      // Get session info
      const { data: session, error: sessionError } = await this.supabase
        .from("quiz_sessions")
        .select("*")
        .eq("id", sessionId)
        .single()

      if (sessionError || !session) throw sessionError

      // Get recent answers for this session
      const { data: answers, error: answersError } = await this.supabase
        .from("user_answers")
        .select("is_correct")
        .eq("session_id", sessionId)
        .order("answered_at", { ascending: false })
        .limit(5)

      if (answersError) throw answersError

      // Calculate current streak
      let streak = 0
      const recentAnswers = answers || []

      for (let i = recentAnswers.length - 1; i >= 0; i--) {
        if (recentAnswers[i].is_correct) {
          streak++
        } else {
          break
        }
      }

      return {
        currentDifficulty: session.starting_difficulty,
        streak,
        questionsAnswered: session.total_questions,
        correctAnswers: session.correct_answers,
        recentPerformance: recentAnswers.map((a) => a.is_correct).reverse(),
      }
    } catch (error) {
      console.error("Error getting session state:", error)
      return null
    }
  }

  /**
   * Update session statistics
   */
  private async updateSessionStats(sessionId: string, isCorrect: boolean): Promise<void> {
    const { data: currentSession, error: fetchError } = await this.supabase
      .from("quiz_sessions")
      .select("total_questions, correct_answers")
      .eq("id", sessionId)
      .single()

    if (fetchError) throw fetchError

    const { error } = await this.supabase
      .from("quiz_sessions")
      .update({
        total_questions: currentSession.total_questions + 1,
        correct_answers: isCorrect ? currentSession.correct_answers + 1 : currentSession.correct_answers,
      })
      .eq("id", sessionId)

    if (error) throw error
  }

  /**
   * Complete quiz session and update user progress
   */
  async completeSession(sessionId: string): Promise<boolean> {
    try {
      // Get session details
      const { data: session, error: sessionError } = await this.supabase
        .from("quiz_sessions")
        .select("*")
        .eq("id", sessionId)
        .single()

      if (sessionError || !session) throw sessionError

      // Calculate session score
      const { data: answers, error: answersError } = await this.supabase
        .from("user_answers")
        .select("question_difficulty, is_correct")
        .eq("session_id", sessionId)

      if (answersError) throw answersError

      const averageDifficulty = answers?.reduce((sum, a) => sum + a.question_difficulty, 0) / (answers?.length || 1)
      const maxStreak = await this.calculateMaxStreak(sessionId)
      const sessionScore = AdaptiveQuizEngine.calculateSessionScore(
        session.correct_answers,
        session.total_questions,
        averageDifficulty,
        maxStreak,
      )

      // Update session as completed
      const { error: updateError } = await this.supabase
        .from("quiz_sessions")
        .update({
          end_time: new Date().toISOString(),
          is_completed: true,
          session_score: Math.round(sessionScore),
          ending_difficulty: Math.round(averageDifficulty),
        })
        .eq("id", sessionId)

      if (updateError) throw updateError

      // Update user progress
      await this.updateUserProgress(session.user_id, session.category, session)

      await this.achievementService.checkAndAwardAchievements(session.user_id, {
        ...session,
        session_score: Math.round(sessionScore),
      })

      return true
    } catch (error) {
      console.error("Error completing session:", error)
      return false
    }
  }

  /**
   * Calculate maximum streak in a session
   */
  private async calculateMaxStreak(sessionId: string): Promise<number> {
    const { data: answers } = await this.supabase
      .from("user_answers")
      .select("is_correct")
      .eq("session_id", sessionId)
      .order("answered_at", { ascending: true })

    if (!answers) return 0

    let maxStreak = 0
    let currentStreak = 0

    for (const answer of answers) {
      if (answer.is_correct) {
        currentStreak++
        maxStreak = Math.max(maxStreak, currentStreak)
      } else {
        currentStreak = 0
      }
    }

    return maxStreak
  }

  /**
   * Get user progress for a category
   */
  async getUserProgress(userId: string, category: string): Promise<UserProgress | null> {
    try {
      const { data, error } = await this.supabase
        .from("user_progress")
        .select("*")
        .eq("user_id", userId)
        .eq("category", category)
        .single()

      if (error && error.code !== "PGRST116") throw error // PGRST116 is "not found"
      return data
    } catch (error) {
      console.error("Error getting user progress:", error)
      return null
    }
  }

  /**
   * Update user progress after session completion
   */
  private async updateUserProgress(userId: string, category: string, session: QuizSession): Promise<void> {
    const existingProgress = await this.getUserProgress(userId, category)

    if (existingProgress) {
      // Update existing progress
      const newTotalQuestions = existingProgress.total_questions_answered + session.total_questions
      const newTotalCorrect = existingProgress.total_correct_answers + session.correct_answers
      const newAverageScore =
        (existingProgress.average_score * existingProgress.total_sessions + session.session_score) /
        (existingProgress.total_sessions + 1)

      await this.supabase
        .from("user_progress")
        .update({
          total_questions_answered: newTotalQuestions,
          total_correct_answers: newTotalCorrect,
          total_sessions: existingProgress.total_sessions + 1,
          average_score: Math.round(newAverageScore),
          last_session_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq("user_id", userId)
        .eq("category", category)
    } else {
      // Create new progress record
      await this.supabase.from("user_progress").insert({
        user_id: userId,
        category,
        current_difficulty: session.starting_difficulty,
        total_questions_answered: session.total_questions,
        total_correct_answers: session.correct_answers,
        total_sessions: 1,
        average_score: Math.round(session.session_score),
        last_session_at: new Date().toISOString(),
      })
    }
  }
}
