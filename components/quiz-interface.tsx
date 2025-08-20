"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { CheckCircle, XCircle, Brain, Zap, Target, Clock } from "lucide-react"
import { cn } from "@/lib/utils"

interface Question {
  id: string
  question_text: string
  option_a: string
  option_b: string
  option_c: string
  option_d: string
  difficulty_level: number
  category: string
}

interface QuizInterfaceProps {
  sessionId: string
  category: string
  onComplete: () => void
}

export default function QuizInterface({ sessionId, category, onComplete }: QuizInterfaceProps) {
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null)
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showFeedback, setShowFeedback] = useState(false)
  const [feedback, setFeedback] = useState<{
    isCorrect: boolean
    explanation?: string
    nextDifficulty: number
  } | null>(null)
  const [questionNumber, setQuestionNumber] = useState(1)
  const [currentDifficulty, setCurrentDifficulty] = useState(5)
  const [streak, setStreak] = useState(0)
  const [score, setScore] = useState(0)
  const [timeLeft, setTimeLeft] = useState(30)
  const [askedQuestions, setAskedQuestions] = useState<string[]>([])

  // Timer effect
  useEffect(() => {
    if (timeLeft > 0 && !showFeedback) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000)
      return () => clearTimeout(timer)
    } else if (timeLeft === 0 && !showFeedback) {
      handleSubmitAnswer()
    }
  }, [timeLeft, showFeedback])

  // Load first question
  useEffect(() => {
    loadNextQuestion()
  }, [])

  const loadNextQuestion = async () => {
    try {
      const response = await fetch("/api/quiz/question", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category,
          difficulty: currentDifficulty,
          excludeIds: askedQuestions,
        }),
      })

      if (response.ok) {
        const data = await response.json()
        setCurrentQuestion(data.question)
        setAskedQuestions((prev) => [...prev, data.question.id])
        setSelectedAnswer(null)
        setShowFeedback(false)
        setTimeLeft(30)
      } else {
        // No more questions available
        onComplete()
      }
    } catch (error) {
      console.error("Error loading question:", error)
    }
  }

  const handleSubmitAnswer = async () => {
    if (!currentQuestion || isSubmitting) return

    setIsSubmitting(true)
    const startTime = Date.now()

    try {
      const response = await fetch("/api/quiz/answer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          questionId: currentQuestion.id,
          userAnswer: selectedAnswer || "A", // Default to A if time runs out
          timeTaken: Math.floor((Date.now() - startTime) / 1000),
        }),
      })

      if (response.ok) {
        const result = await response.json()
        setFeedback(result)
        setShowFeedback(true)
        setCurrentDifficulty(result.nextDifficulty)

        if (result.isCorrect) {
          setStreak((prev) => prev + 1)
          setScore((prev) => prev + currentDifficulty * 10)
        } else {
          setStreak(0)
        }
      }
    } catch (error) {
      console.error("Error submitting answer:", error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleNextQuestion = () => {
    if (questionNumber >= 10) {
      onComplete()
    } else {
      setQuestionNumber((prev) => prev + 1)
      loadNextQuestion()
    }
  }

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

  if (!currentQuestion) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-blue-50">
        <div className="text-center">
          <Brain className="h-12 w-12 text-[#2563eb] animate-pulse mx-auto mb-4" />
          <p className="text-lg text-slate-600">Loading your personalized question...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header Stats */}
        <div className="flex flex-wrap gap-4 mb-6">
          <Card className="flex-1 min-w-[200px]">
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <Target className="h-5 w-5 text-[#2563eb]" />
                <div>
                  <p className="text-sm text-slate-600">Progress</p>
                  <p className="text-lg font-heading font-bold">{questionNumber}/10</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="flex-1 min-w-[200px]">
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <Zap className="h-5 w-5 text-[#0ea5e9]" />
                <div>
                  <p className="text-sm text-slate-600">Streak</p>
                  <p className="text-lg font-heading font-bold">{streak}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="flex-1 min-w-[200px]">
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <Brain className="h-5 w-5 text-[#10b981]" />
                <div>
                  <p className="text-sm text-slate-600">Score</p>
                  <p className="text-lg font-heading font-bold">{score}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="flex-1 min-w-[200px]">
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-[#f59e0b]" />
                <div>
                  <p className="text-sm text-slate-600">Time</p>
                  <p className={cn("text-lg font-heading font-bold", timeLeft <= 10 && "text-red-500")}>{timeLeft}s</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Progress Bar */}
        <div className="mb-6">
          <div className="flex justify-between items-center mb-2">
            <p className="text-sm text-slate-600">You're on question {questionNumber} of 10! Keep it up!</p>
            <Badge className={cn("text-white", getDifficultyColor(currentDifficulty))}>
              {getDifficultyLabel(currentDifficulty)} (Level {currentDifficulty})
            </Badge>
          </div>
          <Progress value={(questionNumber / 10) * 100} className="h-3" />
        </div>

        {/* Question Card */}
        <Card className="mb-6 shadow-lg animate-slide-in">
          <CardHeader>
            <CardTitle className="text-xl font-heading text-slate-900">{currentQuestion.question_text}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {[
              { key: "A", text: currentQuestion.option_a },
              { key: "B", text: currentQuestion.option_b },
              { key: "C", text: currentQuestion.option_c },
              { key: "D", text: currentQuestion.option_d },
            ].map((option) => (
              <Button
                key={option.key}
                variant="outline"
                className={cn(
                  "w-full p-4 h-auto text-left justify-start transition-all duration-200",
                  selectedAnswer === option.key && "border-[#2563eb] bg-blue-50",
                  showFeedback &&
                    feedback?.isCorrect &&
                    selectedAnswer === option.key &&
                    "bg-green-50 border-green-500",
                  showFeedback && !feedback?.isCorrect && selectedAnswer === option.key && "bg-red-50 border-red-500",
                )}
                onClick={() => !showFeedback && setSelectedAnswer(option.key)}
                disabled={showFeedback}
              >
                <span className="font-medium mr-3">{option.key}.</span>
                {option.text}
              </Button>
            ))}
          </CardContent>
        </Card>

        {/* Feedback Card */}
        {showFeedback && feedback && (
          <Card className="mb-6 animate-slide-in">
            <CardContent className="p-6">
              <div className="flex items-start gap-4">
                {feedback.isCorrect ? (
                  <CheckCircle className="h-8 w-8 text-green-500 flex-shrink-0 mt-1" />
                ) : (
                  <XCircle className="h-8 w-8 text-red-500 flex-shrink-0 mt-1" />
                )}
                <div className="flex-1">
                  <h3 className="text-lg font-heading font-bold mb-2">
                    {feedback.isCorrect ? "Correct! Well done!" : "Not quite right"}
                  </h3>
                  {feedback.explanation && <p className="text-slate-600 mb-4">{feedback.explanation}</p>}
                  <div className="flex items-center gap-2 text-sm text-slate-500">
                    <span>Next difficulty:</span>
                    <Badge className={cn("text-white", getDifficultyColor(feedback.nextDifficulty))}>
                      {getDifficultyLabel(feedback.nextDifficulty)}
                    </Badge>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Action Buttons */}
        <div className="flex gap-4">
          {!showFeedback ? (
            <Button
              onClick={handleSubmitAnswer}
              disabled={!selectedAnswer || isSubmitting}
              className="flex-1 bg-[#2563eb] hover:bg-[#1d4ed8] text-white py-6 text-lg font-medium"
            >
              {isSubmitting ? "Submitting..." : "Submit Answer"}
            </Button>
          ) : (
            <Button
              onClick={handleNextQuestion}
              className="flex-1 bg-[#2563eb] hover:bg-[#1d4ed8] text-white py-6 text-lg font-medium"
            >
              {questionNumber >= 10 ? "Complete Quiz" : "Next Question"}
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
