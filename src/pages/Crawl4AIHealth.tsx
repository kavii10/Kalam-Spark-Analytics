import { useCrawlHealth } from '@/hooks/useAnalytics'
import { EmptyState, ErrorState } from '@/components/ui/EmptyState'
import { CheckCircle, XCircle, AlertCircle, Clock } from 'lucide-react'
import { format } from 'date-fns'
import { clsx } from 'clsx'

function StatusIcon({ status }: { status: string }) {
  if (status === 'success') return <CheckCircle size={14} className="text-emerald-400" />
  if (status === 'failed')  return <XCircle     size={14} className="text-red-400" />
  return <AlertCircle size={14} className="text-amber-400" />
}

export default function Crawl4AIHealthPage() {
  const { data, isLoading, error, refetch } = useCrawlHealth()
  if (error) return <ErrorState message={(error as Error).message} retry={() => void refetch()} />

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white">Crawl4AI Health</h1>
        <p className="text-slate-400 text-sm mt-1">Source-level health, freshness, and crawl success rates for Opportunity Radar.</p>
      </div>

      {isLoading ? (
        <div className="space-y-2">{[1,2,3,4].map(i=><div key={i} className="skeleton-shimmer h-14 rounded-xl" />)}</div>
      ) : !data?.length ? (
        <EmptyState
          title="No crawl data yet"
          description="Crawl health metrics will appear once Crawl4AI jobs start logging to the crawl_health table."
          action={<p className="text-xs text-slate-500">Insert crawl records with: INSERT INTO crawl_health (source_name, crawl_status, ...)</p>}
        />
      ) : (
        <div className="glass-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="analytics-table">
              <thead>
                <tr>
                  <th>Source</th>
                  <th>Category</th>
                  <th>Total Crawls</th>
                  <th>Success Rate</th>
                  <th>Records</th>
                  <th>Last Success</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {(data as Array<Record<string, unknown>>).map((source) => {
                  const successRate = (source.success_rate_pct as number | null) ?? 0
                  return (
                    <tr key={source.source_name as string}>
                      <td className="font-medium text-white">{source.source_name as string}</td>
                      <td><span className="badge-blue">{(source.source_category as string) ?? 'unknown'}</span></td>
                      <td>{source.total_crawls as number}</td>
                      <td>
                        <div className="flex items-center gap-2">
                          <div className="w-16 bg-white/[0.08] rounded-full h-1.5">
                            <div
                              className={clsx('h-full rounded-full', successRate > 80 ? 'bg-emerald-500' : successRate > 50 ? 'bg-amber-500' : 'bg-red-500')}
                              style={{ width: `${successRate}%` }}
                            />
                          </div>
                          <span className={clsx('text-xs font-medium', successRate > 80 ? 'text-emerald-400' : successRate > 50 ? 'text-amber-400' : 'text-red-400')}>
                            {successRate}%
                          </span>
                        </div>
                      </td>
                      <td>{(source.total_records as number | null)?.toLocaleString() ?? '—'}</td>
                      <td>
                        {source.last_successful_crawl ? (
                          <span className="flex items-center gap-1.5 text-xs">
                            <Clock size={11} className="text-slate-500" />
                            {format(new Date(source.last_successful_crawl as string), 'MMM d, HH:mm')}
                          </span>
                        ) : (
                          <span className="text-red-400 text-xs">Never</span>
                        )}
                      </td>
                      <td>
                        <StatusIcon status={successRate > 80 ? 'success' : successRate > 50 ? 'partial' : 'failed'} />
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="glass-card p-5 border-amber-500/10 bg-amber-500/5">
        <p className="text-xs font-semibold text-amber-300 mb-2">⚠️ Staleness Alerts</p>
        <p className="text-sm text-slate-400">Sources that haven't been crawled in 24+ hours will trigger a staleness alert. Configure thresholds in the Alerts page.</p>
      </div>
    </div>
  )
}
