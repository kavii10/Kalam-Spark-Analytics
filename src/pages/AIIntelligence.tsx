import { useAIUsage } from '@/hooks/useAnalytics'
import { useFilters } from '@/context/FilterContext'
import { EmptyState, ErrorState, SkeletonGrid } from '@/components/ui/EmptyState'
import { KPICard } from '@/components/ui/KPICard'
import { Brain, ThumbsUp, ThumbsDown, Zap, DollarSign } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts'

export default function AIIntelligencePage() {
  const { dateRange } = useFilters()
  const { data, isLoading, error, refetch } = useAIUsage(dateRange.from, dateRange.to)
  if (error) return <ErrorState message={(error as Error).message} retry={() => void refetch()} />

  const totalRequests    = data?.length ?? 0
  const helpfulCount     = data?.filter(r => r.is_helpful === true).length ?? 0
  const notHelpfulCount  = data?.filter(r => r.is_helpful === false).length ?? 0
  const errorCount       = data?.filter(r => r.had_error).length ?? 0
  const totalCost        = data?.reduce((s, r) => s + (r.estimated_cost_usd ?? 0), 0) ?? 0
  const avgLatency       = data?.length
    ? Math.round(data.reduce((s,r)=>s+(r.latency_ms??0),0)/data.length)
    : 0

  const helpfulRate = totalRequests > 0 ? Math.round((helpfulCount / (helpfulCount + notHelpfulCount || 1)) * 100) : 0

  const byFeature = data?.reduce<Record<string,number>>((acc,r) => {
    acc[r.feature] = (acc[r.feature]||0)+1; return acc
  }, {}) ?? {}
  const featureData = Object.entries(byFeature).map(([name,count])=>({name,count}))

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white">AI Intelligence</h1>
        <p className="text-slate-400 text-sm mt-1">AI Mentor usage, quality, costs, and performance metrics.</p>
      </div>

      {isLoading ? <SkeletonGrid count={6} /> : (
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          <KPICard label="AI Requests"     value={totalRequests}   icon={Brain}     />
          <KPICard label="Helpful Rate"    value={helpfulRate}     suffix="%"       icon={ThumbsUp}  iconColor="text-emerald-400" />
          <KPICard label="Not Helpful"     value={notHelpfulCount} icon={ThumbsDown} iconColor="text-red-400" trend="negative-good" />
          <KPICard label="Errors"          value={errorCount}      icon={Zap}        iconColor="text-red-400" trend="negative-good" />
          <KPICard label="Avg Latency"     value={avgLatency}      suffix="ms"      icon={Zap} />
          <KPICard label="Est. Cost"       value={totalCost.toFixed(4)} prefix="$" icon={DollarSign} iconColor="text-emerald-400" trend="negative-bad" />
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-card p-6">
          <h2 className="section-title mb-4">Usage by Feature</h2>
          {!featureData.length ? (
            <EmptyState title="No AI data" description="AI usage metrics will appear once events are tracked." />
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={featureData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 11 }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fill: '#64748b', fontSize: 11 }} tickLine={false} axisLine={false} width={30} />
                <Tooltip contentStyle={{ background: '#1a1a2e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, fontSize: 12 }} />
                <Bar dataKey="count" fill="#8b5cf6" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="glass-card p-6">
          <h2 className="section-title mb-4">Response Quality</h2>
          {!totalRequests ? (
            <EmptyState title="No quality data" description="Rate AI responses to populate this chart." />
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={[
                    { name: 'Helpful', value: helpfulCount },
                    { name: 'Not Helpful', value: notHelpfulCount },
                    { name: 'Unrated', value: totalRequests - helpfulCount - notHelpfulCount },
                  ]}
                  cx="50%" cy="50%" outerRadius={80} dataKey="value"
                >
                  {[0,1,2].map(i => <Cell key={i} fill={['#10b981','#ef4444','#475569'][i]} />)}
                </Pie>
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Tooltip contentStyle={{ background: '#1a1a2e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      <div className="glass-card p-6">
        <h2 className="section-title mb-4">Provider Breakdown</h2>
        {!data?.length ? (
          <EmptyState title="No provider data" description="AI provider tracking requires estimated_cost_usd and provider fields in ai_usage_metrics." />
        ) : (
          <div className="overflow-x-auto">
            <table className="analytics-table">
              <thead>
                <tr><th>Provider</th><th>Model</th><th>Requests</th><th>Input Tokens</th><th>Output Tokens</th><th>Avg Latency</th><th>Est. Cost</th><th>Error Rate</th></tr>
              </thead>
              <tbody>
                {(() => {
                  const byProvider = data.reduce<Record<string,typeof data>>((acc,r)=>{
                    const key = `${r.provider??'unknown'}::${r.model??'unknown'}`
                    if(!acc[key]) acc[key]=[]; acc[key].push(r); return acc
                  },{})
                  return Object.entries(byProvider).map(([key, rows])=>{
                    const [provider,model]=key.split('::')
                    return (
                      <tr key={key}>
                        <td className="font-medium text-white capitalize">{provider}</td>
                        <td className="font-mono text-xs">{model}</td>
                        <td>{rows.length}</td>
                        <td>{rows.reduce((s,r)=>s+(r.input_tokens??0),0).toLocaleString()}</td>
                        <td>{rows.reduce((s,r)=>s+(r.output_tokens??0),0).toLocaleString()}</td>
                        <td>{Math.round(rows.reduce((s,r)=>s+(r.latency_ms??0),0)/rows.length)}ms</td>
                        <td>${rows.reduce((s,r)=>s+(r.estimated_cost_usd??0),0).toFixed(4)}</td>
                        <td>{Math.round(rows.filter(r=>r.had_error).length/rows.length*100)}%</td>
                      </tr>
                    )
                  })
                })()}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
