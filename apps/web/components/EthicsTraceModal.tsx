'use client'

interface EthicsTraceModalProps {
  trace: any
  onClose: () => void
}

export default function EthicsTraceModal({ trace, onClose }: EthicsTraceModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={onClose}>
      <div className="bg-card border border-border rounded-lg max-w-2xl w-full max-h-[80vh] overflow-y-auto p-6" onClick={(e) => e.stopPropagation()}>
        <div className="flex justify-between items-start mb-4">
          <h2 className="text-2xl font-bold">Ethics Trace Details</h2>
          <button
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground text-2xl"
          >
            ×
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <h3 className="text-sm font-semibold text-muted-foreground mb-1">Trace ID</h3>
            <p className="font-mono text-sm">{trace.inputHash}</p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-muted-foreground mb-1">Timestamp</h3>
            <p>{new Date(trace.timestamp).toLocaleString()}</p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-muted-foreground mb-1">Input Summary</h3>
            <p className="text-sm">{trace.inputSummary}</p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-muted-foreground mb-1">Decision</h3>
            <pre className="bg-secondary p-3 rounded text-xs overflow-x-auto">
              {JSON.stringify(trace.decisionJSON, null, 2)}
            </pre>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-muted-foreground mb-1">Rationale</h3>
            <p className="text-sm">{trace.rationale}</p>
          </div>
        </div>

        <button
          onClick={onClose}
          className="mt-6 w-full py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90"
        >
          Close
        </button>
      </div>
    </div>
  )
}
