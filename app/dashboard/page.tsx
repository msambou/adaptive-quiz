import { createClient, isSupabaseConfigured } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Brain, BookOpen, Trophy, TrendingUp, LogOut, Play, BarChart3, Award } from "lucide-react"
import Link from "next/link"
import { signOut } from "@/lib/auth-actions"

export default async function DashboardPage() {
  if (!isSupabaseConfigured) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-50 to-blue-50">
        <h1 className="text-2xl font-heading font-bold mb-4 text-slate-900">Connect Supabase to get started</h1>
      </div>
    )
  }

  const supabase = createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  // Get user progress data
  const { data: progressData } = await supabase.from("user_progress").select("*").eq("user_id", user.id)

  const categories = [
    { name: "Mathematics", icon: "📊", description: "Numbers, equations, and problem solving" },
    { name: "Science", icon: "🔬", description: "Physics, chemistry, and biology concepts" },
    { name: "History", icon: "📚", description: "World events and historical knowledge" },
    { name: "Geography", icon: "🌍", description: "Countries, capitals, and world facts" },
    { name: "Literature", icon: "📖", description: "Books, authors, and literary analysis" },
    { name: "General Knowledge", icon: "🧠", description: "Mixed topics and trivia" },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-[#2563eb] rounded-xl flex items-center justify-center">
                <Brain className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-heading font-bold text-slate-900">AdaptiveQuiz</h1>
                <p className="text-sm text-slate-600">Welcome back, {user.email?.split("@")[0]}!</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Link href="/analytics">
                <Button variant="outline" size="sm">
                  <BarChart3 className="h-4 w-4 mr-2" />
                  Analytics
                </Button>
              </Link>
              <Link href="/leaderboard">
                <Button variant="outline" size="sm">
                  <Award className="h-4 w-4 mr-2" />
                  Leaderboard
                </Button>
              </Link>
              <form action={signOut}>
                <Button type="submit" variant="outline" size="sm">
                  <LogOut className="h-4 w-4 mr-2" />
                  Sign Out
                </Button>
              </form>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h2 className="text-3xl font-heading font-bold text-slate-900 mb-2">
            Ready to unlock your learning potential?
          </h2>
          <p className="text-lg text-slate-600">
            Choose a category below to start your personalized quiz journey. Our adaptive system will adjust to your
            skill level in real-time!
          </p>
        </div>

        {/* Stats Overview */}
        {progressData && progressData.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <Card>
              <CardContent className="p-4 text-center">
                <BookOpen className="h-8 w-8 text-[#2563eb] mx-auto mb-2" />
                <p className="text-2xl font-heading font-bold text-slate-900">
                  {progressData.reduce((sum, p) => sum + p.total_sessions, 0)}
                </p>
                <p className="text-sm text-slate-600">Total Sessions</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4 text-center">
                <Trophy className="h-8 w-8 text-[#f59e0b] mx-auto mb-2" />
                <p className="text-2xl font-heading font-bold text-slate-900">
                  {Math.round(progressData.reduce((sum, p) => sum + p.average_score, 0) / progressData.length)}
                </p>
                <p className="text-sm text-slate-600">Avg Score</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4 text-center">
                <TrendingUp className="h-8 w-8 text-[#10b981] mx-auto mb-2" />
                <p className="text-2xl font-heading font-bold text-slate-900">
                  {Math.max(...progressData.map((p) => p.best_streak))}
                </p>
                <p className="text-sm text-slate-600">Best Streak</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4 text-center">
                <Brain className="h-8 w-8 text-[#0ea5e9] mx-auto mb-2" />
                <p className="text-2xl font-heading font-bold text-slate-900">
                  {progressData.reduce((sum, p) => sum + p.total_questions_answered, 0)}
                </p>
                <p className="text-sm text-slate-600">Questions Answered</p>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Categories Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map((category) => {
            const userProgress = progressData?.find((p) => p.category === category.name)

            return (
              <Card key={category.name} className="hover:shadow-lg transition-shadow duration-200">
                <CardHeader>
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-2xl">{category.icon}</span>
                    <div>
                      <CardTitle className="text-lg font-heading">{category.name}</CardTitle>
                      {userProgress && (
                        <Badge variant="secondary" className="mt-1">
                          Level {userProgress.current_difficulty}
                        </Badge>
                      )}
                    </div>
                  </div>
                  <CardDescription>{category.description}</CardDescription>
                </CardHeader>

                <CardContent>
                  {userProgress && (
                    <div className="mb-4 space-y-2 text-sm text-slate-600">
                      <div className="flex justify-between">
                        <span>Accuracy:</span>
                        <span className="font-medium">
                          {Math.round(
                            (userProgress.total_correct_answers / userProgress.total_questions_answered) * 100,
                          )}
                          %
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>Best Streak:</span>
                        <span className="font-medium">{userProgress.best_streak}</span>
                      </div>
                    </div>
                  )}

                  <Link href={`/quiz?category=${encodeURIComponent(category.name)}`}>
                    <Button className="w-full bg-[#2563eb] hover:bg-[#1d4ed8] text-white">
                      <Play className="h-4 w-4 mr-2" />
                      Start Quiz
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </div>
    </div>
  )
}
