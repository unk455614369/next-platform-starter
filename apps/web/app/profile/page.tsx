'use client'

import { useState, useEffect } from 'react'
import { Card } from '@/components/ui/Card'
import PointsBadge from '@/components/PointsBadge'
import { apiClient } from '@/lib/api'

export default function ProfilePage() {
  const [points, setPoints] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadPoints()
  }, [])

  const loadPoints = async () => {
    try {
      const data = await apiClient.getPoints()
      setPoints(data)
    } catch (error) {
      console.error('Failed to load points:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">Your Profile</h1>
        <p className="text-muted-foreground">
          Track your environmental impact and Gaia Points
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-3 mb-6">
        <Card className="p-6 text-center">
          <div className="text-4xl font-bold text-primary mb-2">
            {loading ? '...' : points?.total || 0}
          </div>
          <div className="text-sm text-muted-foreground">Total Gaia Points</div>
        </Card>

        <Card className="p-6 text-center">
          <div className="text-4xl font-bold text-primary mb-2">
            {loading ? '...' : points?.recent?.length || 0}
          </div>
          <div className="text-sm text-muted-foreground">Actions Completed</div>
        </Card>

        <Card className="p-6 text-center">
          <div className="text-4xl font-bold text-primary mb-2">🌱</div>
          <div className="text-sm text-muted-foreground">Earth Guardian</div>
        </Card>
      </div>

      <Card className="p-6">
        <h2 className="text-2xl font-semibold mb-4">Recent Activity</h2>
        {loading ? (
          <p className="text-muted-foreground">Loading...</p>
        ) : points?.recent && points.recent.length > 0 ? (
          <div className="space-y-3">
            {points.recent.map((entry: any) => (
              <div key={entry._id} className="flex justify-between items-center p-3 bg-secondary rounded-lg">
                <div>
                  <div className="font-medium">{entry.reason}</div>
                  <div className="text-xs text-muted-foreground">
                    {new Date(entry.createdAt).toLocaleDateString()}
                  </div>
                </div>
                <div className="text-primary font-semibold">+{entry.delta}</div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-muted-foreground">No activity yet. Complete actions to earn points!</p>
        )}
      </Card>

      <Card className="p-6 mt-6">
        <h2 className="text-2xl font-semibold mb-4">Badges</h2>
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center p-4 bg-secondary rounded-lg">
            <div className="text-4xl mb-2">🌍</div>
            <div className="text-sm font-medium">First Check-in</div>
          </div>
          <div className="text-center p-4 bg-secondary rounded-lg opacity-50">
            <div className="text-4xl mb-2">🌳</div>
            <div className="text-sm font-medium">Tree Planter</div>
          </div>
          <div className="text-center p-4 bg-secondary rounded-lg opacity-50">
            <div className="text-4xl mb-2">⭐</div>
            <div className="text-sm font-medium">Community Leader</div>
          </div>
        </div>
      </Card>
    </div>
  )
}
