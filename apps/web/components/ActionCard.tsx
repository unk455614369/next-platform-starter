'use client'

import { useState } from 'react'
import { Card } from './ui/Card'
import { Button } from './ui/Button'
import { apiClient } from '@/lib/api'

interface ActionCardProps {
  action: {
    _id: string
    title: string
    description: string
    category: string
    impactScore: number
  }
}

export default function ActionCard({ action }: ActionCardProps) {
  const [completed, setCompleted] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleComplete = async () => {
    setLoading(true)
    try {
      const result = await apiClient.completeAction(action._id)
      setCompleted(true)
      alert(`Great! You earned ${result.pointsAwarded} Gaia Points!`)
    } catch (error) {
      console.error('Failed to complete action:', error)
      alert('Failed to complete action. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const categoryColors: Record<string, string> = {
    cleanup: 'bg-blue-500/20 text-blue-400',
    planting: 'bg-green-500/20 text-green-400',
    mindfulness: 'bg-purple-500/20 text-purple-400',
    'water-saving': 'bg-cyan-500/20 text-cyan-400',
    energy: 'bg-yellow-500/20 text-yellow-400',
    community: 'bg-pink-500/20 text-pink-400',
  }

  return (
    <Card className="p-6 flex flex-col">
      <div className="flex items-start justify-between mb-3">
        <span className={`text-xs px-2 py-1 rounded ${categoryColors[action.category] || 'bg-gray-500/20'}`}>
          {action.category}
        </span>
        <span className="text-sm font-semibold text-primary">
          Impact: {action.impactScore}/100
        </span>
      </div>

      <h3 className="text-lg font-semibold mb-2">{action.title}</h3>
      <p className="text-sm text-muted-foreground mb-4 flex-grow">
        {action.description}
      </p>

      <Button
        onClick={handleComplete}
        disabled={completed || loading}
        variant={completed ? 'outline' : 'default'}
        className="w-full"
      >
        {completed ? '✓ Completed' : loading ? 'Processing...' : 'Complete Action'}
      </Button>
    </Card>
  )
}
