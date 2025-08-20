"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Trophy, Target, Brain, RotateCcw, Home } from "lucide-react"
import { useRouter } from "next/navigation"

interface QuizResultsProps {
  sessionData: {
    correct_answers: number
    total_questions: number
    session_score: number
    starting_difficulty: number
    ending_difficulty: number
  }
  category: string
}

export default function QuizResults({ sessionData, category }: QuizResultsProps) {
  const router = useRouter()
  const accuracy = Math.round((sessionData.correct_answers / sessionData.total_questions) * 100)

  const getPerformanceMessage = () => {
    if (accuracy >= 90) return "Outstanding! You're mastering this topic! 🎉"
    if (accuracy >= 75) return "Great job! You're making excellent progress!"
    if (accuracy >= 60) return "Good work! Keep practicing to improve further!"
    return "Don't worry! Every expert was once a beginner. Keep going!"
  }

  const getDifficultyLabel = (difficulty: number) => {
    if (difficulty <= 3) return "Easy"
    if (difficulty <= 6) return "Medium"
    if (difficulty <= 8) return "Hard"
    return "Expert"
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-4">
      <div className="max-w-2xl mx-auto">
        <Card className="shadow-xl border-0 bg-white/80 backdrop-blur-sm mb-6">
          <CardHeader className="text-center pb-8">
            <div className="mx-auto w-20 h-20 bg-[#2563eb] rounded-full flex items-center justify-center mb-4">
              <Trophy className="h-10 w-10 text-white" />
            </div>
            <CardTitle className="text-3xl font-heading font-bold text-slate-900 mb-2">Quiz Complete!</CardTitle>
            <p className="text-lg text-slate-600">{getPerformanceMessage()}</p>
          </CardHeader>

          <CardContent className="space-y-6">
            {/* Score Overview */}
            <div className="grid grid-cols-2 gap-4">
              <Card>
                <CardContent className="p-4 text-center">
                  <Target className="h-8 w-8 text-[#2563eb] mx-auto mb-2" />
                  <p className="text-2xl font-heading font-bold text-slate-900">{accuracy}%</p>
                  <p className="text-sm text-slate-600">Accuracy</p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 text-center">
                  <Brain className="h-8 w-8 text-[#10b981] mx-auto mb-2" />
                  <p className="text-2xl font-heading font-bold text-slate-900">{sessionData.session_score}</p>
                  <p className="text-sm text-slate-600">Total Score</p>
                </CardContent>
              </Card>
            </div>

            {/* Detailed Stats */}
            <div className="space-y-4">
              <div className="flex justify-between items-center p-4 bg-slate-50 rounded-lg">
                <span className="text-slate-700">Questions Answered</span>
                <span className="font-semibold">{sessionData.total_questions}</span>
              </div>

              <div className="flex justify-between items-center p-4 bg-slate-50 rounded-lg">
                <span className="text-slate-700">Correct Answers</span>
                <span className="font-semibold text-green-600">{sessionData.correct_answers}</span>
              </div>

              <div className="flex justify-between items-center p-4 bg-slate-50 rounded-lg">
                <span className="text-slate-700">Category</span>
                <Badge variant="secondary">{category}</Badge>
              </div>

              <div className="flex justify-between items-center p-4 bg-slate-50 rounded-lg">
                <span className="text-slate-700">Difficulty Progress</span>
                <div className="flex items-center gap-2">
                  <Badge variant="outline">{getDifficultyLabel(sessionData.starting_difficulty)}</Badge>
                  <span className="text-slate-400">→</span>
                  <Badge className="bg-[#2563eb] text-white">{getDifficultyLabel(sessionData.ending_difficulty)}</Badge>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col gap-3 pt-4">
              <Button
                onClick={() => router.push("/quiz")}
                className="w-full bg-[#2563eb] hover:bg-[#1d4ed8] text-white py-6 text-lg font-medium"
              >
                <RotateCcw className="h-5 w-5 mr-2" />
                Take Another Quiz
              </Button>

              <Button
                onClick={() => router.push("/dashboard")}
                variant="outline"
                className="w-full py-6 text-lg font-medium border-[#2563eb] text-[#2563eb] hover:bg-blue-50"
              >
                <Home className="h-5 w-5 mr-2" />
                Back to Dashboard
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
