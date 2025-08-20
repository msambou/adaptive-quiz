"use client"

import { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Trophy, Brain, Target } from "lucide-react"
import LeaderboardTable from "./leaderboard-table"
import AchievementBadge from "./achievement-badge"
import type { LeaderboardEntry, CategoryLeaderboard } from "@/lib/leaderboard-service"
import type { UserAchievement } from "@/lib/achievement-service"

interface LeaderboardClientProps {
  userId: string
  showAchievements?: boolean
}

export default function LeaderboardClient({ userId, showAchievements = false }: LeaderboardClientProps) {
  const [globalLeaderboard, setGlobalLeaderboard] = useState<LeaderboardEntry[]>([])
  const [categoryLeaderboards, setCategoryLeaderboards] = useState<CategoryLeaderboard[]>([])
  const [userRank, setUserRank] = useState<{ globalRank: number; totalUsers: number } | null>(null)
  const [userAchievements, setUserAchievements] = useState<UserAchievement[]>([])
  const [availableAchievements, setAvailableAchievements] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [activeTab, setActiveTab] = useState(showAchievements ? "achievements" : "global")

  useEffect(() => {
    if (showAchievements) {
      fetchAchievements()
    } else {
      fetchLeaderboards()
    }
  }, [showAchievements])

  const fetchLeaderboards = async () => {
    try {
      setIsLoading(true)

      // Fetch global leaderboard
      const globalResponse = await fetch("/api/leaderboard?type=global&limit=50")
      if (globalResponse.ok) {
        const globalData = await globalResponse.json()
        setGlobalLeaderboard(globalData.leaderboard)
        setUserRank(globalData.userRank)
      }

      // Fetch category leaderboards
      const categoryResponse = await fetch("/api/leaderboard?type=categories")
      if (categoryResponse.ok) {
        const categoryData = await categoryResponse.json()
        setCategoryLeaderboards(categoryData.categoryLeaderboards)
      }
    } catch (error) {
      console.error("Error fetching leaderboards:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const fetchAchievements = async () => {
    try {
      setIsLoading(true)

      const response = await fetch("/api/achievements")
      if (response.ok) {
        const data = await response.json()
        setUserAchievements(data.userAchievements)
        setAvailableAchievements(data.availableAchievements)
      }
    } catch (error) {
      console.error("Error fetching achievements:", error)
    } finally {
      setIsLoading(false)
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Card className="p-8">
          <CardContent className="text-center">
            <Brain className="h-12 w-12 text-[#2563eb] animate-pulse mx-auto mb-4" />
            <p className="text-lg text-slate-600">
              {showAchievements ? "Loading your achievements..." : "Loading leaderboards..."}
            </p>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (showAchievements) {
    return (
      <div className="space-y-8">
        {/* User's Achievements */}
        <div>
          <div className="flex items-center gap-3 mb-6">
            <Trophy className="h-6 w-6 text-[#f59e0b]" />
            <h2 className="text-2xl font-heading font-bold text-slate-900">Your Achievements</h2>
            <Badge variant="secondary">{userAchievements.length} earned</Badge>
          </div>

          {userAchievements.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {userAchievements.map((userAchievement) => (
                <AchievementBadge
                  key={userAchievement.id}
                  achievement={{
                    ...userAchievement.achievement,
                    earned_at: userAchievement.earned_at,
                  }}
                />
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="text-center py-8">
                <Trophy className="h-12 w-12 mx-auto mb-3 text-slate-300" />
                <p className="text-slate-600 mb-2">No achievements earned yet</p>
                <p className="text-sm text-slate-500">Complete quizzes to start earning badges!</p>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Available Achievements */}
        <div>
          <div className="flex items-center gap-3 mb-6">
            <Target className="h-6 w-6 text-[#2563eb]" />
            <h2 className="text-2xl font-heading font-bold text-slate-900">Available Achievements</h2>
            <Badge variant="outline">{availableAchievements.length} to unlock</Badge>
          </div>

          {availableAchievements.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {availableAchievements.slice(0, 12).map((achievement) => (
                <AchievementBadge key={achievement.id} achievement={achievement} />
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="text-center py-8">
                <Trophy className="h-12 w-12 mx-auto mb-3 text-[#10b981]" />
                <p className="text-slate-600 mb-2">Congratulations!</p>
                <p className="text-sm text-slate-500">You've earned all available achievements!</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* User Rank Card */}
      {userRank && (
        <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-heading font-bold text-slate-900 mb-1">Your Global Rank</h3>
                <p className="text-slate-600">See how you compare with other learners</p>
              </div>
              <div className="text-center">
                <div className="text-3xl font-heading font-bold text-[#2563eb] mb-1">#{userRank.globalRank}</div>
                <p className="text-sm text-slate-500">out of {userRank.totalUsers}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Leaderboard Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-2 max-w-md">
          <TabsTrigger value="global">Global</TabsTrigger>
          <TabsTrigger value="categories">By Category</TabsTrigger>
        </TabsList>

        <TabsContent value="global" className="space-y-6">
          <LeaderboardTable
            entries={globalLeaderboard}
            title="Global Leaderboard"
            description="Top performers across all categories"
            currentUserId={userId}
          />
        </TabsContent>

        <TabsContent value="categories" className="space-y-6">
          {categoryLeaderboards.map((categoryBoard) => (
            <LeaderboardTable
              key={categoryBoard.category}
              entries={categoryBoard.entries}
              title={`${categoryBoard.category} Leaderboard`}
              description={`Top performers in ${categoryBoard.category}`}
              currentUserId={userId}
            />
          ))}
        </TabsContent>
      </Tabs>
    </div>
  )
}
