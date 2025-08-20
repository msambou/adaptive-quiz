import { type NextRequest, NextResponse } from "next/server"
import { createServerClient } from "@supabase/ssr"
import { cookies } from "next/headers"
import { QuizService } from "@/lib/quiz-service"

export async function POST(request: NextRequest) {
  try {
    const { category, difficulty, excludeIds = [] } = await request.json()

    if (!category || !difficulty) {
      return NextResponse.json({ error: "Category and difficulty are required" }, { status: 400 })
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

    // Get next question
    const quizService = new QuizService()
    const question = await quizService.getNextQuestion(category, difficulty, excludeIds)

    if (!question) {
      return NextResponse.json({ error: "No questions available" }, { status: 404 })
    }

    // Remove correct answer from response for security
    const { correct_answer, explanation, ...questionData } = question

    return NextResponse.json({ question: questionData })
  } catch (error) {
    console.error("Error getting question:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
