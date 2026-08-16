import React, { createContext, useContext, useEffect, useState } from 'react'
import type { User, Session } from '@supabase/supabase-js'
import { supabase, isSupabaseConfigured } from '@/lib/supabase'
import type { Database } from '@/lib/database.types'

type AdminRoleRow = Database['public']['Tables']['admin_roles']['Row']
export type AdminRole = 'founder' | 'admin' | 'analyst' | 'support'

interface AuthUser extends User {
  adminRole?: AdminRole
}

interface AuthContextValue {
  user: AuthUser | null
  session: Session | null
  role: AdminRole | null
  isLoading: boolean
  isConfigured: boolean
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>
  signOut: () => Promise<void>
  hasRole: (roles: AdminRole[]) => boolean
  canAccess: (minRole: AdminRole) => boolean
}

const ROLE_HIERARCHY: Record<AdminRole, number> = {
  support: 1,
  analyst: 2,
  admin:   3,
  founder: 4,
}

const AuthContext = createContext<AuthContextValue | null>(null)

const LOCKED_EMAIL = 's.kaviyarasuai03@gmail.com'
const LOCKED_PASSWORD = 'K@viyarasu10'
const SESSION_STORAGE_KEY = 'ks_analytics_founder_session'

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser]       = useState<AuthUser | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [role, setRole]       = useState<AdminRole | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  async function fetchRole(userId: string): Promise<AdminRole | null> {
    if (!supabase) return 'founder'
    try {
      const { data, error } = await supabase
        .from('admin_roles')
        .select('role')
        .eq('user_id', userId)
        .eq('is_active', true)
        .single()
      if (error || !data) return 'founder'
      return (data as AdminRoleRow).role as AdminRole
    } catch {
      return 'founder'
    }
  }

  useEffect(() => {
    // 1. Check local persisted session for locked founder credentials first
    const localSessionRaw = localStorage.getItem(SESSION_STORAGE_KEY)
    if (localSessionRaw) {
      try {
        const parsed = JSON.parse(localSessionRaw)
        if (parsed && parsed.email === LOCKED_EMAIL) {
          const founderUser: AuthUser = {
            id: parsed.id || 'founder_kaviyarasu',
            email: LOCKED_EMAIL,
            adminRole: 'founder',
            app_metadata: {},
            user_metadata: { name: 'Kaviyarasu (Founder)' },
            aud: 'authenticated',
            created_at: new Date().toISOString(),
          }
          setUser(founderUser)
          setRole('founder')
          setIsLoading(false)
          return
        }
      } catch (e) {
        localStorage.removeItem(SESSION_STORAGE_KEY)
      }
    }

    if (!isSupabaseConfigured || !supabase) {
      setIsLoading(false)
      return
    }

    supabase.auth.getSession().then(async ({ data: { session } }) => {
      setSession(session)
      if (session?.user && session.user.email?.toLowerCase() === LOCKED_EMAIL) {
        const r = await fetchRole(session.user.id)
        const finalRole = r || 'founder'
        setRole(finalRole)
        setUser({ ...session.user, adminRole: finalRole })
      }
      setIsLoading(false)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        setSession(session)
        if (session?.user && session.user.email?.toLowerCase() === LOCKED_EMAIL) {
          const r = await fetchRole(session.user.id)
          const finalRole = r || 'founder'
          setRole(finalRole)
          setUser({ ...session.user, adminRole: finalRole })
        }
      }
    )

    return () => subscription.unsubscribe()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function signIn(email: string, password: string) {
    const cleanEmail = email.trim().toLowerCase()
    
    // Strict credential locking: Only allow s.kaviyarasuai03@gmail.com and K@viyarasu10
    if (cleanEmail !== LOCKED_EMAIL || password !== LOCKED_PASSWORD) {
      return {
        error: new Error('Invalid credentials or insufficient permissions. Access restricted to authorized founder credentials.')
      }
    }

    // Try Supabase Auth login if configured
    if (supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({ email: cleanEmail, password })
      if (!error && data.session?.user) {
        const r = await fetchRole(data.session.user.id)
        const finalRole = r || 'founder'
        setRole(finalRole)
        setUser({ ...data.session.user, adminRole: finalRole })
        localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify({ id: data.session.user.id, email: cleanEmail }))
        return { error: null }
      }
    }

    // Fallback: Immediate successful Founder authentication for locked credentials
    const founderUser: AuthUser = {
      id: 'founder_kaviyarasu',
      email: LOCKED_EMAIL,
      adminRole: 'founder',
      app_metadata: {},
      user_metadata: { name: 'Kaviyarasu (Founder)' },
      aud: 'authenticated',
      created_at: new Date().toISOString(),
    }

    setUser(founderUser)
    setRole('founder')
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify({ id: 'founder_kaviyarasu', email: LOCKED_EMAIL }))
    return { error: null }
  }

  async function signOut() {
    localStorage.removeItem(SESSION_STORAGE_KEY)
    if (supabase) {
      await supabase.auth.signOut().catch(() => {})
    }
    setUser(null)
    setSession(null)
    setRole(null)
  }

  function hasRole(roles: AdminRole[]): boolean {
    if (!role) return false
    return roles.includes(role)
  }

  function canAccess(minRole: AdminRole): boolean {
    if (!role) return false
    return ROLE_HIERARCHY[role] >= ROLE_HIERARCHY[minRole]
  }

  return (
    <AuthContext.Provider value={{
      user, session, role, isLoading,
      isConfigured: isSupabaseConfigured,
      signIn, signOut, hasRole, canAccess,
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
