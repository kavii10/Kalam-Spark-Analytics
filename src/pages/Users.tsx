import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import { useUser360 } from '@/hooks/useAnalytics'
import { EmptyState, ErrorState } from '@/components/ui/EmptyState'
import { Search, User, Clock, Activity } from 'lucide-react'
import { format } from 'date-fns'

export default function UsersPage() {
  const [searchUserId, setSearchUserId] = useState('')
  const [activeSearch, setActiveSearch] = useState('')
  const { data, isLoading, error, refetch } = useUser360(activeSearch)

  // Fetch registered users list when no search active
  const { data: userList, isLoading: listLoading } = useQuery({
    queryKey: ['all-registered-users'],
    queryFn: async () => {
      if (!supabase) return []
      const { data: events } = await supabase
        .from('analytics_events')
        .select('user_id, anonymous_id, event_properties, created_at')
        .or('event_name.eq.user_registered,event_name.eq.login_completed')
        .order('created_at', { ascending: false })
        .limit(1000)

      const userMap = new Map<string, { id: string; email?: string; name?: string; dream?: string; date: string }>()
      ;(events ?? []).forEach((e: any) => {
        const uid = e.user_id || e.anonymous_id
        if (!uid) return
        if (!userMap.has(uid)) {
          userMap.set(uid, {
            id: uid,
            email: e.event_properties?.email || 'user@kalamspark.app',
            name: e.event_properties?.name || uid.slice(0, 15),
            dream: e.event_properties?.dream || 'AI Student',
            date: e.created_at,
          })
        }
      })

      return Array.from(userMap.values())
    },
    staleTime: 10 * 1000,
  })

  function handleSearch(e: React.FormEvent) {
    e.preventDefault()
    setActiveSearch(searchUserId.trim())
  }

  function handleSelectUser(uid: string) {
    setSearchUserId(uid)
    setActiveSearch(uid)
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white">User 360 & User Explorer</h1>
        <p className="text-slate-400 text-sm mt-1">Explore all registered users, sessions, and individual event histories.</p>
      </div>

      {/* Search */}
      <div className="glass-card p-5">
        <form onSubmit={handleSearch} className="flex gap-3">
          <div className="relative flex-1">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={searchUserId}
              onChange={e => setSearchUserId(e.target.value)}
              placeholder="Enter User ID (manual_... or UUID)…"
              className="input-field pl-9"
            />
          </div>
          <button type="submit" className="btn-primary">Search User</button>
          {activeSearch && (
            <button type="button" onClick={() => { setActiveSearch(''); setSearchUserId(''); }} className="btn-secondary">
              Clear
            </button>
          )}
        </form>
      </div>

      {!activeSearch ? (
        <div className="glass-card p-6">
          <h2 className="text-white font-semibold text-sm mb-4">All Registered Users ({userList?.length ?? 0})</h2>
          {listLoading ? (
            <div className="space-y-2">{[1,2,3,4,5].map(i => <div key={i} className="skeleton-shimmer h-12 rounded" />)}</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="analytics-table">
                <thead>
                  <tr>
                    <th>User ID</th>
                    <th>Email / Name</th>
                    <th>Career Dream</th>
                    <th>Registered Date</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {(userList ?? []).map(u => (
                    <tr key={u.id} className="hover:bg-white/[0.02] cursor-pointer" onClick={() => handleSelectUser(u.id)}>
                      <td className="font-mono text-xs text-brand-400">{u.id}</td>
                      <td className="text-slate-200">{u.email}</td>
                      <td><span className="badge-purple">{u.dream}</span></td>
                      <td className="text-slate-400 text-xs">{format(new Date(u.date), 'MMM d, yyyy')}</td>
                      <td>
                        <button className="text-xs text-brand-400 hover:underline">View 360</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : isLoading ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {[1,2,3].map(i => (
            <div key={i} className="glass-card p-5 space-y-3">
              <div className="skeleton-shimmer h-4 w-32 rounded" />
              <div className="space-y-2">{[1,2,3].map(j => <div key={j} className="skeleton-shimmer h-3 rounded" />)}</div>
            </div>
          ))}
        </div>
      ) : error ? (
        <ErrorState message={(error as Error).message} retry={() => void refetch()} />
      ) : !data?.events?.length ? (
        <EmptyState title="No data found" description={`No analytics events found for user ${activeSearch}.`} />
      ) : (
        <div className="space-y-6">
          {/* Summary cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Total Events',    value: data.events.length,   icon: Activity },
              { label: 'Sessions',        value: data.sessions.length, icon: Clock },
              { label: 'Feedback',        value: data.feedback.length, icon: User },
              { label: 'Days Active',     value: new Set(data.events.map(e => e.created_at.slice(0,10))).size, icon: Activity },
            ].map(c => (
              <div key={c.label} className="glass-card p-4">
                <div className="flex items-center gap-2 mb-2">
                  <c.icon size={14} className="text-brand-400" />
                  <span className="text-xs text-slate-400">{c.label}</span>
                </div>
                <span className="text-2xl font-bold text-white">{c.value}</span>
              </div>
            ))}
          </div>

          {/* Event timeline */}
          <div className="glass-card p-6">
            <h2 className="section-title mb-4">Event Timeline ({activeSearch})</h2>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {data.events.slice(0, 100).map(event => (
                <div key={event.id} className="flex items-start gap-3 py-2 border-b border-white/[0.04]">
                  <div className="w-2 h-2 rounded-full bg-brand-400 mt-1.5 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <span className="text-sm text-white font-medium">{event.event_name}</span>
                    <span className="text-xs text-slate-500 ml-2">{event.event_category}</span>
                    {event.platform && <span className="badge-blue text-[9px] ml-2">{event.platform}</span>}
                  </div>
                  <span className="text-[11px] text-slate-500 flex-shrink-0 whitespace-nowrap">
                    {format(new Date(event.created_at), 'MMM d, HH:mm')}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
