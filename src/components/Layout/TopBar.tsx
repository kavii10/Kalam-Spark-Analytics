import { Bell, RefreshCw, Sun, Moon, Search } from 'lucide-react'
import { useFilters } from '@/context/FilterContext'
import { format } from 'date-fns'
import { useState } from 'react'
import { clsx } from 'clsx'
import type { DateRangePreset } from '@/context/FilterContext'

const DATE_PRESETS: { label: string; value: DateRangePreset }[] = [
  { label: 'Today',      value: 'today' },
  { label: 'Yesterday',  value: 'yesterday' },
  { label: '7 Days',     value: '7d' },
  { label: '30 Days',    value: '30d' },
  { label: '90 Days',    value: '90d' },
  { label: 'This Month', value: 'this_month' },
  { label: 'Last Month', value: 'last_month' },
]

export function TopBar({ title }: { title?: string }) {
  const { preset, dateRange, setPreset, comparePrevious, setComparePrevious } = useFilters()
  const [darkMode, setDarkMode] = useState(true)

  function toggleTheme() {
    setDarkMode(!darkMode)
    document.documentElement.classList.toggle('dark')
  }

  return (
    <header className="h-14 border-b border-white/[0.06] bg-[#0a0a14]/80 backdrop-blur-sm flex items-center px-5 gap-3 flex-shrink-0">
      {title && (
        <h1 className="text-white font-semibold text-sm mr-3 hidden md:block whitespace-nowrap">{title}</h1>
      )}

      {/* Date range selector */}
      <div className="flex items-center gap-0.5 flex-wrap">
        {DATE_PRESETS.map(p => (
          <button
            key={p.value}
            onClick={() => setPreset(p.value)}
            className={clsx(
              'px-2 py-1 rounded text-xs font-medium transition-all duration-150',
              preset === p.value
                ? 'bg-brand-500/20 text-brand-300 border border-brand-500/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-white/[0.05]'
            )}
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Date display */}
      <div className="text-[11px] text-slate-500 hidden lg:block ml-2 whitespace-nowrap">
        {format(dateRange.from, 'MMM d')} — {format(dateRange.to, 'MMM d, yyyy')}
      </div>

      {/* Compare toggle */}
      <label className="flex items-center gap-1.5 cursor-pointer ml-2 hidden xl:flex">
        <button
          onClick={() => setComparePrevious(!comparePrevious)}
          className={clsx(
            'w-8 h-4 rounded-full transition-colors duration-200 relative',
            comparePrevious ? 'bg-brand-500' : 'bg-white/10'
          )}
        >
          <div className={clsx(
            'absolute top-0.5 w-3 h-3 rounded-full bg-white transition-transform duration-200',
            comparePrevious ? 'translate-x-4' : 'translate-x-0.5'
          )} />
        </button>
        <span className="text-[11px] text-slate-400">Compare</span>
      </label>

      <div className="ml-auto flex items-center gap-1">
        <button className="p-2 rounded-lg hover:bg-white/[0.05] text-slate-400 hover:text-slate-200 transition-colors">
          <Search size={14} />
        </button>
        <button
          onClick={() => window.location.reload()}
          className="p-2 rounded-lg hover:bg-white/[0.05] text-slate-400 hover:text-slate-200 transition-colors"
          title="Refresh data"
        >
          <RefreshCw size={14} />
        </button>
        <button className="p-2 rounded-lg hover:bg-white/[0.05] text-slate-400 hover:text-slate-200 transition-colors relative">
          <Bell size={14} />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-red-500 rounded-full" />
        </button>
        <button
          onClick={toggleTheme}
          className="p-2 rounded-lg hover:bg-white/[0.05] text-slate-400 hover:text-slate-200 transition-colors"
        >
          {darkMode ? <Sun size={14} /> : <Moon size={14} />}
        </button>
      </div>
    </header>
  )
}
