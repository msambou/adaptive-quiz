import { createServerClient } from "@supabase/ssr"
import { cookies } from "next/headers"

export interface AnalyticsData {
  overallStats: {
    totalSessions: number
    totalQuestions: number
    totalCorrect: number
    averageScore: number
    averageAccuracy: number
  }
  categoryProgress: Array<{
    category: string
    current_difficulty: number
    total_sessions: number
    accuracy: number
    best_streak: number
    average_score: number
  }>
  performanceOverTime: Array<{
    date: string
    score: number
    accuracy: number
    difficulty: number
    category: string
  }>
  difficultyProgression: Array<{
    category: string
    sessions: Array<{
      session_number: number
      starting_difficulty: number
      ending_difficulty: number
      date: string
    }>
  }>
  streakAnalysis: {
    currentStreak: number
    bestStreak: number
    streakHistory: Array<{
      date: string
      streak: number
      category: string
    }>
  }
  learningInsights: {
    strongestCategory: string
    weakestCategory: string
    improvementRate: number
    consistencyScore: number
    recommendedFocus: string[]
  }
}

export class AnalyticsService {
  private supabase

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
  }

  async getUserAnalytics(userId: string): Promise<AnalyticsData | null> {
    try {
      // Get overall user progress
      const { data: progressData, error: progressError } = await this.supabase
        .from("user_progress")
        .select("*")
        .eq("user_id", userId)

      if (progressError) throw progressError

      // Get recent quiz sessions with performance data
      const { data: sessionsData, error: sessionsError } = await this.supabase
        .from("quiz_sessions")
        .select("*")
        .eq("user_id", userId)
        .eq("is_completed", true)
        .order("created_at", { ascending: false })
        .limit(50)

      if (sessionsError) throw sessionsError

      // Calculate overall stats
      const overallStats = this.calculateOverallStats(progressData || [], sessionsData || [])

      // Format category progress
      const categoryProgress = this.formatCategoryProgress(progressData || [])

      // Get performance over time
      const performanceOverTime = this.calculatePerformanceOverTime(sessionsData || [])

      // Calculate difficulty progression
      const difficultyProgression = this.calculateDifficultyProgression(sessionsData || [])

      // Analyze streaks
      const streakAnalysis = await this.analyzeStreaks(userId, progressData || [])

      // Generate learning insights
      const learningInsights = this.generateLearningInsights(progressData || [], sessionsData || [])

      return {
        overallStats,
        categoryProgress,
        performanceOverTime,
        difficultyProgression,
        streakAnalysis,
        learningInsights,
      }
    } catch (error) {
      console.error("Error getting user analytics:", error)
      return null
    }
  }

  private calculateOverallStats(progressData: any[], sessionsData: any[]) {
    const totalSessions = sessionsData.length
    const totalQuestions = progressData.reduce((sum, p) => sum + p.total_questions_answered, 0)
    const totalCorrect = progressData.reduce((sum, p) => sum + p.total_correct_answers, 0)
    const averageScore =
      sessionsData.length > 0 ? sessionsData.reduce((sum, s) => sum + s.session_score, 0) / sessionsData.length : 0
    const averageAccuracy = totalQuestions > 0 ? (totalCorrect / totalQuestions) * 100 : 0

    return {
      totalSessions,
      totalQuestions,
      totalCorrect,
      averageScore: Math.round(averageScore),
      averageAccuracy: Math.round(averageAccuracy * 100) / 100,
    }
  }

  private formatCategoryProgress(progressData: any[]) {
    return progressData.map((progress) => ({
      category: progress.category,
      current_difficulty: progress.current_difficulty,
      total_sessions: progress.total_sessions,
      accuracy: Math.round((progress.total_correct_answers / progress.total_questions_answered) * 100),
      best_streak: progress.best_streak,
      average_score: Math.round(progress.average_score),
    }))
  }

  private calculatePerformanceOverTime(sessionsData: any[]) {
    return sessionsData
      .slice(0, 20) // Last 20 sessions
      .reverse()
      .map((session) => ({
        date: new Date(session.created_at).toLocaleDateString(),
        score: session.session_score,
        accuracy: Math.round((session.correct_answers / session.total_questions) * 100),
        difficulty: session.starting_difficulty,
        category: session.category,
      }))
  }

  private calculateDifficultyProgression(sessionsData: any[]) {
    const categoryGroups = sessionsData.reduce(
      (groups, session) => {
        if (!groups[session.category]) {
          groups[session.category] = []
        }
        groups[session.category].push(session)
        return groups
      },
      {} as Record<string, any[]>,
    )

    return Object.entries(categoryGroups).map(([category, sessions]) => ({
      category,
      sessions: sessions
        .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())
        .slice(0, 10) // Last 10 sessions per category
        .map((session, index) => ({
          session_number: index + 1,
          starting_difficulty: session.starting_difficulty,
          ending_difficulty: session.ending_difficulty || session.starting_difficulty,
          date: new Date(session.created_at).toLocaleDateString(),
        })),
    }))
  }

  private async analyzeStreaks(userId: string, progressData: any[]) {
    const currentStreak = Math.max(...progressData.map((p) => p.current_streak), 0)
    const bestStreak = Math.max(...progressData.map((p) => p.best_streak), 0)

    // Get recent streak history (simplified)
    const streakHistory = progressData.map((progress) => ({
      date: new Date(progress.updated_at || progress.created_at).toLocaleDateString(),
      streak: progress.current_streak,
      category: progress.category,
    }))

    return {
      currentStreak,
      bestStreak,
      streakHistory,
    }
  }

  private generateLearningInsights(progressData: any[], sessionsData: any[]) {
    if (progressData.length === 0) {
      return {
        strongestCategory: "None yet",
        weakestCategory: "None yet",
        improvementRate: 0,
        consistencyScore: 0,
        recommendedFocus: ["Start taking quizzes to get personalized insights!"],
      }
    }

    // Find strongest and weakest categories
    const categoryScores = progressData.map((p) => ({
      category: p.category,
      score: (p.total_correct_answers / p.total_questions_answered) * 100,
    }))

    const strongestCategory = categoryScores.reduce((max, current) =>
      current.score > max.score ? current : max,
    ).category

    const weakestCategory = categoryScores.reduce((min, current) =>
      current.score < min.score ? current : min,
    ).category

    // Calculate improvement rate (simplified)
    const recentSessions = sessionsData.slice(0, 5)
    const olderSessions = sessionsData.slice(5, 10)

    const recentAvg =
      recentSessions.length > 0
        ? recentSessions.reduce((sum, s) => sum + s.session_score, 0) / recentSessions.length
        : 0
    const olderAvg =
      olderSessions.length > 0
        ? olderSessions.reduce((sum, s) => sum + s.session_score, 0) / olderSessions.length
        : recentAvg

    const improvementRate = olderAvg > 0 ? ((recentAvg - olderAvg) / olderAvg) * 100 : 0

    // Calculate consistency score
    const scores = sessionsData.slice(0, 10).map((s) => s.session_score)
    const avgScore = scores.reduce((sum, score) => sum + score, 0) / scores.length
    const variance = scores.reduce((sum, score) => sum + Math.pow(score - avgScore, 2), 0) / scores.length
    const consistencyScore = Math.max(0, 100 - Math.sqrt(variance))

    // Generate recommendations
    const recommendedFocus = []
    if (improvementRate < 5) {
      recommendedFocus.push(`Focus on ${weakestCategory} to improve overall performance`)
    }
    if (consistencyScore < 70) {
      recommendedFocus.push("Practice regularly to improve consistency")
    }
    if (progressData.some((p) => p.current_difficulty < 5)) {
      recommendedFocus.push("Challenge yourself with harder questions")
    }

    return {
      strongestCategory,
      weakestCategory,
      improvementRate: Math.round(improvementRate * 100) / 100,
      consistencyScore: Math.round(consistencyScore),
      recommendedFocus: recommendedFocus.length > 0 ? recommendedFocus : ["Keep up the great work!"],
    }
  }
}
