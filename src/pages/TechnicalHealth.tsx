import { useSystemEvents } from '@/hooks/useAnalytics'
import { EmptyState, ErrorState } from '@/components/ui/EmptyState'
import { KPICard } from '@/components/ui/KPICard'
import { AlertTriangle, Zap, XCircle, Info } from 'lucide-react'
import { format } from 'date-fns'
import { clsx } from 'clsx'

const SEVERITY_STYLES: Record<string, string> = {
  info:     'badge-blue',
  warning:  'badge-yellow',
  error:    'badge-red',
  critical: 'badge bg-red-900/50 text-red-300 border border-red-700/50',
}

export default function TechnicalHealthPage() {
  const { data: events, isLoading, error, refetch } = useSystemEvents(undefined, 200)
  if (error) return <ErrorState message={(error as Error).message} retry={() => void refetch()} />

  const critical = events?.filter(e=>e.severity==='critical').length ?? 0
  const errors   = events?.filter(e=>e.severity==='error').length ?? 0
  const warnings = events?.filter(e=>e.severity==='warning').length ?? 0
  const info     = events?.filter(e=>e.severity==='info').length ?? 0

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white">Technical Health</h1>
        <p className="text-slate-400 text-sm mt-1">API errors, frontend issues, and system events.</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard label="Critical"  value={critical} icon={XCircle}       iconColor="text-red-400"    trend="negative-good" loading={isLoading} />
        <KPICard label="Errors"    value={errors}   icon={AlertTriangle}  iconColor="text-red-400"    trend="negative-good" loading={isLoading} />
        <KPICard label="Warnings"  value={warnings} icon={AlertTriangle}  iconColor="text-amber-400"  trend="negative-good" loading={isLoading} />
        <KPICard label="Info"      value={info}     icon={Info}           iconColor="text-blue-400"   loading={isLoading} />
      </div>

      <div className="glass-card p-6">
        <h2 className="section-title mb-4">System Events Log</h2>
        {isLoading ? (
          <div className="space-y-2">{[1,2,3,4,5].map(i=><div key={i} className="skeleton-shimmer h-10 rounded" />)}</div>
        ) : !events?.length ? (
          <EmptyState icon={Zap} title="No system events" description="Technical errors and system events will appear here." />
        ) : (
          <div className="space-y-2 max-h-[500px] overflow-y-auto">
            {events.map(e => (
              <div key={e.id} className={clsx(
                'flex items-start gap-3 p-3 rounded-lg border',
                e.severity === 'critical' ? 'bg-red-500/5 border-red-500/20' :
                e.severity === 'error'    ? 'bg-red-500/5 border-red-500/10' :
                e.severity === 'warning'  ? 'bg-amber-500/5 border-amber-500/15' :
                'bg-white/[0.02] border-white/[0.06]'
              )}>
                <span className={SEVERITY_STYLES[e.severity] ?? 'badge'}>{e.severity}</span>
                <div className="flex-1 min-w-0">
                  <div className="text-sm text-white font-medium truncate">{e.message}</div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    {e.service && <span className="mr-2 text-slate-400">{e.service}</span>}
                    {e.endpoint && <span className="mr-2 font-mono">{e.endpoint}</span>}
                    {e.event_type}
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  <div className="text-[11px] text-slate-500">{format(new Date(e.created_at), 'MMM d, HH:mm')}</div>
                  {!e.resolved && <span className="badge-red text-[9px] mt-1 block">Unresolved</span>}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
