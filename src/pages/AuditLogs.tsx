import { useAuditLogs } from '@/hooks/useAnalytics'
import { EmptyState, ErrorState } from '@/components/ui/EmptyState'
import { Shield } from 'lucide-react'
import { format } from 'date-fns'
import { useAuth } from '@/context/AuthContext'

export default function AuditLogsPage() {
  const { canAccess } = useAuth()
  const { data: logs, isLoading, error, refetch } = useAuditLogs(200)

  if (!canAccess('admin')) {
    return (
      <div className="flex flex-col items-center justify-center py-24">
        <Shield size={40} className="text-red-400 mb-4" />
        <h2 className="text-white font-semibold text-lg mb-2">Access Denied</h2>
        <p className="text-slate-400 text-sm">Audit logs require Admin or Founder role.</p>
      </div>
    )
  }

  if (error) return <ErrorState message={(error as Error).message} retry={() => void refetch()} />

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white">Audit Logs</h1>
        <p className="text-slate-400 text-sm mt-1">Every admin action is logged for security and compliance.</p>
      </div>

      <div className="glass-card overflow-hidden">
        {isLoading ? (
          <div className="p-6 space-y-2">{[1,2,3,4].map(i=><div key={i} className="skeleton-shimmer h-10 rounded" />)}</div>
        ) : !logs?.length ? (
          <div className="p-6">
            <EmptyState icon={Shield} title="No audit logs yet"
              description="Admin actions such as viewing user data, exporting reports, and changing roles will be logged here." />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="analytics-table">
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>Admin User</th>
                  <th>Action</th>
                  <th>Resource</th>
                  <th>Resource ID</th>
                </tr>
              </thead>
              <tbody>
                {logs.map(log => (
                  <tr key={log.id}>
                    <td className="text-xs text-slate-500 whitespace-nowrap">
                      {format(new Date(log.created_at), 'MMM d, yyyy HH:mm:ss')}
                    </td>
                    <td className="font-mono text-xs">{log.admin_user_id.slice(0,8)}…</td>
                    <td><span className="badge-blue">{log.action}</span></td>
                    <td className="text-slate-400">{log.resource ?? '—'}</td>
                    <td className="font-mono text-xs text-slate-500">{log.resource_id?.slice(0,12) ?? '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
