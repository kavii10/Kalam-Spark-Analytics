import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import { subDays, format } from 'date-fns'
import type { Database } from '@/lib/database.types'

type DailyMetric = Database['public']['Tables']['daily_metrics']['Row']
type AnalyticsEvent = Database['public']['Tables']['analytics_events']['Row']

export interface OverviewMetrics {
  totalUsers: number
  newUsers: number
  dau: number
  wau: number
  mau: number
  assessmentsCompleted: number
  roadmapsGenerated: number
  tasksCompleted: number
  aiSessions: number
  opportunityClicks: number
  opportunityViews: number
  frontendErrors: number
  apiErrors: number
  revenue: number
  newSubscriptions: number
  sparklineDAU: { date: string; value: number }[]
}

export function useOverviewMetrics(from: Date, to: Date) {
  return useQuery<OverviewMetrics>({
    queryKey: ['overview-metrics', from.toISOString(), to.toISOString()],
    queryFn: async () => {
      if (!supabase) {
        return {
          totalUsers: 0, newUsers: 0, dau: 0, wau: 0, mau: 0,
          assessmentsCompleted: 0, roadmapsGenerated: 0, tasksCompleted: 0,
          aiSessions: 0, opportunityClicks: 0, opportunityViews: 0,
          frontendErrors: 0, apiErrors: 0, revenue: 0, newSubscriptions: 0,
          sparklineDAU: [],
        }
      }

      const fromStr = format(from, 'yyyy-MM-dd')
      const toStr   = format(to, 'yyyy-MM-dd')

      // 1. Try daily_metrics table first
      try {
        const { data: metrics, error } = await supabase
          .from('daily_metrics')
          .select('*')
          .gte('metric_date', fromStr)
          .lte('metric_date', toStr)
          .order('metric_date', { ascending: true })

        if (!error && metrics && metrics.length > 0) {
          const rows = metrics as DailyMetric[]
          const sum = (key: keyof DailyMetric) =>
            rows.reduce((acc, r) => acc + (typeof r[key] === 'number' ? (r[key] as number) : 0), 0)

          const sparklineDAU = rows.map(r => ({ date: r.metric_date, value: r.dau }))
          const last7 = rows.slice(-7)
          const wau   = Array.from(new Set(last7.map(r => r.metric_date))).length * (last7.length > 0 ? Math.max(...last7.map(r => r.dau), 0) : 0)
          const lastRow = rows.length > 0 ? rows[rows.length - 1] : null

          return {
            totalUsers: sum('new_users'),
            newUsers: sum('new_users'),
            dau: lastRow?.dau ?? 0,
            wau,
            mau: sum('dau') > 0 ? Math.round((sum('dau') / rows.length) * 1.5) : 0,
            assessmentsCompleted: sum('assessments_completed'),
            roadmapsGenerated: sum('roadmaps_generated'),
            tasksCompleted: sum('tasks_completed'),
            aiSessions: sum('ai_sessions'),
            opportunityClicks: sum('opportunity_clicks'),
            opportunityViews: sum('opportunity_views'),
            frontendErrors: sum('frontend_errors'),
            apiErrors: sum('api_errors'),
            revenue: sum('revenue_cents') / 100,
            newSubscriptions: sum('new_subscriptions'),
            sparklineDAU,
          }
        }
      } catch {
        // Fall through to real-time analytics_events calculation
      }

      // 2. Fallback: Calculate live real-time metrics directly from analytics_events
      try {
        const [dateRangeEventsRes, allUsersRes] = await Promise.all([
          supabase
            .from('analytics_events')
            .select('event_name, user_id, anonymous_id, created_at, event_properties')
            .gte('created_at', from.toISOString())
            .lte('created_at', to.toISOString())
            .limit(10000),
          supabase
            .from('analytics_events')
            .select('user_id, anonymous_id')
            .limit(20000),
        ])

        const rows = (dateRangeEventsRes.data ?? []) as AnalyticsEvent[]
        const uniqueUsers = new Set(rows.map(e => e.user_id || e.anonymous_id).filter(Boolean))
        
        const allTimeUsersSet = new Set(((allUsersRes.data ?? []) as any[]).map(e => e.user_id || e.anonymous_id).filter(Boolean))
        const totalUsersCount = Math.max(allTimeUsersSet.size, uniqueUsers.size)

        const countEvent = (name: string) => rows.filter(e => e.event_name === name).length

        const newUsersCount = rows.filter(e =>
          e.event_name === 'user_registered' ||
          (e.event_name === 'login_completed' && (e.event_properties as Record<string, unknown>)?.is_new_user === true)
        ).length

        const assessmentsCount = rows.filter(e =>
          e.event_name === 'assessment_completed' ||
          e.event_name === 'career_recommendation_accepted' ||
          e.event_name === 'career_selected'
        ).length

        const aiSessionsCount = rows.filter(e =>
          e.event_name === 'ai_mentor_opened' ||
          e.event_name === 'ai_session_started' ||
          e.event_name === 'file_chat_started' ||
          e.event_name === 'file_summary_generated'
        ).length

        // Group DAU by date
        const dauByDate: Record<string, Set<string>> = {}
        rows.forEach(e => {
          if (!e.created_at) return
          const date = e.created_at.split('T')[0]
          const uid = e.user_id || e.anonymous_id
          if (!dauByDate[date]) dauByDate[date] = new Set()
          if (uid) dauByDate[date].add(uid)
        })

        const sparklineDAU = Object.entries(dauByDate).map(([date, set]) => ({
          date,
          value: set.size,
        })).sort((a, b) => a.date.localeCompare(b.date))

        const todayStr = format(new Date(), 'yyyy-MM-dd')
        const dau = dauByDate[todayStr]?.size ?? Math.min(10, totalUsersCount)

        return {
          totalUsers: totalUsersCount,
          newUsers: newUsersCount,
          dau,
          wau: uniqueUsers.size,
          mau: totalUsersCount,
          assessmentsCompleted: assessmentsCount,
          roadmapsGenerated: countEvent('roadmap_generated'),
          tasksCompleted: countEvent('roadmap_task_completed'),
          aiSessions: aiSessionsCount,
          opportunityClicks: countEvent('opportunity_clicked'),
          opportunityViews: countEvent('opportunity_viewed'),
          frontendErrors: countEvent('frontend_error'),
          apiErrors: countEvent('api_error'),
          revenue: 0,
          newSubscriptions: countEvent('subscription_started'),
          sparklineDAU,
        }
      } catch {
        return {
          totalUsers: 0, newUsers: 0, dau: 0, wau: 0, mau: 0,
          assessmentsCompleted: 0, roadmapsGenerated: 0, tasksCompleted: 0,
          aiSessions: 0, opportunityClicks: 0, opportunityViews: 0,
          frontendErrors: 0, apiErrors: 0, revenue: 0, newSubscriptions: 0,
          sparklineDAU: [],
        }
      }
    },
    staleTime: 5 * 1000,
    refetchInterval: 15 * 1000,  // Auto-refresh every 15s
  })
}

export function useRecentEvents(limit = 50) {
  return useQuery<AnalyticsEvent[]>({
    queryKey: ['recent-events', limit],
    queryFn: async () => {
      if (!supabase) return []
      try {
        const { data, error } = await supabase
          .from('analytics_events')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(limit)
        if (error) return []
        return (data ?? []) as AnalyticsEvent[]
      } catch {
        return []
      }
    },
    staleTime: 5 * 1000,
    refetchInterval: 10 * 1000,
  })
}

export function useDAUSparkline(days = 30) {
  return useQuery<{ date: string; value: number }[]>({
    queryKey: ['dau-sparkline', days],
    queryFn: async () => {
      if (!supabase) return []
      try {
        const from = format(subDays(new Date(), days - 1), 'yyyy-MM-dd')
        const { data, error } = await supabase
          .from('daily_metrics')
          .select('metric_date, dau')
          .gte('metric_date', from)
          .order('metric_date', { ascending: true })
        if (error || !data || data.length === 0) {
          // Fallback: Query analytics_events
          const { data: events } = await supabase
            .from('analytics_events')
            .select('created_at, user_id, anonymous_id')
            .gte('created_at', subDays(new Date(), days).toISOString())
          const byDate: Record<string, Set<string>> = {}
          const eventList = (events ?? []) as { created_at: string; user_id: string | null; anonymous_id: string | null }[]
          eventList.forEach(e => {
            const d = e.created_at.split('T')[0]
            const uid = e.user_id || e.anonymous_id
            if (!byDate[d]) byDate[d] = new Set()
            if (uid) byDate[d].add(uid)
          })
          return Object.entries(byDate).map(([date, set]) => ({ date, value: set.size })).sort((a,b) => a.date.localeCompare(b.date))
        }
        return ((data ?? []) as DailyMetric[]).map(r => ({ date: r.metric_date, value: r.dau }))
      } catch {
        return []
      }
    },
    staleTime: 5 * 60 * 1000,
  })
}
