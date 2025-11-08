'use client'

interface PointsBadgeProps {
  points: number
}

export default function PointsBadge({ points }: PointsBadgeProps) {
  return (
    <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/20 rounded-full">
      <span className="text-2xl">🌱</span>
      <div>
        <div className="text-xs text-muted-foreground">Gaia Points</div>
        <div className="text-lg font-bold text-primary">{points}</div>
      </div>
    </div>
  )
}
