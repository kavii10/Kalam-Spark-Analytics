import { useFeedback } from '@/hooks/useAnalytics'
import { EmptyState, ErrorState } from '@/components/ui/EmptyState'
import { MessageSquare, Star } from 'lucide-react'
import { format } from 'date-fns'
import { clsx } from 'clsx'
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts'

export default function FeedbackPage() {
  const { data, isLoading, error, refetch } = useFeedback(200)
  if (error) return <ErrorState message={(error as Error).message} retry={() => void refetch()} />

  const positive = data?.filter(f=>f.sentiment==='positive').length??0
  const neutral  = data?.filter(f=>f.sentiment==='neutral').length??0
  const negative = data?.filter(f=>f.sentiment==='negative').length??0
  const nps      = data?.filter(f=>f.feedback_type==='nps')
  const avgNPS   = nps?.length ? Math.round(nps.reduce((s,f)=>s+(f.rating??0),0)/nps.length*10)/10 : null

  const sentimentData = [
    { name: 'Positive', value: positive },
    { name: 'Neutral',  value: neutral },
    { name: 'Negative', value: negative },
  ]

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white">Feedback Intelligence</h1>
        <p className="text-slate-400 text-sm mt-1">User feedback, NPS scores, and feature ratings.</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-card p-4 text-center">
          <div className="text-2xl font-bold text-white">{data?.length??0}</div>
          <div className="text-xs text-slate-400 mt-1">Total Feedback</div>
        </div>
        <div className="glass-card p-4 text-center">
          <div className="text-2xl font-bold text-emerald-400">{avgNPS ?? '—'}</div>
          <div className="text-xs text-slate-400 mt-1">Avg NPS Score</div>
        </div>
        <div className="glass-card p-4 text-center">
          <div className="text-2xl font-bold text-emerald-400">{positive}</div>
          <div className="text-xs text-slate-400 mt-1">Positive</div>
        </div>
        <div className="glass-card p-4 text-center">
          <div className="text-2xl font-bold text-red-400">{negative}</div>
          <div className="text-xs text-slate-400 mt-1">Negative</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-card p-6">
          <h2 className="section-title mb-4">Sentiment Distribution</h2>
          {!data?.length ? (
            <EmptyState icon={MessageSquare} title="No feedback yet" description="Feedback will appear once users submit ratings." />
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={sentimentData} cx="50%" cy="50%" outerRadius={70} dataKey="value">
                  {['#10b981','#64748b','#ef4444'].map((c,i)=><Cell key={i} fill={c} />)}
                </Pie>
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Tooltip contentStyle={{ background: '#1a1a2e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8 }} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="glass-card p-6">
          <h2 className="section-title mb-4">Recent Feedback</h2>
          {isLoading ? (
            <div className="space-y-2">{[1,2,3].map(i=><div key={i} className="skeleton-shimmer h-12 rounded" />)}</div>
          ) : !data?.length ? (
            <EmptyState icon={MessageSquare} title="No feedback yet" />
          ) : (
            <div className="space-y-3 max-h-64 overflow-y-auto">
              {data.slice(0,20).map(f => (
                <div key={f.id} className="py-2 border-b border-white/[0.04]">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="badge-purple text-[10px]">{f.feedback_type}</span>
                    {f.rating && (
                      <div className="flex items-center gap-0.5">
                        {Array.from({length: Math.min(f.rating,10)}).map((_,i)=>(
                          <Star key={i} size={10} className={clsx(i < f.rating!/2 ? 'text-amber-400 fill-amber-400' : 'text-slate-600')} />
                        ))}
                        <span className="text-xs text-slate-400 ml-1">{f.rating}/10</span>
                      </div>
                    )}
                    <span className="ml-auto text-[10px] text-slate-600">{format(new Date(f.created_at),'MMM d')}</span>
                  </div>
                  {f.message && <p className="text-sm text-slate-400 truncate">{f.message}</p>}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
