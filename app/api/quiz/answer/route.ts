import { type NextRequest, NextResponse } from "next/server"
import { createServerClient } from "@supabase/ssr"
import { cookies } from "next/headers"
import { QuizService } from "@/lib/quiz-service"

export async function POST(request: NextRequest) {
  try {
    const { sessionId, questionId, userAnswer, timeTaken } = await request.json()

    if (!sessionId || !questionId || !userAnswer) {
      return NextResponse.json({ error: "Session ID, question ID, and answer are required" }, { status: 400 })
    }

    // Verify user is authenticated
    const cookieStore = cookies()
    const supabase = createServerClient(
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

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Submit answer
    const quizService = new QuizService()
    const result = await quizService.submitAnswer(sessionId, questionId, userAnswer, timeTaken)

    if (!result) {
      return NextResponse.json({ error: "Failed to submit answer" }, { status: 500 })
    }

    return NextResponse.json(result)
  } catch (error) {
    console.error("Error submitting answer:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
