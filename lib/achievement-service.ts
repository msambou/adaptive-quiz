import { createServerClient } from "@supabase/ssr"
import { cookies } from "next/headers"
import type { Achievement } from "./types"

export interface UserAchievement {
  id: string
  user_id: string
  achievement_id: string
  earned_at: string
  achievement: Achievement
}

export class AchievementService {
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

  /**
   * Check and award achievements for a user after completing a session
   */
  async checkAndAwardAchievements(userId: string, sessionData: any): Promise<Achievement[]> {
    try {
      const newAchievements: Achievement[] = []

      // Get user's current progress
      const { data: progressData } = await this.supabase.from("user_progress").select("*").eq("user_id", userId)

      // Get user's existing achievements
      const { data: existingAchievements } = await this.supabase
        .from("user_achievements")
        .select("achievement_id")
        .eq("user_id", userId)

      const existingAchievementIds = existingAchievements?.map((a) => a.achievement_id) || []

      // Get all available achievements
      const { data: allAchievements } = await this.supabase.from("achievements").select("*").eq("is_active", true)

      if (!allAchievements || !progressData) return newAchievements

      // Check each achievement
      for (const achievement of allAchievements) {
        if (existingAchievementIds.includes(achievement.id)) continue

        const earned = await this.checkAchievementRequirement(achievement, userId, progressData, sessionData)

        if (earned) {
          // Award the achievement
          const { error } = await this.supabase.from("user_achievements").insert({
            user_id: userId,
            achievement_id: achievement.id,
          })

          if (!error) {
            newAchievements.push(achievement)
          }
        }
      }

      return newAchievements
    } catch (error) {
      console.error("Error checking achievements:", error)
      return []
    }
  }

  /**
   * Check if a specific achievement requirement is met
   */
  private async checkAchievementRequirement(
    achievement: Achievement,
    userId: string,
    progressData: any[],
    sessionData: any,
  ): Promise<boolean> {
    switch (achievement.requirement_type) {
      case "sessions_completed":
        const totalSessions = progressData.reduce((sum, p) => sum + p.total_sessions, 0)
        return totalSessions >= achievement.requirement_value

      case "total_correct":
        const totalCorrect = progressData.reduce((sum, p) => sum + p.total_correct_answers, 0)
        return totalCorrect >= achievement.requirement_value

      case "streak":
        const bestStreak = Math.max(...progressData.map((p) => p.best_streak), 0)
        return bestStreak >= achievement.requirement_value

      case "difficulty_reached":
        const maxDifficulty = Math.max(...progressData.map((p) => p.current_difficulty), 0)
        return maxDifficulty >= achievement.requirement_value

      case "perfect_session":
        return sessionData.correct_answers === sessionData.total_questions && sessionData.total_questions >= 5

      case "category_master":
        // Check if user has high accuracy in the specific category
        const categoryProgress = progressData.find((p) => p.category === achievement.category)
        if (!categoryProgress) return false
        const accuracy = categoryProgress.total_correct_answers / categoryProgress.total_questions_answered
        return accuracy >= 0.9 && categoryProgress.total_sessions >= 10

      default:
        return false
    }
  }

  /**
   * Get user's achievements with details
   */
  async getUserAchievements(userId: string): Promise<UserAchievement[]> {
    try {
      const { data, error } = await this.supabase
        .from("user_achievements")
        .select(`
          *,
          achievement:achievements(*)
        `)
        .eq("user_id", userId)
        .order("earned_at", { ascending: false })

      if (error) throw error
      return data || []
    } catch (error) {
      console.error("Error getting user achievements:", error)
      return []
    }
  }

  /**
   * Get available achievements for a user to work towards
   */
  async getAvailableAchievements(userId: string): Promise<Achievement[]> {
    try {
      // Get user's existing achievements
      const { data: userAchievements } = await this.supabase
        .from("user_achievements")
        .select("achievement_id")
        .eq("user_id", userId)

      const earnedIds = userAchievements?.map((a) => a.achievement_id) || []

      // Get all achievements not yet earned
      let query = this.supabase.from("achievements").select("*").eq("is_active", true)

      if (earnedIds.length > 0) {
        query = query.not("id", "in", `(${earnedIds.join(",")})`)
      }

      const { data, error } = await query.order("points", { ascending: true })

      if (error) throw error
      return data || []
    } catch (error) {
      console.error("Error getting available achievements:", error)
      return []
    }
  }
}
