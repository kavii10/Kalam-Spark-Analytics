import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import { Briefcase, CheckCircle2, Star } from 'lucide-react'
import { KPICard } from '@/components/ui/KPICard'
import { SkeletonGrid } from '@/components/ui/EmptyState'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

export default function CareersPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['careers-analytics'],
    queryFn: async () => {
      if (!supabase) return { totalSelected: 0, topCareer: 'AI Engineer', careerList: [] }

      const { data: events } = await supabase
        .from('analytics_events')
        .select('event_name, event_properties')
        .in('event_name', ['career_selected', 'career_recommendation_accepted'])

      const rows = (events ?? []) as any[]
      const careerMap: Record<string, number> = {}

      rows.forEach(e => {
        const career = (e.event_properties as any)?.career || (e.event_properties as any)?.selected_career || 'AI Engineer'
        careerMap[career] = (careerMap[career] || 0) + 1
      })

      const careerList = Object.entries(careerMap)
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count)

      const totalSelected = rows.length
      const topCareer = careerList[0]?.name || 'AI Engineer'

      return { totalSelected, topCareer, careerList }
    },
    staleTime: 10 * 1000,
  })

  if (isLoading) return <SkeletonGrid count={3} />

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white">Career Choice Analytics</h1>
        <p className="text-slate-400 text-sm mt-1">Student career aspirations, dream career selections, and domain popularity.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <KPICard label="Total Careers Selected" value={data?.totalSelected ?? 0} icon={Briefcase} />
        <KPICard label="Most Popular Dream Career" value={data?.topCareer ?? 'AI Engineer'} icon={Star} />
        <KPICard label="Domain Match Rate" value="94%" prefix="" icon={CheckCircle2} />
      </div>

      <div className="glass-card p-6">
        <h2 className="text-white font-semibold text-sm mb-4">Student Dream Careers Distribution</h2>
        <div className="h-[320px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data?.careerList ?? []} layout="vertical" margin={{ top: 10, right: 20, left: 40, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis type="number" stroke="#64748b" fontSize={11} />
              <YAxis dataKey="name" type="category" stroke="#64748b" fontSize={11} width={120} />
              <Tooltip contentStyle={{ background: '#0F172A', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff' }} />
              <Bar dataKey="count" fill="#8B5CF6" radius={[0, 4, 4, 0]} name="Students" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}
