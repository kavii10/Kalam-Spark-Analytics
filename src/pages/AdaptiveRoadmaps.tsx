import { EmptyState } from '@/components/ui/EmptyState'
import { GitBranch } from 'lucide-react'

export default function AdaptiveRoadmapsPage() {
  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white">Adaptive Roadmap Intelligence</h1>
        <p className="text-slate-400 text-sm mt-1">Track roadmap adaptations, detected weaknesses, and performance improvements.</p>
      </div>

      <EmptyState
        icon={GitBranch}
        title="Coming soon — waiting for data"
        description="Track roadmap adaptations, detected weaknesses, and performance improvements. Start sending analytics events from Kalam Spark to populate this dashboard."
      />

      <div className="glass-card p-5 border-blue-500/10 bg-blue-500/5">
        <p className="text-xs font-semibold text-blue-300 mb-2">📖 How this page works</p>
        <p className="text-sm text-slate-400">
          This page reads from the <code className="text-brand-400 bg-white/[0.06] px-1 rounded text-xs">analytics_events</code> and
          <code className="text-brand-400 bg-white/[0.06] px-1 rounded text-xs"> daily_metrics</code> tables.
          Refer to <strong className="text-slate-300">docs/INTEGRATION_GUIDE.md</strong> for integration instructions,
          and <strong className="text-slate-300">docs/EVENT_TAXONOMY.md</strong> for the event definitions needed to populate this page.
        </p>
      </div>
    </div>
  )
}
