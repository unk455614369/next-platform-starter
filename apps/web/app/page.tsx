'use client'

import { Suspense } from 'react'
import Globe3D from '@/components/Globe3D'
import VitalsPanel from '@/components/VitalsPanel'

export default function HomePage() {
  return (
    <div className="relative h-screen w-full overflow-hidden">
      <Suspense fallback={<div className="flex items-center justify-center h-screen">Loading Earth...</div>}>
        <Globe3D />
      </Suspense>
      <VitalsPanel />
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 text-center">
        <h1 className="text-4xl font-bold text-white mb-2">GaiaMind</h1>
        <p className="text-lg text-gray-300">Real-time Earth Health & Emotional Pulse</p>
      </div>
    </div>
  )
}
