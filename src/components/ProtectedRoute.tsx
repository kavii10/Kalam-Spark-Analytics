import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import type { AdminRole } from '@/context/AuthContext'
import { Loader2 } from 'lucide-react'

interface ProtectedRouteProps {
  requiredRole?: AdminRole
}

export function ProtectedRoute({ requiredRole = 'support' }: ProtectedRouteProps) {
  const { user, isLoading, canAccess, isConfigured } = useAuth()

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0f0f1a] flex items-center justify-center">
        <div className="flex items-center gap-3 text-slate-400">
          <Loader2 size={20} className="animate-spin text-brand-400" />
          <span className="text-sm">Loading console…</span>
        </div>
      </div>
    )
  }

  if (!isConfigured) {
    return <Navigate to="/login" replace />
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  if (!canAccess(requiredRole)) {
    return <Navigate to="/unauthorized" replace />
  }

  return <Outlet />
}
