"use client"

import { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Brain } from "lucide-react"
import AnalyticsCharts from "./analytics-charts"
import type { AnalyticsData } from "@/lib/analytics-service"

interface AnalyticsClientProps {
  userId: string
}

export default function AnalyticsClient({ userId }: AnalyticsClientProps) {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchAnalytics()
  }, [])

  const fetchAnalytics = async () => {
    try {
      const response = await fetch("/api/analytics")

      if (response.ok) {
        const data = await response.json()
        setAnalytics(data.analytics)
      } else {
        setError("Failed to load analytics data")
      }
    } catch (error) {
      console.error("Error fetching analytics:", error)
      setError("An error occurred while loading analytics")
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
            <p className="text-lg text-slate-600">Analyzing your learning data...</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (error || !analytics) {
    return (
      <div className="flex items-center justify-center py-12">
        <Card className="p-8">
          <CardContent className="text-center">
            <p className="text-lg text-slate-600 mb-4">{error || "No analytics data available yet."}</p>
            <p className="text-sm text-slate-500">Take some quizzes to see your personalized learning insights!</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return <AnalyticsCharts analytics={analytics} />
}
