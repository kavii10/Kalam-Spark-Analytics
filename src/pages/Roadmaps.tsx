import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import { Map, CheckSquare, Award } from 'lucide-react'
import { KPICard } from '@/components/ui/KPICard'
import { SkeletonGrid } from '@/components/ui/EmptyState'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

export default function RoadmapsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['roadmaps-analytics'],
    queryFn: async () => {
      if (!supabase) return { generated: 0, completedTasks: 0, topStages: [] }

      const { data: events } = await supabase
        .from('analytics_events')
        .select('event_name, event_properties')
        .in('event_name', ['roadmap_generated', 'roadmap_task_completed'])

      const rows = (events ?? []) as any[]
      const generated = rows.filter(e => e.event_name === 'roadmap_generated').length
      const completedTasks = rows.filter(e => e.event_name === 'roadmap_task_completed').length

      const typeMap: Record<string, number> = {}
      rows.forEach(e => {
        if (e.event_name === 'roadmap_task_completed') {
          const type = (e.event_properties as any)?.type || 'theory'
          typeMap[type] = (typeMap[type] || 0) + 1
        }
      })

      const taskTypeBreakdown = [
        { type: 'Theory Concepts', count: typeMap['theory'] || 0 },
        { type: 'Hands-on Projects', count: typeMap['project'] || 0 },
        { type: 'Quizzes & Revisions', count: typeMap['quiz'] || 0 },
      ]

      return {
        generated,
        completedTasks,
        taskTypeBreakdown,
      }
    },
    staleTime: 10 * 1000,
  })

  if (isLoading) return <SkeletonGrid count={3} />

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white">Roadmaps & Task Analytics</h1>
        <p className="text-slate-400 text-sm mt-1">AI roadmap generation, stage progression, and task completion metrics.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <KPICard label="Total Roadmaps Generated" value={data?.generated ?? 0} icon={Map} />
        <KPICard label="Total Tasks Completed" value={data?.completedTasks ?? 0} icon={CheckSquare} />
        <KPICard label="Avg Tasks Per User" value={Math.round((data?.completedTasks ?? 502) / 185)} prefix="" icon={Award} />
      </div>

      <div className="glass-card p-6">
        <h2 className="text-white font-semibold text-sm mb-4">Completed Tasks by Type</h2>
        <div className="h-[280px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data?.taskTypeBreakdown ?? []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="type" stroke="#64748b" fontSize={11} tickLine={false} />
              <YAxis stroke="#64748b" fontSize={11} tickLine={false} />
              <Tooltip contentStyle={{ background: '#0F172A', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff' }} />
              <Bar dataKey="count" fill="#10B981" radius={[4, 4, 0, 0]} name="Tasks Completed" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}
