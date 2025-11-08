'use client'

import { useState, useEffect } from 'react'
import ActionCard from '@/components/ActionCard'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { apiClient } from '@/lib/api'

export default function ActionsPage() {
  const [recommendations, setRecommendations] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<string>('all')

  useEffect(() => {
    loadRecommendations()
  }, [])

  const loadRecommendations = async () => {
    try {
      // Use San Francisco as default location
      const data = await apiClient.getRecommendations(37.7749, -122.4194)
      setRecommendations(data.recommendations || [])
    } catch (error) {
      console.error('Failed to load recommendations:', error)
    } finally {
      setLoading(false)
    }
  }

  const categories = ['all', 'cleanup', 'planting', 'mindfulness', 'water-saving', 'energy', 'community']
  
  const filteredRecommendations = filter === 'all' 
    ? recommendations 
    : recommendations.filter(r => r.category === filter)

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">Local Actions</h1>
        <p className="text-muted-foreground">
          Personalized recommendations to improve your environment and community
        </p>
      </div>

      <Card className="p-4 mb-6">
        <div className="flex gap-2 flex-wrap">
          {categories.map(cat => (
            <Button
              key={cat}
              variant={filter === cat ? 'default' : 'outline'}
              size="sm"
              onClick={() => setFilter(cat)}
            >
              {cat.charAt(0).toUpperCase() + cat.slice(1)}
            </Button>
          ))}
        </div>
      </Card>

      {loading ? (
        <div className="text-center py-12">
          <p className="text-muted-foreground">Loading recommendations...</p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredRecommendations.map((action) => (
            <ActionCard key={action._id} action={action} />
          ))}
        </div>
      )}

      {!loading && filteredRecommendations.length === 0 && (
        <Card className="p-12 text-center">
          <p className="text-muted-foreground">No actions found for this category</p>
        </Card>
      )}
    </div>
  )
}
