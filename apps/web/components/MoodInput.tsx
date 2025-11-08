'use client'

import { useState } from 'react'
import { Button } from './ui/Button'
import { apiClient } from '@/lib/api'

const moods = [
  { emoji: '😢', label: 'Very Sad' },
  { emoji: '😟', label: 'Sad' },
  { emoji: '😐', label: 'Neutral' },
  { emoji: '🙂', label: 'Happy' },
  { emoji: '😊', label: 'Very Happy' },
]

interface MoodInputProps {
  onSubmit?: () => void
}

export default function MoodInput({ onSubmit }: MoodInputProps) {
  const [selectedMood, setSelectedMood] = useState<string>('')
  const [text, setText] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async () => {
    if (!selectedMood) return

    setSubmitting(true)
    try {
      // Get user location (simplified - use default if not available)
      const lat = 37.7749
      const lon = -122.4194

      await apiClient.submitMood({
        moodEmoji: selectedMood,
        text: text || undefined,
        lat,
        lon,
      })

      onSubmit?.()
      setSelectedMood('')
      setText('')
    } catch (error) {
      console.error('Failed to submit mood:', error)
      alert('Failed to submit mood. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium mb-2">How are you feeling?</label>
        <div className="flex gap-2 justify-between">
          {moods.map((mood) => (
            <button
              key={mood.emoji}
              onClick={() => setSelectedMood(mood.emoji)}
              className={`text-4xl p-2 rounded-lg transition-all ${
                selectedMood === mood.emoji
                  ? 'bg-primary/20 scale-110'
                  : 'hover:bg-accent'
              }`}
              title={mood.label}
            >
              {mood.emoji}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">
          Share more (optional)
        </label>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="What's on your mind about the environment?"
          className="w-full p-3 bg-secondary border border-border rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-primary"
          rows={3}
        />
      </div>

      <Button
        onClick={handleSubmit}
        disabled={!selectedMood || submitting}
        className="w-full"
      >
        {submitting ? 'Submitting...' : 'Submit Check-in'}
      </Button>
    </div>
  )
}
