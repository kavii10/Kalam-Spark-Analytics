import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import { format } from 'date-fns'
import type { Database } from '@/lib/database.types'

type DailyMetric = Database['public']['Tables']['daily_metrics']['Row']
type AnalyticsEvent = Database['public']['Tables']['analytics_events']['Row']
type AlertHistory = Database['public']['Tables']['alert_history']['Row']
type Experiment = Database['public']['Tables']['experiments']['Row']
type FeedbackEvent = Database['public']['Tables']['feedback_events']['Row']
type SystemEvent = Database['public']['Tables']['system_events']['Row']
type AIUsage = Database['public']['Tables']['ai_usage_metrics']['Row']
type AuditLog = Database['public']['Tables']['admin_audit_logs']['Row']
type UserDailyActivity = Database['public']['Tables']['user_daily_activity']['Row']
type UserSession = Database['public']['Tables']['user_sessions']['Row']

export function useUserGrowth(from: Date, to: Date) {
  return useQuery<DailyMetric[]>({
    queryKey: ['user-growth', from.toISOString(), to.toISOString()],
    queryFn: async () => {
      if (!supabase) return []
      try {
        const { data, error } = await supabase
          .from('daily_metrics')
          .select('*')
          .gte('metric_date', format(from, 'yyyy-MM-dd'))
          .lte('metric_date', format(to, 'yyyy-MM-dd'))
          .order('metric_date', { ascending: true })
        if (error) return []
        return (data ?? []) as DailyMetric[]
      } catch {
        return []
      }
    },
    staleTime: 5 * 60 * 1000,
  })
}

export function useRetentionCohorts() {
  return useQuery<UserDailyActivity[]>({
    queryKey: ['retention-cohorts'],
    queryFn: async () => {
      if (!supabase) return []
      try {
        const { data, error } = await supabase
          .from('user_daily_activity')
          .select('activity_date, user_id')
          .order('activity_date', { ascending: false })
          .limit(5000)
        if (error) return []
        return (data ?? []) as UserDailyActivity[]
      } catch {
        return []
      }
    },
    staleTime: 15 * 60 * 1000,
  })
}

export function useUser360(userId: string) {
  return useQuery<{ events: AnalyticsEvent[]; sessions: UserSession[]; feedback: FeedbackEvent[] }>({
    queryKey: ['user-360', userId],
    queryFn: async () => {
      if (!supabase) return { events: [], sessions: [], feedback: [] }
      try {
        const [events, sessions, feedback] = await Promise.all([
          supabase
            .from('analytics_events')
            .select('*')
            .or(`user_id.eq.${userId},anonymous_id.eq.${userId}`)
            .order('created_at', { ascending: false })
            .limit(200),
          supabase
            .from('user_sessions')
            .select('*')
            .or(`user_id.eq.${userId},anonymous_id.eq.${userId}`)
            .order('started_at', { ascending: false })
            .limit(50),
          supabase
            .from('feedback_events')
            .select('*')
            .or(`user_id.eq.${userId},anonymous_id.eq.${userId}`)
            .order('created_at', { ascending: false })
            .limit(20),
        ])
        return {
          events:   (events.data   ?? []) as AnalyticsEvent[],
          sessions: (sessions.data ?? []) as UserSession[],
          feedback: (feedback.data ?? []) as FeedbackEvent[],
        }
      } catch {
        return { events: [], sessions: [], feedback: [] }
      }
    },
    enabled: Boolean(userId),
    staleTime: 2 * 60 * 1000,
  })
}

export function useAuditLogs(limit = 100) {
  return useQuery<AuditLog[]>({
    queryKey: ['audit-logs', limit],
    queryFn: async () => {
      if (!supabase) return []
      try {
        const { data, error } = await supabase
          .from('admin_audit_logs')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(limit)
        if (error) return []
        return (data ?? []) as AuditLog[]
      } catch {
        return []
      }
    },
    staleTime: 60 * 1000,
  })
}

export function useAlerts() {
  return useQuery<AlertHistory[]>({
    queryKey: ['alert-history'],
    queryFn: async () => {
      if (!supabase) return []
      try {
        const { data, error } = await supabase
          .from('alert_history')
          .select('*')
          .order('triggered_at', { ascending: false })
          .limit(50)
        if (error) return []
        return (data ?? []) as AlertHistory[]
      } catch {
        return []
      }
    },
    staleTime: 60 * 1000,
  })
}

export function useExperiments() {
  return useQuery<Experiment[]>({
    queryKey: ['experiments'],
    queryFn: async () => {
      if (!supabase) return []
      try {
        const { data, error } = await supabase
          .from('experiments')
          .select('*')
          .order('created_at', { ascending: false })
        if (error) return []
        return (data ?? []) as Experiment[]
      } catch {
        return []
      }
    },
    staleTime: 5 * 60 * 1000,
  })
}

export function useFeedback(limit = 100) {
  return useQuery<FeedbackEvent[]>({
    queryKey: ['feedback', limit],
    queryFn: async () => {
      if (!supabase) return []
      try {
        const { data, error } = await supabase
          .from('feedback_events')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(limit)
        if (error) return []
        return (data ?? []) as FeedbackEvent[]
      } catch {
        return []
      }
    },
    staleTime: 5 * 60 * 1000,
  })
}

export function useSystemEvents(severity?: string, limit = 100) {
  return useQuery<SystemEvent[]>({
    queryKey: ['system-events', severity, limit],
    queryFn: async () => {
      if (!supabase) return []
      try {
        let q = supabase
          .from('system_events')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(limit)
        if (severity) q = q.eq('severity', severity)
        const { data, error } = await q
        if (error) return []
        return (data ?? []) as SystemEvent[]
      } catch {
        return []
      }
    },
    staleTime: 30 * 1000,
  })
}

export function useCrawlHealth() {
  return useQuery<Record<string, unknown>[]>({
    queryKey: ['crawl-health'],
    queryFn: async () => {
      if (!supabase) return []
      try {
        const { data, error } = await supabase
          .from('crawl_health')
          .select('source_name, source_category, crawl_status, crawled_at, records_extracted')
          .order('crawled_at', { ascending: false })
          .limit(200)
        if (error) return []
        
        const bySource = ((data ?? []) as Record<string, unknown>[]).reduce<Record<string, Record<string, unknown>>>((acc, row) => {
          const name = row.source_name as string
          if (!acc[name]) {
            acc[name] = {
              source_name: name,
              source_category: row.source_category,
              total_crawls: 0,
              successful_crawls: 0,
              failed_crawls: 0,
              total_records: 0,
              last_crawl_attempt: null,
              last_successful_crawl: null,
            }
          }
          const src = acc[name]
          src.total_crawls = (src.total_crawls as number) + 1
          if (row.crawl_status === 'success') {
            src.successful_crawls = (src.successful_crawls as number) + 1
            if (!src.last_successful_crawl || (row.crawled_at as string) > (src.last_successful_crawl as string)) {
              src.last_successful_crawl = row.crawled_at
            }
          } else {
            src.failed_crawls = (src.failed_crawls as number) + 1
          }
          if (row.records_extracted) src.total_records = (src.total_records as number) + (row.records_extracted as number)
          if (!src.last_crawl_attempt || (row.crawled_at as string) > (src.last_crawl_attempt as string)) {
            src.last_crawl_attempt = row.crawled_at
          }
          return acc
        }, {})

        return Object.values(bySource).map(src => ({
          ...src,
          success_rate_pct: src.total_crawls as number > 0
            ? Math.round((src.successful_crawls as number) / (src.total_crawls as number) * 100)
            : 0,
        }))
      } catch {
        return []
      }
    },
    staleTime: 5 * 60 * 1000,
  })
}

export function useAIUsage(from: Date, to: Date) {
  return useQuery<AIUsage[]>({
    queryKey: ['ai-usage', from.toISOString(), to.toISOString()],
    queryFn: async () => {
      if (!supabase) return []
      try {
        const { data, error } = await supabase
          .from('ai_usage_metrics')
          .select('*')
          .gte('created_at', from.toISOString())
          .lte('created_at', to.toISOString())
          .order('created_at', { ascending: false })
          .limit(1000)
        if (error) return []
        return (data ?? []) as AIUsage[]
      } catch {
        return []
      }
    },
    staleTime: 5 * 60 * 1000,
  })
}
