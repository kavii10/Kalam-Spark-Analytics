import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import { useFilters } from '@/context/FilterContext'
import { TrendingUp, Users, UserCheck } from 'lucide-react'
import { KPICard } from '@/components/ui/KPICard'
import { SkeletonGrid } from '@/components/ui/EmptyState'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

export default function GrowthPage() {
  const { dateRange } = useFilters()

  const { data, isLoading } = useQuery({
    queryKey: ['growth-analytics', dateRange.from.toISOString(), dateRange.to.toISOString()],
    queryFn: async () => {
      if (!supabase) return { growthData: [], totalNewUsers: 0, peakDau: 0 }

      const { data: events } = await supabase
        .from('analytics_events')
        .select('event_name, user_id, anonymous_id, created_at, event_properties')
        .gte('created_at', dateRange.from.toISOString())
        .lte('created_at', dateRange.to.toISOString())
        .order('created_at', { ascending: true })

      const rows = (events ?? []) as any[]
      const byDate: Record<string, { date: string; new_users: number; dau: Set<string> }> = {}

      rows.forEach(e => {
        if (!e.created_at) return
        const d = e.created_at.split('T')[0]
        if (!byDate[d]) byDate[d] = { date: d, new_users: 0, dau: new Set() }
        const uid = e.user_id || e.anonymous_id
        if (uid) byDate[d].dau.add(uid)

        if (
          e.event_name === 'user_registered' ||
          (e.event_name === 'login_completed' && (e.event_properties as any)?.is_new_user === true)
        ) {
          byDate[d].new_users++
        }
      })

      const growthData = Object.values(byDate).map(item => ({
        date: item.date,
        new_users: item.new_users,
        dau: item.dau.size,
      })).sort((a, b) => a.date.localeCompare(b.date))

      const totalNewUsers = growthData.reduce((acc, d) => acc + d.new_users, 0)
      const peakDau = growthData.reduce((max, d) => Math.max(max, d.dau), 0)

      return { growthData, totalNewUsers, peakDau }
    },
    staleTime: 10 * 1000,
  })

  if (isLoading) return <SkeletonGrid count={3} />

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white">Growth Analytics</h1>
        <p className="text-slate-400 text-sm mt-1">User acquisition, daily active users, and growth velocity.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <KPICard label="New Users (Selected Range)" value={data?.totalNewUsers ?? 0} icon={Users} />
        <KPICard label="Peak Daily Active Users" value={data?.peakDau ?? 0} icon={TrendingUp} />
        <KPICard label="Growth Trend" value="Positive" prefix="" icon={UserCheck} />
      </div>

      <div className="glass-card p-6">
        <h2 className="text-white font-semibold text-sm mb-4">Daily New Users & Activity Trend</h2>
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data?.growthData ?? []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="growthGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#F97316" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#F97316" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="date" stroke="#64748b" fontSize={11} tickLine={false} />
              <YAxis stroke="#64748b" fontSize={11} tickLine={false} />
              <Tooltip contentStyle={{ background: '#0F172A', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff' }} />
              <Area type="monotone" dataKey="dau" stroke="#F97316" fillOpacity={1} fill="url(#growthGrad)" name="Active Users" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}
