import { NavLink, useLocation } from 'react-router-dom'
import {
  LayoutDashboard, Users, TrendingUp, ClipboardList, Briefcase,
  Map, BookOpen, Brain, Radar, GraduationCap, DollarSign,
  FlaskConical, Activity, Bell, MessageSquare, HelpCircle,
  Settings, Shield, Zap, ChevronLeft, ChevronRight, CreditCard
} from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { clsx } from 'clsx'
import { useState } from 'react'

interface NavItem {
  label: string
  icon: React.ElementType
  path: string
  badge?: string
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Overview',        icon: LayoutDashboard, path: '/' },
  { label: 'Users',           icon: Users,           path: '/users' },
  { label: 'Growth',          icon: TrendingUp,      path: '/growth' },
  { label: 'Assessments',     icon: ClipboardList,   path: '/assessments' },
  { label: 'Careers',         icon: Briefcase,       path: '/careers' },
  { label: 'Roadmaps',        icon: Map,             path: '/roadmaps' },
  { label: 'Learning',        icon: BookOpen,        path: '/learning' },
  { label: 'AI Intelligence', icon: Brain,           path: '/ai', badge: 'AI' },
  { label: 'Opportunities',   icon: Radar,           path: '/opportunities' },
  { label: 'Outcomes',        icon: GraduationCap,   path: '/outcomes' },
  { label: 'Revenue',         icon: DollarSign,      path: '/revenue' },
  { label: 'Subscriptions',   icon: CreditCard,      path: '/subscriptions' },
  { label: 'Retention',       icon: Activity,        path: '/retention' },
  { label: 'Experiments',     icon: FlaskConical,    path: '/experiments' },
  { label: 'Tech Health',     icon: Zap,             path: '/technical' },
  { label: 'Alerts',          icon: Bell,            path: '/alerts' },
  { label: 'Feedback',        icon: MessageSquare,   path: '/feedback' },
  { label: 'Ask Analytics',   icon: HelpCircle,      path: '/ask', badge: 'AI' },
  { label: 'Audit Logs',      icon: Shield,          path: '/audit' },
  { label: 'Settings',        icon: Settings,        path: '/settings' },
]

export function Sidebar() {
  const { user, role, signOut } = useAuth()
  const location = useLocation()
  const [collapsed, setCollapsed] = useState(false)

  return (
    <aside className={clsx(
      'flex flex-col h-screen border-r border-white/[0.06] backdrop-blur-sm transition-all duration-300 z-40 relative flex-shrink-0',
      'bg-[#0a0a14]',
      collapsed ? 'w-16' : 'w-60'
    )}>
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-white/[0.06]">
        <div className="w-8 h-8 rounded-lg bg-gradient-brand flex items-center justify-center flex-shrink-0 shadow-glow-sm">
          <span className="text-white font-bold text-sm">KS</span>
        </div>
        {!collapsed && (
          <div className="min-w-0">
            <div className="text-white font-semibold text-sm leading-tight truncate">Kalam Spark</div>
            <div className="text-slate-500 text-[10px] truncate">Intelligence Console</div>
          </div>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="ml-auto p-1 rounded-md hover:bg-white/[0.08] text-slate-500 hover:text-slate-300 transition-colors"
          aria-label="Toggle sidebar"
        >
          {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto no-scrollbar py-3 px-2">
        <div className="space-y-0.5">
          {NAV_ITEMS.map(item => {
            const isActive = item.path === '/'
              ? location.pathname === '/'
              : location.pathname.startsWith(item.path)

            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={clsx(
                  'flex items-center gap-3 px-2.5 py-2 rounded-lg text-sm font-medium transition-all duration-150 group',
                  isActive
                    ? 'bg-brand-500/15 text-brand-300 border border-brand-500/20'
                    : 'text-slate-400 hover:text-white hover:bg-white/[0.05]'
                )}
                title={collapsed ? item.label : undefined}
              >
                <item.icon
                  size={15}
                  className={clsx(
                    'flex-shrink-0',
                    isActive ? 'text-brand-400' : 'text-slate-500 group-hover:text-slate-300'
                  )}
                />
                {!collapsed && (
                  <span className="truncate">{item.label}</span>
                )}
                {!collapsed && item.badge && (
                  <span className="ml-auto badge-purple text-[9px] px-1.5 py-0.5">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            )
          })}
        </div>
      </nav>

      {/* User info */}
      <div className="p-3 border-t border-white/[0.06]">
        {!collapsed ? (
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-full bg-gradient-brand flex items-center justify-center flex-shrink-0">
              <span className="text-white text-[11px] font-semibold">
                {user?.email?.[0]?.toUpperCase() ?? 'F'}
              </span>
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-xs font-medium text-slate-300 truncate">
                {user?.email ?? 'Founder'}
              </div>
              <div className="text-[10px] text-slate-500 capitalize">{role ?? 'loading'}</div>
            </div>
            <button
              onClick={() => void signOut()}
              className="text-slate-500 hover:text-red-400 transition-colors text-[11px] px-1.5 py-0.5 rounded"
              title="Sign out"
            >
              Exit
            </button>
          </div>
        ) : (
          <div className="flex justify-center">
            <div className="w-7 h-7 rounded-full bg-gradient-brand flex items-center justify-center">
              <span className="text-white text-[11px] font-semibold">
                {user?.email?.[0]?.toUpperCase() ?? 'F'}
              </span>
            </div>
          </div>
        )}
      </div>
    </aside>
  )
}
