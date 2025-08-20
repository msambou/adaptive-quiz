import { createServerClient } from "@supabase/ssr"
import { cookies } from "next/headers"

export interface LeaderboardEntry {
  user_id: string
  email: string
  username: string
  total_score: number
  total_sessions: number
  best_streak: number
  average_accuracy: number
  achievement_count: number
  rank: number
}

export interface CategoryLeaderboard {
  category: string
  entries: LeaderboardEntry[]
}

export class LeaderboardService {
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
   * Get global leaderboard across all categories
   */
  async getGlobalLeaderboard(limit = 50): Promise<LeaderboardEntry[]> {
    try {
      // Get aggregated user stats
      const { data, error } = await this.supabase.rpc("get_global_leaderboard", {
        limit_count: limit,
      })

      if (error) {
        // Fallback to manual calculation if RPC doesn't exist
        return await this.calculateGlobalLeaderboard(limit)
      }

      return data || []
    } catch (error) {
      console.error("Error getting global leaderboard:", error)
      return await this.calculateGlobalLeaderboard(limit)
    }
  }

  /**
   * Fallback method to calculate global leaderboard manually
   */
  private async calculateGlobalLeaderboard(limit: number): Promise<LeaderboardEntry[]> {
    try {
      // Get all user progress data
      const { data: progressData, error: progressError } = await this.supabase.from("user_progress").select(`
          user_id,
          total_sessions,
          total_questions_answered,
          total_correct_answers,
          best_streak,
          average_score
        `)

      if (progressError) throw progressError

      // Get user emails
      const { data: userData, error: userError } = await this.supabase.auth.admin.listUsers()

      if (userError) throw userError

      // Get achievement counts
      const { data: achievementData, error: achievementError } = await this.supabase
        .from("user_achievements")
        .select("user_id")

      if (achievementError) throw achievementError

      // Aggregate data by user
      const userStats = new Map<string, any>()

      progressData?.forEach((progress) => {
        const userId = progress.user_id
        if (!userStats.has(userId)) {
          userStats.set(userId, {
            user_id: userId,
            total_score: 0,
            total_sessions: 0,
            total_questions: 0,
            total_correct: 0,
            best_streak: 0,
          })
        }

        const stats = userStats.get(userId)
        stats.total_score += progress.average_score * progress.total_sessions
        stats.total_sessions += progress.total_sessions
        stats.total_questions += progress.total_questions_answered
        stats.total_correct += progress.total_correct_answers
        stats.best_streak = Math.max(stats.best_streak, progress.best_streak)
      })

      // Count achievements per user
      const achievementCounts = new Map<string, number>()
      achievementData?.forEach((achievement) => {
        const count = achievementCounts.get(achievement.user_id) || 0
        achievementCounts.set(achievement.user_id, count + 1)
      })

      // Create leaderboard entries
      const entries: LeaderboardEntry[] = []

      userStats.forEach((stats, userId) => {
        const user = userData.users.find((u) => u.id === userId)
        if (!user) return

        const averageAccuracy = stats.total_questions > 0 ? (stats.total_correct / stats.total_questions) * 100 : 0
        const totalScore = Math.round(stats.total_score)

        entries.push({
          user_id: userId,
          email: user.email || "",
          username: user.email?.split("@")[0] || "Anonymous",
          total_score: totalScore,
          total_sessions: stats.total_sessions,
          best_streak: stats.best_streak,
          average_accuracy: Math.round(averageAccuracy * 100) / 100,
          achievement_count: achievementCounts.get(userId) || 0,
          rank: 0, // Will be set after sorting
        })
      })

      // Sort by total score and assign ranks
      entries.sort((a, b) => b.total_score - a.total_score)
      entries.forEach((entry, index) => {
        entry.rank = index + 1
      })

      return entries.slice(0, limit)
    } catch (error) {
      console.error("Error calculating global leaderboard:", error)
      return []
    }
  }

  /**
   * Get category-specific leaderboards
   */
  async getCategoryLeaderboards(categories: string[], limit = 20): Promise<CategoryLeaderboard[]> {
    try {
      const categoryLeaderboards: CategoryLeaderboard[] = []

      for (const category of categories) {
        const { data: progressData, error } = await this.supabase
          .from("user_progress")
          .select(`
            user_id,
            category,
            total_sessions,
            total_questions_answered,
            total_correct_answers,
            best_streak,
            average_score,
            current_difficulty
          `)
          .eq("category", category)
          .order("average_score", { ascending: false })
          .limit(limit)

        if (error) {
          console.error(`Error getting ${category} leaderboard:`, error)
          continue
        }

        // Get user details
        const userIds = progressData?.map((p) => p.user_id) || []
        const { data: userData } = await this.supabase.auth.admin.listUsers()

        const entries: LeaderboardEntry[] = []

        progressData?.forEach((progress, index) => {
          const user = userData?.users.find((u) => u.id === progress.user_id)
          if (!user) return

          const averageAccuracy =
            progress.total_questions_answered > 0
              ? (progress.total_correct_answers / progress.total_questions_answered) * 100
              : 0

          entries.push({
            user_id: progress.user_id,
            email: user.email || "",
            username: user.email?.split("@")[0] || "Anonymous",
            total_score: Math.round(progress.average_score),
            total_sessions: progress.total_sessions,
            best_streak: progress.best_streak,
            average_accuracy: Math.round(averageAccuracy * 100) / 100,
            achievement_count: 0, // Could be enhanced to include category-specific achievements
            rank: index + 1,
          })
        })

        categoryLeaderboards.push({
          category,
          entries,
        })
      }

      return categoryLeaderboards
    } catch (error) {
      console.error("Error getting category leaderboards:", error)
      return []
    }
  }

  /**
   * Get user's rank in global leaderboard
   */
  async getUserRank(userId: string): Promise<{ globalRank: number; totalUsers: number } | null> {
    try {
      const leaderboard = await this.getGlobalLeaderboard(1000) // Get more entries to find user rank
      const userEntry = leaderboard.find((entry) => entry.user_id === userId)

      return {
        globalRank: userEntry?.rank || 0,
        totalUsers: leaderboard.length,
      }
    } catch (error) {
      console.error("Error getting user rank:", error)
      return null
    }
  }
}
