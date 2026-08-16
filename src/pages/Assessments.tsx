import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import { useFilters } from '@/context/FilterContext'
import { ClipboardList, CheckCircle, TrendingUp, HelpCircle } from 'lucide-react'
import { KPICard } from '@/components/ui/KPICard'
import { SkeletonGrid } from '@/components/ui/EmptyState'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

export default function AssessmentsPage() {
  const { dateRange } = useFilters()

  const { data, isLoading } = useQuery({
    queryKey: ['assessments-analytics', dateRange.from.toISOString(), dateRange.to.toISOString()],
    queryFn: async () => {
      if (!supabase) return { started: 0, completed: 0, accepted: 0, completionRate: 0, byCareer: [] }

      const { data: events } = await supabase
        .from('analytics_events')
        .select('event_name, event_properties, created_at')
        .in('event_name', ['assessment_started', 'assessment_completed', 'career_recommendation_accepted', 'career_selected'])

      const rows = (events ?? []) as any[]
      const started = rows.filter(e => e.event_name === 'assessment_started').length
      const completed = rows.filter(e => e.event_name === 'assessment_completed').length
      const accepted = rows.filter(e => e.event_name === 'career_recommendation_accepted' || e.event_name === 'career_selected').length
      const completionRate = started > 0 ? Math.round((completed / started) * 100) : 100

      // Group accepted recommendations by career
      const careerMap: Record<string, number> = {}
      rows.forEach(e => {
        if (e.event_name === 'career_selected' || e.event_name === 'career_recommendation_accepted') {
          const career = (e.event_properties as any)?.career || (e.event_properties as any)?.selected_career || 'AI Engineer'
          careerMap[career] = (careerMap[career] || 0) + 1
        }
      })

      const byCareer = Object.entries(careerMap)
        .map(([career, count]) => ({ career, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 8)

      return { started, completed, accepted, completionRate, byCareer }
    },
    staleTime: 10 * 1000,
  })

  if (isLoading) return <SkeletonGrid count={4} />

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white">Assessment Analytics</h1>
        <p className="text-slate-400 text-sm mt-1">Dream discovery assessments, career match rates, and completion funnels.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard label="Assessments Started" value={data?.started ?? 0} icon={ClipboardList} />
        <KPICard label="Assessments Completed" value={data?.completed ?? 0} icon={CheckCircle} />
        <KPICard label="Career Matches Accepted" value={data?.accepted ?? 0} icon={TrendingUp} />
        <KPICard label="Completion Rate" value={data?.completionRate ?? 0} prefix="" icon={HelpCircle} />
      </div>

      {/* Top Careers Selected from Assessment */}
      <div className="glass-card p-6">
        <h2 className="text-white font-semibold text-sm mb-4">Top Career Choices Selected via Assessment</h2>
        <div className="h-[280px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data?.byCareer ?? []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="career" stroke="#64748b" fontSize={11} tickLine={false} />
              <YAxis stroke="#64748b" fontSize={11} tickLine={false} />
              <Tooltip contentStyle={{ background: '#0F172A', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff' }} />
              <Bar dataKey="count" fill="#F97316" radius={[4, 4, 0, 0]} name="Users Selected" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}
