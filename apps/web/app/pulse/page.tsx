'use client'

import { useState } from 'react'
import MoodInput from '@/components/MoodInput'
import { Card } from '@/components/ui/Card'

export default function PulsePage() {
  const [submitted, setSubmitted] = useState(false)

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">Emotional Pulse</h1>
        <p className="text-muted-foreground">
          Share how you're feeling and see the collective mood of your community
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="p-6">
          <h2 className="text-2xl font-semibold mb-4">Check In</h2>
          <MoodInput onSubmit={() => setSubmitted(true)} />
          {submitted && (
            <div className="mt-4 p-4 bg-primary/10 rounded-lg">
              <p className="text-sm text-primary">
                Thank you for sharing! Your input helps us understand community wellbeing.
              </p>
            </div>
          )}
        </Card>

        <Card className="p-6">
          <h2 className="text-2xl font-semibold mb-4">Community Mood</h2>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between mb-2">
                <span className="text-sm">Mood Index</span>
                <span className="text-sm font-semibold">0.68</span>
              </div>
              <div className="w-full bg-secondary rounded-full h-2">
                <div className="bg-primary h-2 rounded-full" style={{ width: '68%' }}></div>
              </div>
            </div>
            
            <div className="pt-4 border-t border-border">
              <h3 className="text-sm font-semibold mb-3">Recent Emotions</h3>
              <div className="flex gap-2 flex-wrap">
                <span className="text-3xl">😊</span>
                <span className="text-3xl">🙂</span>
                <span className="text-3xl">😐</span>
                <span className="text-3xl">🙂</span>
                <span className="text-3xl">😊</span>
              </div>
            </div>

            <div className="pt-4 border-t border-border">
              <p className="text-sm text-muted-foreground">
                Based on 247 check-ins in your area over the last 24 hours
              </p>
            </div>
          </div>
        </Card>
      </div>

      <Card className="mt-6 p-6">
        <h2 className="text-2xl font-semibold mb-4">Local Mood Heatmap</h2>
        <div className="aspect-video bg-secondary rounded-lg flex items-center justify-center">
          <p className="text-muted-foreground">Interactive mood heatmap visualization</p>
        </div>
      </Card>
    </div>
  )
}
