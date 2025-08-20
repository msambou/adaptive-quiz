"use client"

import { useState, useEffect, Suspense } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import QuizInterface from "@/components/quiz-interface"
import QuizResults from "@/components/quiz-results"
import { Card, CardContent } from "@/components/ui/card"
import { Brain } from "lucide-react"

function QuizPageContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const category = searchParams.get("category") || "General Knowledge"

  const [sessionId, setSessionId] = useState<string | null>(null)
  const [isComplete, setIsComplete] = useState(false)
  const [sessionData, setSessionData] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    startQuizSession()
  }, [category])

  const startQuizSession = async () => {
    try {
      const response = await fetch("/api/quiz/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ category }),
      })

      if (response.ok) {
        const data = await response.json()
        setSessionId(data.session.id)
      } else {
        router.push("/auth/login")
      }
    } catch (error) {
      console.error("Error starting quiz:", error)
      router.push("/dashboard")
    } finally {
      setIsLoading(false)
    }
  }

  const handleQuizComplete = async () => {
    if (!sessionId) return

    try {
      // Complete the session
      await fetch("/api/quiz/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId }),
      })

      // Get session data for results
      const response = await fetch(`/api/quiz/session/${sessionId}`)
      if (response.ok) {
        const data = await response.json()
        setSessionData(data.session)
        setIsComplete(true)
      }
    } catch (error) {
      console.error("Error completing quiz:", error)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-blue-50">
        <Card className="p-8">
          <CardContent className="text-center">
            <Brain className="h-12 w-12 text-[#2563eb] animate-pulse mx-auto mb-4" />
            <p className="text-lg text-slate-600">Preparing your personalized quiz...</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (isComplete && sessionData) {
    return <QuizResults sessionData={sessionData} category={category} />
  }

  if (sessionId) {
    return <QuizInterface sessionId={sessionId} category={category} onComplete={handleQuizComplete} />
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-blue-50">
      <Card className="p-8">
        <CardContent className="text-center">
          <p className="text-lg text-slate-600">Unable to start quiz. Please try again.</p>
        </CardContent>
      </Card>
    </div>
  )
}

export default function QuizPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-blue-50">
          <Brain className="h-12 w-12 text-[#2563eb] animate-pulse" />
        </div>
      }
    >
      <QuizPageContent />
    </Suspense>
  )
}
