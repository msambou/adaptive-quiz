"use client"

import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Trophy, Star, Zap, Target, Crown, Gem, Mountain, Flame } from "lucide-react"
import { cn } from "@/lib/utils"

interface AchievementBadgeProps {
  achievement: {
    id: string
    name: string
    description: string
    icon: string
    points: number
    earned_at?: string
  }
  size?: "sm" | "md" | "lg"
  showDetails?: boolean
}

const iconMap = {
  trophy: Trophy,
  star: Star,
  zap: Zap,
  target: Target,
  crown: Crown,
  gem: Gem,
  mountain: Mountain,
  flame: Flame,
  bullseye: Target,
}

export default function AchievementBadge({ achievement, size = "md", showDetails = true }: AchievementBadgeProps) {
  const IconComponent = iconMap[achievement.icon as keyof typeof iconMap] || Trophy
  const isEarned = !!achievement.earned_at

  const sizeClasses = {
    sm: "w-12 h-12",
    md: "w-16 h-16",
    lg: "w-20 h-20",
  }

  const iconSizes = {
    sm: "h-6 w-6",
    md: "h-8 w-8",
    lg: "h-10 w-10",
  }

  if (!showDetails) {
    return (
      <div
        className={cn(
          "rounded-full flex items-center justify-center transition-all duration-200",
          sizeClasses[size],
          isEarned
            ? "bg-gradient-to-br from-yellow-400 to-yellow-600 text-white shadow-lg"
            : "bg-slate-200 text-slate-400",
        )}
        title={achievement.name}
      >
        <IconComponent className={iconSizes[size]} />
      </div>
    )
  }

  return (
    <Card
      className={cn(
        "transition-all duration-200 hover:shadow-md",
        isEarned ? "border-yellow-200 bg-gradient-to-br from-yellow-50 to-orange-50" : "border-slate-200 bg-slate-50",
      )}
    >
      <CardContent className="p-4 text-center">
        <div
          className={cn(
            "rounded-full flex items-center justify-center mx-auto mb-3 transition-all duration-200",
            sizeClasses[size],
            isEarned
              ? "bg-gradient-to-br from-yellow-400 to-yellow-600 text-white shadow-lg"
              : "bg-slate-200 text-slate-400",
          )}
        >
          <IconComponent className={iconSizes[size]} />
        </div>

        <h3 className={cn("font-heading font-bold mb-1", isEarned ? "text-yellow-800" : "text-slate-600")}>
          {achievement.name}
        </h3>

        <p className={cn("text-sm mb-2", isEarned ? "text-yellow-700" : "text-slate-500")}>{achievement.description}</p>

        <div className="flex items-center justify-center gap-2">
          <Badge variant={isEarned ? "default" : "secondary"} className="text-xs">
            {achievement.points} pts
          </Badge>
          {isEarned && achievement.earned_at && (
            <Badge variant="outline" className="text-xs">
              {new Date(achievement.earned_at).toLocaleDateString()}
            </Badge>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
