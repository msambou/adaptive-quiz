"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts"
import { TrendingUp, TrendingDown, Target, Brain, Zap, BookOpen } from "lucide-react"
import type { AnalyticsData } from "@/lib/analytics-service"

interface AnalyticsChartsProps {
  analytics: AnalyticsData
}

export default function AnalyticsCharts({ analytics }: AnalyticsChartsProps) {
  const COLORS = ["#2563eb", "#0ea5e9", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6"]

  const getDifficultyColor = (difficulty: number) => {
    if (difficulty <= 3) return "bg-green-500"
    if (difficulty <= 6) return "bg-yellow-500"
    if (difficulty <= 8) return "bg-orange-500"
    return "bg-red-500"
  }

  const getDifficultyLabel = (difficulty: number) => {
    if (difficulty <= 3) return "Easy"
    if (difficulty <= 6) return "Medium"
    if (difficulty <= 8) return "Hard"
    return "Expert"
  }

  return (
    <div className="space-y-6">
      {/* Overall Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <BookOpen className="h-8 w-8 text-[#2563eb]" />
              <div>
                <p className="text-2xl font-heading font-bold">{analytics.overallStats.totalSessions}</p>
                <p className="text-sm text-slate-600">Total Sessions</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <Target className="h-8 w-8 text-[#10b981]" />
              <div>
                <p className="text-2xl font-heading font-bold">{analytics.overallStats.averageAccuracy}%</p>
                <p className="text-sm text-slate-600">Average Accuracy</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <Brain className="h-8 w-8 text-[#0ea5e9]" />
              <div>
                <p className="text-2xl font-heading font-bold">{analytics.overallStats.averageScore}</p>
                <p className="text-sm text-slate-600">Average Score</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <Zap className="h-8 w-8 text-[#f59e0b]" />
              <div>
                <p className="text-2xl font-heading font-bold">{analytics.streakAnalysis.bestStreak}</p>
                <p className="text-sm text-slate-600">Best Streak</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Performance Over Time */}
      <Card>
        <CardHeader>
          <CardTitle className="font-heading">Performance Over Time</CardTitle>
          <CardDescription>Your quiz scores and accuracy trends</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={analytics.performanceOverTime}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="score" stroke="#2563eb" strokeWidth={2} name="Score" />
                <Line type="monotone" dataKey="accuracy" stroke="#10b981" strokeWidth={2} name="Accuracy %" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Category Performance */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="font-heading">Category Performance</CardTitle>
            <CardDescription>Your progress across different subjects</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {analytics.categoryProgress.map((category, index) => (
                <div key={category.category} className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="font-medium">{category.category}</span>
                    <div className="flex items-center gap-2">
                      <Badge className={`text-white ${getDifficultyColor(category.current_difficulty)}`}>
                        {getDifficultyLabel(category.current_difficulty)}
                      </Badge>
                      <span className="text-sm text-slate-600">{category.accuracy}%</span>
                    </div>
                  </div>
                  <Progress value={category.accuracy} className="h-2" />
                  <div className="flex justify-between text-xs text-slate-500">
                    <span>{category.total_sessions} sessions</span>
                    <span>Best streak: {category.best_streak}</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-heading">Category Distribution</CardTitle>
            <CardDescription>Time spent on each subject</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={analytics.categoryProgress}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ category, total_sessions }) => `${category}: ${total_sessions}`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="total_sessions"
                  >
                    {analytics.categoryProgress.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Difficulty Progression */}
      <Card>
        <CardHeader>
          <CardTitle className="font-heading">Difficulty Progression</CardTitle>
          <CardDescription>How your skill level has evolved over time</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={analytics.difficultyProgression[0]?.sessions || []}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="session_number" />
                <YAxis domain={[1, 10]} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="starting_difficulty"
                  stroke="#2563eb"
                  strokeWidth={2}
                  name="Starting Difficulty"
                />
                <Line
                  type="monotone"
                  dataKey="ending_difficulty"
                  stroke="#10b981"
                  strokeWidth={2}
                  name="Ending Difficulty"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Learning Insights */}
      <Card>
        <CardHeader>
          <CardTitle className="font-heading">Learning Insights</CardTitle>
          <CardDescription>Personalized recommendations based on your performance</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="flex items-center gap-3 p-4 bg-green-50 rounded-lg">
                <TrendingUp className="h-6 w-6 text-green-600" />
                <div>
                  <p className="font-medium text-green-900">Strongest Subject</p>
                  <p className="text-green-700">{analytics.learningInsights.strongestCategory}</p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-4 bg-orange-50 rounded-lg">
                <TrendingDown className="h-6 w-6 text-orange-600" />
                <div>
                  <p className="font-medium text-orange-900">Focus Area</p>
                  <p className="text-orange-700">{analytics.learningInsights.weakestCategory}</p>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="p-4 bg-blue-50 rounded-lg">
                <p className="font-medium text-blue-900 mb-2">Improvement Rate</p>
                <div className="flex items-center gap-2">
                  <Progress value={Math.max(0, analytics.learningInsights.improvementRate + 50)} className="flex-1" />
                  <span className="text-blue-700 font-medium">
                    {analytics.learningInsights.improvementRate > 0 ? "+" : ""}
                    {analytics.learningInsights.improvementRate}%
                  </span>
                </div>
              </div>

              <div className="p-4 bg-purple-50 rounded-lg">
                <p className="font-medium text-purple-900 mb-2">Consistency Score</p>
                <div className="flex items-center gap-2">
                  <Progress value={analytics.learningInsights.consistencyScore} className="flex-1" />
                  <span className="text-purple-700 font-medium">{analytics.learningInsights.consistencyScore}%</span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6">
            <h4 className="font-medium text-slate-900 mb-3">Recommended Focus Areas</h4>
            <div className="space-y-2">
              {analytics.learningInsights.recommendedFocus.map((recommendation, index) => (
                <div key={index} className="flex items-start gap-2 p-3 bg-slate-50 rounded-lg">
                  <div className="w-2 h-2 bg-[#2563eb] rounded-full mt-2 flex-shrink-0" />
                  <p className="text-slate-700">{recommendation}</p>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
