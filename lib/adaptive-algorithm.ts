import type { AdaptiveQuizState } from "./types"

export class AdaptiveQuizEngine {
  private static readonly MIN_DIFFICULTY = 1
  private static readonly MAX_DIFFICULTY = 10
  private static readonly PERFORMANCE_WINDOW = 5 // Track last 5 answers
  private static readonly STREAK_THRESHOLD = 3 // Consecutive correct to increase difficulty
  private static readonly FAILURE_THRESHOLD = 2 // Consecutive wrong to decrease difficulty

  /**
   * Calculate the next question difficulty based on user performance
   */
  static calculateNextDifficulty(state: AdaptiveQuizState, isCorrect: boolean): number {
    // Update recent performance window
    const updatedPerformance = [...state.recentPerformance, isCorrect]
    if (updatedPerformance.length > this.PERFORMANCE_WINDOW) {
      updatedPerformance.shift() // Remove oldest result
    }

    // Calculate performance metrics
    const recentCorrect = updatedPerformance.filter(Boolean).length
    const recentTotal = updatedPerformance.length
    const recentAccuracy = recentTotal > 0 ? recentCorrect / recentTotal : 0

    // Update streak
    const newStreak = isCorrect ? state.streak + 1 : 0

    // Determine difficulty adjustment
    let difficultyChange = 0

    // Increase difficulty if performing well
    if (newStreak >= this.STREAK_THRESHOLD && recentAccuracy >= 0.8) {
      difficultyChange = this.calculateDifficultyIncrease(newStreak, recentAccuracy)
    }
    // Decrease difficulty if struggling
    else if (!isCorrect && state.streak === 0 && recentAccuracy < 0.4) {
      difficultyChange = this.calculateDifficultyDecrease(recentAccuracy, updatedPerformance)
    }
    // Gradual adjustment based on recent performance
    else if (recentTotal >= this.PERFORMANCE_WINDOW) {
      if (recentAccuracy >= 0.7) {
        difficultyChange = 1
      } else if (recentAccuracy <= 0.3) {
        difficultyChange = -1
      }
    }

    // Apply difficulty change with bounds checking
    const newDifficulty = Math.max(
      this.MIN_DIFFICULTY,
      Math.min(this.MAX_DIFFICULTY, state.currentDifficulty + difficultyChange),
    )

    return newDifficulty
  }

  /**
   * Calculate difficulty increase based on streak and accuracy
   */
  private static calculateDifficultyIncrease(streak: number, accuracy: number): number {
    if (streak >= 7 && accuracy >= 0.9) return 3
    if (streak >= 5 && accuracy >= 0.8) return 2
    return 1
  }

  /**
   * Calculate difficulty decrease based on recent performance
   */
  private static calculateDifficultyDecrease(accuracy: number, recentPerformance: boolean[]): number {
    const consecutiveWrong = this.getConsecutiveWrongCount(recentPerformance)

    if (consecutiveWrong >= 3 && accuracy <= 0.2) return -3
    if (consecutiveWrong >= 2 && accuracy <= 0.3) return -2
    return -1
  }

  /**
   * Count consecutive wrong answers from the end of the performance array
   */
  private static getConsecutiveWrongCount(performance: boolean[]): number {
    let count = 0
    for (let i = performance.length - 1; i >= 0; i--) {
      if (!performance[i]) {
        count++
      } else {
        break
      }
    }
    return count
  }

  /**
   * Get recommended starting difficulty for a new user
   */
  static getStartingDifficulty(): number {
    return 5 // Start at medium difficulty
  }

  /**
   * Calculate session score based on performance and difficulty progression
   */
  static calculateSessionScore(
    correctAnswers: number,
    totalQuestions: number,
    averageDifficulty: number,
    maxStreak: number,
  ): number {
    const baseScore = (correctAnswers / totalQuestions) * 100
    const difficultyBonus = averageDifficulty * 5
    const streakBonus = Math.min(maxStreak * 2, 50)

    return Math.round(baseScore + difficultyBonus + streakBonus)
  }

  /**
   * Determine if user should unlock next difficulty level
   */
  static shouldUnlockNextLevel(
    currentDifficulty: number,
    recentSessions: { correct_answers: number; total_questions: number }[],
  ): boolean {
    if (recentSessions.length < 3) return false

    const recentAccuracy =
      recentSessions.reduce((sum, session) => {
        return sum + session.correct_answers / session.total_questions
      }, 0) / recentSessions.length

    return recentAccuracy >= 0.75 && currentDifficulty < this.MAX_DIFFICULTY
  }
}
