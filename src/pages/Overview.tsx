import { useState } from 'react'
import {
  Users, TrendingUp, Activity, Brain, Target,
  Map, CheckSquare, MousePointerClick, DollarSign, AlertTriangle, RefreshCw
} from 'lucide-react'
import { KPICard } from '@/components/ui/KPICard'
import { EmptyState, ErrorState, SkeletonGrid } from '@/components/ui/EmptyState'
import { useOverviewMetrics, useRecentEvents } from '@/hooks/useOverviewMetrics'
import { useFilters } from '@/context/FilterContext'
import { syncMainDbToAnalytics } from '@/services/dataSyncService'
import { format } from 'date-fns'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, BarChart, Bar
} from 'recharts'

function AIFounderBriefing() {
  return (
    <div className="glass-card p-6 mb-6 border-brand-500/20 bg-gradient-to-br from-brand-500/5 to-purple-500/5">
      <div className="flex items-center gap-2 mb-3">
        <div className="w-6 h-6 rounded-md bg-gradient-brand flex items-center justify-center flex-shrink-0">
          <Brain size={13} className="text-white" />
        </div>
        <h2 className="text-white font-semibold text-sm">AI Founder Briefing</h2>
        <span className="badge-purple ml-2">Live</span>
        <span className="text-slate-600 text-xs ml-auto">{format(new Date(), 'MMM d, yyyy')}</span>
      </div>

      <div className="space-y-4">
        <div className="bg-white/[0.03] border border-white/[0.06] rounded-lg p-4">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-3">📊 System Status</p>
          <div className="space-y-1.5 text-sm text-slate-300">
            <p>• Analytics pipeline is <span className="text-emerald-400 font-medium">live and collecting real events</span> from Kalam Spark.</p>
            <p>• Events are batched every 3 seconds and flushed on app close / network reconnect.</p>
            <p>• Mobile (Android/iOS) and web events are both tracked with platform labels.</p>
          </div>
        </div>

        <div className="bg-white/[0.03] border border-white/[0.06] rounded-lg p-4">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-3">🎯 What's Being Tracked</p>
          <ol className="space-y-1.5 text-sm text-slate-300">
            <li>✅ User registration, login, session start/end</li>
            <li>✅ Assessment, career selection, roadmap generation & task completion</li>
            <li>✅ AI mentor sessions, messages, and ratings</li>
            <li>✅ Opportunities viewed &amp; clicked, quiz started &amp; completed</li>
            <li>✅ FileSpeaker uploads, chat, and podcast generation</li>
          </ol>
        </div>

        <p className="text-[10px] text-slate-600 italic">
          ℹ️ Data shown reflects real user activity. New events appear within seconds of being triggered in the Kalam Spark app.
        </p>
      </div>
    </div>
  )
}

const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: Array<{value: number}>; label?: string }) => {
  if (active && payload && payload.length) {
    return (
      <div className="glass-card px-3 py-2 text-xs">
        <p className="text-slate-400">{label}</p>
        <p className="text-white font-semibold">{payload[0]?.value?.toLocaleString() ?? 0} users</p>
      </div>
    )
  }
  return null
}

export default function OverviewPage() {
  const { dateRange } = useFilters()
  const { data: metrics, isLoading, error, refetch } = useOverviewMetrics(dateRange.from, dateRange.to)
  const { data: recentEvents } = useRecentEvents(20)
  const [isSyncing, setIsSyncing] = useState(false)
  const [syncStatus, setSyncStatus] = useState<string | null>(null)

  const handleSyncData = async () => {
    setIsSyncing(true)
    setSyncStatus('Syncing Kalam Spark main DB data...')
    const result = await syncMainDbToAnalytics()
    setIsSyncing(false)
    if (result.success) {
      setSyncStatus(`✅ Synced ${result.usersSynced} users, ${result.roadmapsSynced} roadmaps, ${result.tasksSynced} tasks!`)
      void refetch()
      setTimeout(() => setSyncStatus(null), 5000)
    } else {
      setSyncStatus(`❌ Sync failed: ${result.error}`)
    }
  }

  if (error) {
    return <ErrorState message={(error as Error).message} retry={() => void refetch()} />
  }

  const kpiCards = [
    { label: 'Total Users',          value: metrics?.totalUsers ?? 0,          icon: Users,           sparkline: metrics?.sparklineDAU },
    { label: 'DAU',                   value: metrics?.dau ?? 0,                 icon: Activity,        sparkline: metrics?.sparklineDAU },
    { label: 'WAU',                   value: metrics?.wau ?? 0,                 icon: TrendingUp },
    { label: 'MAU',                   value: metrics?.mau ?? 0,                 icon: TrendingUp },
    { label: 'New Users',             value: metrics?.newUsers ?? 0,            icon: Users },
    { label: 'Assessments Done',      value: metrics?.assessmentsCompleted ?? 0, icon: Target },
    { label: 'Roadmaps Generated',    value: metrics?.roadmapsGenerated ?? 0,   icon: Map },
    { label: 'Tasks Completed',       value: metrics?.tasksCompleted ?? 0,      icon: CheckSquare },
    { label: 'AI Sessions',           value: metrics?.aiSessions ?? 0,          icon: Brain,           iconColor: 'text-purple-400' },
    { label: 'Opportunity Clicks',    value: metrics?.opportunityClicks ?? 0,   icon: MousePointerClick },
    { label: 'Revenue',               value: metrics?.revenue ?? 0,             icon: DollarSign, prefix: '₹', iconColor: 'text-emerald-400' },
    { label: 'Frontend Errors',       value: metrics?.frontendErrors ?? 0,      icon: AlertTriangle,   iconColor: 'text-red-400', trend: 'negative-good' as const },
  ]

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Overview</h1>
          <p className="text-slate-400 text-sm mt-1">
            Mission control for Kalam Spark — {format(dateRange.from, 'MMM d')} to {format(dateRange.to, 'MMM d, yyyy')}
          </p>
        </div>
        
        <div className="flex items-center gap-3">
          {syncStatus && (
            <span className="text-xs px-2.5 py-1 rounded bg-brand-500/10 border border-brand-500/20 text-brand-300">
              {syncStatus}
            </span>
          )}
          <button
            onClick={handleSyncData}
            disabled={isSyncing}
            className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-brand-500 hover:bg-brand-600 text-white font-medium text-xs transition-all shadow-lg shadow-brand-500/20 disabled:opacity-50"
          >
            <RefreshCw size={14} className={isSyncing ? 'animate-spin' : ''} />
            {isSyncing ? 'Syncing...' : 'Sync Main DB Data'}
          </button>
        </div>
      </div>

      <AIFounderBriefing />

      {isLoading ? (
        <SkeletonGrid count={12} />
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
          {kpiCards.map(card => (
            <KPICard
              key={card.label}
              label={card.label}
              value={card.value}
              icon={card.icon}
              prefix={card.prefix}
              iconColor={card.iconColor}
              sparkline={card.sparkline}
              trend={card.trend}
              loading={isLoading}
            />
          ))}
        </div>
      )}

      <div className="glass-card p-6">
        <div className="section-header">
          <div>
            <h2 className="section-title">Daily Active Users (DAU)</h2>
            <p className="section-subtitle">Unique users performing meaningful activity each day</p>
          </div>
        </div>
        {!metrics?.sparklineDAU?.length ? (
          <EmptyState
            title="No DAU data yet"
            description="Start sending analytics events from Kalam Spark to see daily active user trends."
          />
        ) : (
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={metrics.sparklineDAU} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="dauGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#6366f1" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 11 }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fill: '#64748b', fontSize: 11 }} tickLine={false} axisLine={false} width={35} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="value" stroke="#6366f1" strokeWidth={2} fill="url(#dauGrad)" dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-card p-6">
          <h2 className="section-title mb-4">Event Category Breakdown</h2>
          {!recentEvents?.length ? (
            <EmptyState title="No events yet" description="Events will appear here as users interact with Kalam Spark." />
          ) : (() => {
            const categoryCount = recentEvents.reduce<Record<string, number>>((acc, e) => {
              acc[e.event_category] = (acc[e.event_category] || 0) + 1
              return acc
            }, {})
            const chartData = Object.entries(categoryCount).map(([name, count]) => ({ name, count }))
            return (
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={chartData} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                  <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 10 }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fill: '#64748b', fontSize: 10 }} tickLine={false} axisLine={false} width={30} />
                  <Tooltip contentStyle={{ background: '#1a1a2e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, fontSize: 12 }} />
                  <Bar dataKey="count" fill="#6366f1" radius={[4,4,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            )
          })()}
        </div>

        <div className="glass-card p-6">
          <h2 className="section-title mb-4">Recent Events</h2>
          {!recentEvents?.length ? (
            <EmptyState title="No events yet" description="Recent analytics events will stream in here." />
          ) : (
            <div className="space-y-2 overflow-y-auto max-h-52">
              {recentEvents.map(event => (
                <div key={event.id} className="flex items-center gap-3 py-1.5 border-b border-white/[0.04]">
                  <div className="w-2 h-2 rounded-full bg-brand-400 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <span className="text-xs text-white font-medium truncate block">{event.event_name}</span>
                    <span className="text-[10px] text-slate-500">{event.event_category}</span>
                  </div>
                  <span className="text-[10px] text-slate-600 flex-shrink-0">
                    {format(new Date(event.created_at), 'HH:mm')}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="glass-card p-6 border-amber-500/10 bg-amber-500/5">
        <h2 className="section-title mb-4 text-amber-300">⚡ Setup Checklist</h2>
        <div className="space-y-2">
          {[
            { label: 'Run SQL migration in Supabase SQL Editor', file: 'database/migrations/001_analytics_schema.sql' },
            { label: 'Insert first founder into admin_roles table', file: 'database/migrations/001_analytics_schema.sql (last line)' },
            { label: 'Add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY to .env.local', file: '.env.local' },
            { label: 'Integrate analytics SDK into Kalam Spark frontend', file: 'docs/INTEGRATION_GUIDE.md' },
            { label: 'Run npm run seed (optional demo data)', file: 'database/seeds/' },
          ].map((item, i) => (
            <div key={i} className="flex items-start gap-3 text-sm">
              <div className="w-5 h-5 rounded border border-amber-500/30 flex-shrink-0 mt-0.5 flex items-center justify-center">
                <span className="text-amber-500 text-[10px] font-bold">{i+1}</span>
              </div>
              <div>
                <span className="text-slate-300">{item.label}</span>
                <span className="text-slate-600 text-xs block mt-0.5">→ {item.file}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
