'use client'

import { useState, useEffect } from 'react'
import { Card } from '@/components/ui/Card'
import EthicsTraceModal from '@/components/EthicsTraceModal'
import { apiClient } from '@/lib/api'

export default function EthicsPage() {
  const [traces, setTraces] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedTrace, setSelectedTrace] = useState<any>(null)

  useEffect(() => {
    loadTraces()
  }, [])

  const loadTraces = async () => {
    try {
      const data = await apiClient.getEthicsTraces(20)
      setTraces(data.traces || [])
    } catch (error) {
      console.error('Failed to load ethics traces:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">Ethics Dashboard</h1>
        <p className="text-muted-foreground">
          Transparent decision-making: see how recommendations are generated
        </p>
      </div>

      <Card className="p-6 mb-6">
        <h2 className="text-xl font-semibold mb-2">Privacy & Transparency</h2>
        <p className="text-sm text-muted-foreground">
          Every recommendation is logged with its inputs and reasoning. We anonymize personal data 
          and use privacy-preserving aggregation. You have the right to understand how AI decisions 
          affect you.
        </p>
      </Card>

      {loading ? (
        <div className="text-center py-12">
          <p className="text-muted-foreground">Loading ethics traces...</p>
        </div>
      ) : (
        <div className="space-y-4">
          {traces.map((trace) => (
            <Card 
              key={trace._id} 
              className="p-6 cursor-pointer hover:bg-accent/50 transition-colors"
              onClick={() => setSelectedTrace(trace)}
            >
              <div className="flex justify-between items-start mb-2">
                <h3 className="font-semibold">Decision #{trace.inputHash}</h3>
                <span className="text-xs text-muted-foreground">
                  {new Date(trace.timestamp).toLocaleString()}
                </span>
              </div>
              <p className="text-sm text-muted-foreground mb-3">{trace.inputSummary}</p>
              <p className="text-sm">{trace.rationale}</p>
            </Card>
          ))}
        </div>
      )}

      {selectedTrace && (
        <EthicsTraceModal 
          trace={selectedTrace} 
          onClose={() => setSelectedTrace(null)} 
        />
      )}
    </div>
  )
}
