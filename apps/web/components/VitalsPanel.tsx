'use client'

import { useState, useEffect } from 'react'
import { Card } from './ui/Card'

interface Vitals {
  globalTemp: number
  globalAQI: number
  globalMoodIndex: number
  activeUsers: number
}

export default function VitalsPanel() {
  const [vitals, setVitals] = useState<Vitals>({
    globalTemp: 15.2,
    globalAQI: 75,
    globalMoodIndex: 0.68,
    activeUsers: 342,
  })

  useEffect(() => {
    // Connect to WebSocket for real-time updates
    const wsUrl = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:8080'
    let ws: WebSocket

    try {
      ws = new WebSocket(`${wsUrl}/stream/vitals`)

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data)
          if (data.type === 'vitals') {
            setVitals(data.data)
          }
        } catch (error) {
          console.error('Failed to parse WebSocket message:', error)
        }
      }

      ws.onerror = (error) => {
        console.error('WebSocket error:', error)
      }
    } catch (error) {
      console.error('Failed to connect to WebSocket:', error)
    }

    return () => {
      if (ws) {
        ws.close()
      }
    }
  }, [])

  return (
    <div className="absolute top-20 right-4 space-y-2 w-64">
      <Card className="p-4 bg-background/80 backdrop-blur-sm">
        <div className="text-xs text-muted-foreground mb-1">Global Temperature</div>
        <div className="text-2xl font-bold">{vitals.globalTemp.toFixed(1)}°C</div>
      </Card>

      <Card className="p-4 bg-background/80 backdrop-blur-sm">
        <div className="text-xs text-muted-foreground mb-1">Air Quality Index</div>
        <div className="text-2xl font-bold">{Math.round(vitals.globalAQI)}</div>
      </Card>

      <Card className="p-4 bg-background/80 backdrop-blur-sm">
        <div className="text-xs text-muted-foreground mb-1">Mood Index</div>
        <div className="text-2xl font-bold">{(vitals.globalMoodIndex * 100).toFixed(0)}%</div>
      </Card>

      <Card className="p-4 bg-background/80 backdrop-blur-sm">
        <div className="text-xs text-muted-foreground mb-1">Active Users</div>
        <div className="text-2xl font-bold">{vitals.activeUsers.toLocaleString()}</div>
      </Card>
    </div>
  )
}
