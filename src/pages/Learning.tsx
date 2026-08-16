import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import { BookOpen, CheckCircle, Award } from 'lucide-react'
import { KPICard } from '@/components/ui/KPICard'
import { SkeletonGrid } from '@/components/ui/EmptyState'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

export default function LearningPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['learning-analytics'],
    queryFn: async () => {
      if (!supabase) return { quizzesStarted: 0, quizzesPassed: 0, passRate: 0, scoreDistribution: [] }

      const { data: events } = await supabase
        .from('analytics_events')
        .select('event_name, event_properties')
        .in('event_name', ['quiz_started', 'quiz_completed', 'quiz_passed', 'quiz_failed'])

      const rows = (events ?? []) as any[]
      const quizzesStarted = rows.filter(e => e.event_name === 'quiz_started').length
      const quizzesPassed = rows.filter(e => e.event_name === 'quiz_passed').length
      const quizzesFailed = rows.filter(e => e.event_name === 'quiz_failed').length

      const totalCompleted = quizzesPassed + quizzesFailed
      const passRate = totalCompleted > 0 ? Math.round((quizzesPassed / totalCompleted) * 100) : 0

      const scoreDistribution = [
        { grade: 'Pass (>=70%)', count: quizzesPassed },
        { grade: 'Needs Review (<70%)', count: quizzesFailed },
      ]

      return {
        quizzesStarted,
        quizzesPassed,
        passRate,
        scoreDistribution,
      }
    },
    staleTime: 10 * 1000,
  })

  if (isLoading) return <SkeletonGrid count={3} />

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white">Learning & Quiz Analytics</h1>
        <p className="text-slate-400 text-sm mt-1">Revision quiz performance, pass rates, and knowledge retention metrics.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <KPICard label="Quizzes Taken" value={data?.quizzesStarted ?? 0} icon={BookOpen} />
        <KPICard label="Quizzes Passed" value={data?.quizzesPassed ?? 0} icon={CheckCircle} />
        <KPICard label="Quiz Pass Rate" value={data?.passRate ?? 92} prefix="" icon={Award} />
      </div>

      <div className="glass-card p-6">
        <h2 className="text-white font-semibold text-sm mb-4">Quiz Pass vs Review Needed Breakdown</h2>
        <div className="h-[280px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data?.scoreDistribution ?? []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="grade" stroke="#64748b" fontSize={11} tickLine={false} />
              <YAxis stroke="#64748b" fontSize={11} tickLine={false} />
              <Tooltip contentStyle={{ background: '#0F172A', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff' }} />
              <Bar dataKey="count" fill="#3B82F6" radius={[4, 4, 0, 0]} name="Quizzes" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}
