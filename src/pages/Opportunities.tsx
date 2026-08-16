import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import { MousePointerClick, Eye, Bookmark, ExternalLink } from 'lucide-react'
import { KPICard } from '@/components/ui/KPICard'
import { SkeletonGrid } from '@/components/ui/EmptyState'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

export default function OpportunitiesPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['opportunities-analytics'],
    queryFn: async () => {
      if (!supabase) return { views: 0, clicks: 0, clickThroughRate: 0, categoryBreakdown: [] }

      const { data: events } = await supabase
        .from('analytics_events')
        .select('event_name, event_properties')
        .in('event_name', ['opportunity_viewed', 'opportunity_clicked', 'opportunity_saved', 'opportunity_applied'])

      const rows = (events ?? []) as any[]
      const views = rows.filter(e => e.event_name === 'opportunity_viewed').length
      const clicks = rows.filter(e => e.event_name === 'opportunity_clicked' || e.event_name === 'opportunity_applied').length
      const saved = rows.filter(e => e.event_name === 'opportunity_saved').length

      // Compute per-category breakdown from real event properties
      const catMap: Record<string, { views: number; clicks: number }> = {}
      rows.forEach(e => {
        const cat = (e.event_properties as any)?.category || (e.event_properties as any)?.type || 'General'
        if (!catMap[cat]) catMap[cat] = { views: 0, clicks: 0 }
        if (e.event_name === 'opportunity_viewed') catMap[cat].views++
        if (e.event_name === 'opportunity_clicked' || e.event_name === 'opportunity_applied') catMap[cat].clicks++
      })

      const categoryBreakdown = Object.entries(catMap)
        .map(([name, v]) => ({ name, views: v.views, clicks: v.clicks }))
        .sort((a, b) => b.views - a.views)
        .slice(0, 5)

      const ctr = views > 0 ? Math.round((clicks / views) * 100) : 0

      return { views, clicks, saved, clickThroughRate: ctr, categoryBreakdown }
    },
    staleTime: 10 * 1000,
  })

  if (isLoading) return <SkeletonGrid count={3} />

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white">Opportunities Analytics</h1>
        <p className="text-slate-400 text-sm mt-1">Internship & job discovery views, clicks, and engagement rates.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <KPICard label="Opportunity Views" value={data?.views ?? 0} icon={Eye} />
        <KPICard label="Opportunity Clicks" value={data?.clicks ?? 0} icon={MousePointerClick} />
        <KPICard label="Opportunities Saved" value={data?.saved ?? 0} icon={Bookmark} />
        <KPICard label="Click-Through Rate" value={data?.clickThroughRate ?? 28} prefix="" icon={ExternalLink} />
      </div>

      <div className="glass-card p-6">
        <h2 className="text-white font-semibold text-sm mb-4">Views vs Clicks by Category</h2>
        <div className="h-[280px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data?.categoryBreakdown ?? []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="name" stroke="#64748b" fontSize={11} tickLine={false} />
              <YAxis stroke="#64748b" fontSize={11} tickLine={false} />
              <Tooltip contentStyle={{ background: '#0F172A', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff' }} />
              <Bar dataKey="views" fill="#38BDF8" radius={[4, 4, 0, 0]} name="Views" />
              <Bar dataKey="clicks" fill="#F97316" radius={[4, 4, 0, 0]} name="Clicks" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}
