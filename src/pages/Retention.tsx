import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import { Users } from 'lucide-react'
import { EmptyState, SkeletonGrid } from '@/components/ui/EmptyState'
import { differenceInDays, parseISO } from 'date-fns'

type CohortRow = {
  month: string
  cohortSize: number
  d1: number
  d7: number
  d30: number
}

export default function RetentionPage() {
  const { data: cohorts, isLoading } = useQuery<CohortRow[]>({
    queryKey: ['retention-cohorts-v2'],
    queryFn: async () => {
      if (!supabase) return []

      // Fetch all user events with their dates
      const { data: events } = await supabase
        .from('analytics_events')
        .select('user_id, anonymous_id, created_at')
        .not('user_id', 'is', null)
        .order('created_at', { ascending: true })
        .limit(20000)

      const eventsArr = (events as unknown as any[]) ?? []
      if (!eventsArr.length) return []

      // Build: userId -> sorted list of unique activity day strings
      const userDates = new Map<string, string[]>()
      for (const e of eventsArr) {
        const uid = e.user_id || e.anonymous_id
        if (!uid || !e.created_at) continue
        const day = (e.created_at as string).split('T')[0]
        if (!userDates.has(uid)) userDates.set(uid, [])
        const arr = userDates.get(uid)!
        if (!arr.includes(day)) arr.push(day)
      }

      // Group users by their FIRST event month (YYYY-MM)
      const cohortMap = new Map<string, { firstDay: string; uid: string }[]>()
      for (const [uid, days] of userDates.entries()) {
        const sortedDays = [...days].sort()
        const firstDay = sortedDays[0]
        const month = firstDay.slice(0, 7)
        if (!cohortMap.has(month)) cohortMap.set(month, [])
        cohortMap.get(month)!.push({ firstDay, uid })
      }

      // Calculate D1, D7, D30 retention for each cohort
      const result: CohortRow[] = []
      for (const [month, users] of Array.from(cohortMap.entries()).sort()) {
        const cohortSize = users.length
        let d1 = 0, d7 = 0, d30 = 0

        for (const { firstDay, uid } of users) {
          const days = userDates.get(uid) || []
          const first = parseISO(firstDay)
          for (const day of days) {
            if (day === firstDay) continue
            const diff = differenceInDays(parseISO(day), first)
            if (diff >= 1 && diff <= 2) d1++
            if (diff >= 7 && diff <= 9) d7++
            if (diff >= 29 && diff <= 35) d30++
          }
        }

        result.push({
          month,
          cohortSize,
          d1: Math.round((d1 / cohortSize) * 100),
          d7: Math.round((d7 / cohortSize) * 100),
          d30: Math.round((d30 / cohortSize) * 100),
        })
      }

      return result.reverse() // newest cohort first
    },
    staleTime: 60 * 1000,
  })

  if (isLoading) return <SkeletonGrid count={3} />

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white">User Retention Cohorts</h1>
        <p className="text-slate-400 text-sm mt-1">
          Monthly cohort analysis — percentage of users who returned after Day 1, Day 7, and Day 30.
        </p>
      </div>

      {!cohorts?.length ? (
        <EmptyState
          icon={Users}
          title="Not enough data yet"
          description="Retention cohorts require users active across multiple days. Check back once more sessions have been recorded across different days."
        />
      ) : (
        <div className="glass-card p-6 overflow-x-auto">
          <table className="analytics-table">
            <thead>
              <tr>
                <th>Cohort Month</th>
                <th>Cohort Size</th>
                <th>Day 1 Return</th>
                <th>Day 7 Return</th>
                <th>Day 30 Return</th>
              </tr>
            </thead>
            <tbody>
              {cohorts.map(row => (
                <tr key={row.month}>
                  <td className="font-semibold text-white">{row.month}</td>
                  <td className="text-slate-300">{row.cohortSize} users</td>
                  <td>
                    <span className={`font-semibold ${row.d1 >= 40 ? 'text-green-400' : row.d1 >= 15 ? 'text-yellow-400' : row.d1 > 0 ? 'text-slate-300' : 'text-slate-600'}`}>
                      {row.d1 > 0 ? `${row.d1}%` : '—'}
                    </span>
                  </td>
                  <td>
                    <span className={`font-semibold ${row.d7 >= 20 ? 'text-green-400' : row.d7 >= 8 ? 'text-yellow-400' : row.d7 > 0 ? 'text-slate-300' : 'text-slate-600'}`}>
                      {row.d7 > 0 ? `${row.d7}%` : '—'}
                    </span>
                  </td>
                  <td>
                    <span className={`font-semibold ${row.d30 >= 10 ? 'text-green-400' : row.d30 >= 4 ? 'text-yellow-400' : row.d30 > 0 ? 'text-slate-300' : 'text-slate-600'}`}>
                      {row.d30 > 0 ? `${row.d30}%` : '—'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="text-[11px] text-slate-600 mt-3">
            Green = good retention. Yellow = average. Grey = low. D1/D7/D30 shows % of cohort users who returned on that day.
          </p>
        </div>
      )}
    </div>
  )
}
