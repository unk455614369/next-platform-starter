'use client'

import MentorChat from '@/components/MentorChat'

export default function MentorPage() {
  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">AI Mentor</h1>
        <p className="text-muted-foreground">
          Get guidance for environmental action in schools, cities, and communities
        </p>
      </div>

      <MentorChat />
    </div>
  )
}
