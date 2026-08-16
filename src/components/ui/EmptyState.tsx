import { BarChart3, AlertCircle, WifiOff } from 'lucide-react'

interface EmptyStateProps {
  title?: string
  description?: string
  icon?: React.ElementType
  action?: React.ReactNode
}

export function EmptyState({
  title = 'No analytics data yet',
  description = 'Analytics data will appear here once events start flowing in from the Kalam Spark application. Run the seed script to populate demo data.',
  icon: Icon = BarChart3,
  action,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center animate-fade-in">
      <div className="w-16 h-16 rounded-2xl bg-white/[0.04] border border-white/[0.06] flex items-center justify-center mb-5">
        <Icon size={28} className="text-slate-500" />
      </div>
      <h3 className="text-white font-semibold text-base mb-2">{title}</h3>
      <p className="text-slate-400 text-sm max-w-sm leading-relaxed">{description}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  )
}

export function ErrorState({
  message = 'Failed to load analytics data',
  retry,
}: {
  message?: string
  retry?: () => void
}) {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center animate-fade-in">
      <div className="w-16 h-16 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center mb-5">
        <AlertCircle size={28} className="text-red-400" />
      </div>
      <h3 className="text-white font-semibold text-base mb-2">Something went wrong</h3>
      <p className="text-slate-400 text-sm max-w-sm">{message}</p>
      {retry && (
        <button onClick={retry} className="btn-primary mt-6">
          Try Again
        </button>
      )}
    </div>
  )
}

export function OfflineState() {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center animate-fade-in">
      <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center mb-5">
        <WifiOff size={28} className="text-amber-400" />
      </div>
      <h3 className="text-white font-semibold text-base mb-2">No connection</h3>
      <p className="text-slate-400 text-sm max-w-sm">
        Analytics data cannot be loaded right now. Events are being queued locally and will sync when connection resumes.
      </p>
    </div>
  )
}

export function SkeletonGrid({ count = 4 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="glass-card p-5 space-y-3">
          <div className="skeleton-shimmer h-3 w-20 rounded" />
          <div className="skeleton-shimmer h-8 w-24 rounded" />
          <div className="skeleton-shimmer h-3 w-16 rounded" />
          <div className="skeleton-shimmer h-10 w-full rounded mt-2" />
        </div>
      ))}
    </div>
  )
}

export function SkeletonCard() {
  return (
    <div className="glass-card p-5 space-y-4">
      <div className="skeleton-shimmer h-4 w-32 rounded" />
      <div className="space-y-2">
        {[1,2,3,4].map(i => (
          <div key={i} className="skeleton-shimmer h-3 rounded" style={{ width: `${60 + i * 8}%` }} />
        ))}
      </div>
    </div>
  )
}
