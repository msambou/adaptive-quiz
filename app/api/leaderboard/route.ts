import { type NextRequest, NextResponse } from "next/server"
import { createServerClient } from "@supabase/ssr"
import { cookies } from "next/headers"
import { LeaderboardService } from "@/lib/leaderboard-service"

export async function GET(request: NextRequest) {
  try {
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

    // Verify user is authenticated
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const type = searchParams.get("type") || "global"
    const limit = Number.parseInt(searchParams.get("limit") || "50")

    const leaderboardService = new LeaderboardService()

    if (type === "global") {
      const globalLeaderboard = await leaderboardService.getGlobalLeaderboard(limit)
      const userRank = await leaderboardService.getUserRank(user.id)

      return NextResponse.json({
        type: "global",
        leaderboard: globalLeaderboard,
        userRank,
      })
    } else if (type === "categories") {
      const categories = ["Mathematics", "Science", "History", "Geography", "Literature", "General Knowledge"]
      const categoryLeaderboards = await leaderboardService.getCategoryLeaderboards(categories, 20)

      return NextResponse.json({
        type: "categories",
        categoryLeaderboards,
      })
    }

    return NextResponse.json({ error: "Invalid leaderboard type" }, { status: 400 })
  } catch (error) {
    console.error("Error fetching leaderboard:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
