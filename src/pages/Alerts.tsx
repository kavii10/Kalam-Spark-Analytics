import { useAlerts } from '@/hooks/useAnalytics'
import { EmptyState, ErrorState } from '@/components/ui/EmptyState'
import { Bell, CheckCircle, AlertTriangle, XCircle } from 'lucide-react'
import { format } from 'date-fns'
import { clsx } from 'clsx'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/context/AuthContext'

const DEFAULT_ALERTS = [
  { name: 'DAU Drop >20%',           metric: 'dau',            condition: 'drops_by_pct', threshold: 20, window_hours: 24 },
  { name: 'D7 Retention Drop >10%',  metric: 'retention_d7',  condition: 'drops_by_pct', threshold: 10, window_hours: 168 },
  { name: 'AI Error Rate >5%',        metric: 'ai_error_rate', condition: 'exceeds',      threshold: 5,  window_hours: 1 },
  { name: 'Crawl Failure >20%',       metric: 'crawl_failure', condition: 'exceeds',      threshold: 20, window_hours: 24 },
  { name: 'Revenue Drop >15%',        metric: 'revenue',       condition: 'drops_by_pct', threshold: 15, window_hours: 24 },
]

export default function AlertsPage() {
  const { data: alertHistory, isLoading, error, refetch } = useAlerts()
  const { canAccess } = useAuth()
  if (error) return <ErrorState message={(error as Error).message} retry={() => void refetch()} />

  const unacked  = alertHistory?.filter(a => !a.acknowledged).length ?? 0
  const critical = alertHistory?.filter(a => a.severity === 'critical').length ?? 0

  async function seedDefaultAlerts() {
    if (!supabase || !canAccess('admin')) return
    await supabase.from('alert_configurations').insert(
      DEFAULT_ALERTS.map(a => ({ ...a, channels: ['dashboard'] })) as any
    )
    void refetch()
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Alerts</h1>
          <p className="text-slate-400 text-sm mt-1">Automated anomaly detection and threshold-based alerts.</p>
        </div>
        {canAccess('admin') && (
          <button onClick={() => void seedDefaultAlerts()} className="btn-ghost text-xs">
            + Seed Default Alerts
          </button>
        )}
      </div>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-4">
        <div className="glass-card p-4 text-center">
          <div className="text-2xl font-bold text-red-400">{unacked}</div>
          <div className="text-xs text-slate-400 mt-1">Unacknowledged</div>
        </div>
        <div className="glass-card p-4 text-center">
          <div className="text-2xl font-bold text-amber-400">{critical}</div>
          <div className="text-xs text-slate-400 mt-1">Critical</div>
        </div>
        <div className="glass-card p-4 text-center">
          <div className="text-2xl font-bold text-white">{alertHistory?.length ?? 0}</div>
          <div className="text-xs text-slate-400 mt-1">Total Triggered</div>
        </div>
      </div>

      {/* Configured alerts info */}
      <div className="glass-card p-5">
        <h2 className="section-title mb-3">Default Alert Templates</h2>
        <div className="space-y-2">
          {DEFAULT_ALERTS.map(alert => (
            <div key={alert.name} className="flex items-center gap-3 py-2 border-b border-white/[0.04]">
              <Bell size={14} className="text-brand-400 flex-shrink-0" />
              <div className="flex-1">
                <span className="text-sm text-white">{alert.name}</span>
                <span className="text-xs text-slate-500 ml-2">— {alert.window_hours}h window</span>
              </div>
              <span className="badge-purple text-xs">{alert.condition} {alert.threshold}{'%'}</span>
            </div>
          ))}
        </div>
        <p className="text-[11px] text-slate-600 mt-3">Click "Seed Default Alerts" to create these in the database.</p>
      </div>

      {/* Alert history */}
      <div className="glass-card p-6">
        <h2 className="section-title mb-4">Alert History</h2>
        {isLoading ? (
          <div className="space-y-2">{[1,2,3].map(i=><div key={i} className="skeleton-shimmer h-12 rounded" />)}</div>
        ) : !alertHistory?.length ? (
          <EmptyState icon={Bell} title="No alerts triggered yet"
            description="Alerts will appear here when thresholds are breached. Configure alert rules and ensure daily_metrics is being populated." />
        ) : (
          <div className="space-y-2">
            {alertHistory.map(a => (
              <div key={a.id} className={clsx(
                'flex items-center gap-3 p-3 rounded-lg border transition-all',
                a.severity === 'critical' ? 'bg-red-500/5 border-red-500/20' :
                a.severity === 'warning'  ? 'bg-amber-500/5 border-amber-500/15' :
                'bg-white/[0.02] border-white/[0.06]'
              )}>
                {a.acknowledged ? <CheckCircle size={14} className="text-emerald-400 flex-shrink-0" /> :
                 a.severity === 'critical' ? <XCircle size={14} className="text-red-400 flex-shrink-0" /> :
                 <AlertTriangle size={14} className="text-amber-400 flex-shrink-0" />}
                <div className="flex-1 min-w-0">
                  <span className="text-sm text-white">{a.message}</span>
                  {a.deviation_pct !== null && (
                    <span className="text-xs text-slate-500 ml-2">
                      {a.deviation_pct > 0 ? '+' : ''}{a.deviation_pct?.toFixed(1)}% deviation
                    </span>
                  )}
                </div>
                <div className="text-right flex-shrink-0">
                  <div className="text-[11px] text-slate-500">{format(new Date(a.triggered_at), 'MMM d, HH:mm')}</div>
                  {a.acknowledged && <span className="text-[10px] text-emerald-500">Acknowledged</span>}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
