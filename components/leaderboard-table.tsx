"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Trophy, Medal, Award, Crown } from "lucide-react"
import type { LeaderboardEntry } from "@/lib/leaderboard-service"

interface LeaderboardTableProps {
  entries: LeaderboardEntry[]
  title: string
  description?: string
  currentUserId?: string
}

export default function LeaderboardTable({ entries, title, description, currentUserId }: LeaderboardTableProps) {
  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Crown className="h-5 w-5 text-yellow-500" />
      case 2:
        return <Trophy className="h-5 w-5 text-slate-400" />
      case 3:
        return <Medal className="h-5 w-5 text-amber-600" />
      default:
        return <Award className="h-5 w-5 text-slate-300" />
    }
  }

  const getRankBadgeColor = (rank: number) => {
    switch (rank) {
      case 1:
        return "bg-gradient-to-r from-yellow-400 to-yellow-600 text-white"
      case 2:
        return "bg-gradient-to-r from-slate-300 to-slate-500 text-white"
      case 3:
        return "bg-gradient-to-r from-amber-400 to-amber-600 text-white"
      default:
        return "bg-slate-100 text-slate-700"
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-heading flex items-center gap-2">
          <Trophy className="h-5 w-5 text-[#2563eb]" />
          {title}
        </CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {entries.map((entry) => (
            <div
              key={entry.user_id}
              className={`flex items-center gap-4 p-3 rounded-lg transition-colors ${
                entry.user_id === currentUserId ? "bg-blue-50 border border-blue-200" : "bg-slate-50 hover:bg-slate-100"
              }`}
            >
              {/* Rank */}
              <div className="flex items-center gap-2 min-w-[60px]">
                <Badge className={`${getRankBadgeColor(entry.rank)} font-bold`}>#{entry.rank}</Badge>
                {entry.rank <= 3 && getRankIcon(entry.rank)}
              </div>

              {/* User Info */}
              <div className="flex items-center gap-3 flex-1">
                <Avatar className="h-10 w-10">
                  <AvatarFallback className="bg-[#2563eb] text-white font-bold">
                    {entry.username.charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-medium text-slate-900">
                    {entry.username}
                    {entry.user_id === currentUserId && (
                      <Badge variant="outline" className="ml-2 text-xs">
                        You
                      </Badge>
                    )}
                  </p>
                  <p className="text-sm text-slate-500">{entry.total_sessions} sessions completed</p>
                </div>
              </div>

              {/* Stats */}
              <div className="flex items-center gap-6 text-sm">
                <div className="text-center">
                  <p className="font-bold text-[#2563eb]">{entry.total_score}</p>
                  <p className="text-slate-500">Score</p>
                </div>
                <div className="text-center">
                  <p className="font-bold text-[#10b981]">{entry.average_accuracy}%</p>
                  <p className="text-slate-500">Accuracy</p>
                </div>
                <div className="text-center">
                  <p className="font-bold text-[#f59e0b]">{entry.best_streak}</p>
                  <p className="text-slate-500">Best Streak</p>
                </div>
                {entry.achievement_count > 0 && (
                  <div className="text-center">
                    <p className="font-bold text-[#8b5cf6]">{entry.achievement_count}</p>
                    <p className="text-slate-500">Badges</p>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {entries.length === 0 && (
          <div className="text-center py-8 text-slate-500">
            <Trophy className="h-12 w-12 mx-auto mb-3 text-slate-300" />
            <p>No leaderboard data available yet.</p>
            <p className="text-sm">Complete some quizzes to see rankings!</p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
