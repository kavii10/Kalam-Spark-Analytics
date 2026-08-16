import { TrendingUp, TrendingDown, Minus } from 'lucide-react'
import { clsx } from 'clsx'
import { AreaChart, Area, ResponsiveContainer } from 'recharts'

interface SparklinePoint { date: string; value: number }

interface KPICardProps {
  label: string
  value: string | number
  previousValue?: string | number
  changePct?: number
  sparkline?: SparklinePoint[]
  prefix?: string
  suffix?: string
  icon?: React.ElementType
  iconColor?: string
  loading?: boolean
  description?: string
  trend?: 'positive-good' | 'positive-bad' | 'negative-good' | 'negative-bad'
}

function formatNumber(n: string | number): string {
  const num = typeof n === 'string' ? parseFloat(n) : n
  if (isNaN(num)) return String(n)
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`
  if (num >= 1_000)    return `${(num / 1_000).toFixed(1)}K`
  return num % 1 === 0 ? num.toLocaleString() : num.toFixed(2)
}

export function KPICard({
  label, value, previousValue, changePct, sparkline,
  prefix = '', suffix = '', icon: Icon, iconColor = 'text-brand-400',
  loading = false, description, trend = 'positive-good',
}: KPICardProps) {
  const isPositive = (changePct ?? 0) > 0
  const isNegative = (changePct ?? 0) < 0

  // Determine if change is good or bad based on trend type
  const isGood = trend === 'positive-good' ? isPositive :
                 trend === 'negative-good' ? isNegative :
                 trend === 'positive-bad'  ? isPositive :
                 isNegative

  const changeColor = changePct === undefined ? ''
    : isGood ? 'text-emerald-400' : 'text-red-400'

  if (loading) {
    return (
      <div className="glass-card p-5 space-y-3">
        <div className="skeleton-shimmer h-3 w-20 rounded" />
        <div className="skeleton-shimmer h-8 w-32 rounded" />
        <div className="skeleton-shimmer h-3 w-16 rounded" />
        <div className="skeleton-shimmer h-10 w-full rounded" />
      </div>
    )
  }

  return (
    <div className="glass-card-hover p-5 group cursor-default">
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <p className="kpi-label">{label}</p>
          <div className="flex items-baseline gap-1 mt-2">
            {prefix && <span className="text-slate-400 text-base">{prefix}</span>}
            <span className="kpi-number">{formatNumber(value)}</span>
            {suffix && <span className="text-slate-400 text-base">{suffix}</span>}
          </div>

          {changePct !== undefined && (
            <div className={clsx('flex items-center gap-1 mt-1.5 text-xs font-medium', changeColor)}>
              {isPositive ? <TrendingUp size={11} /> : isNegative ? <TrendingDown size={11} /> : <Minus size={11} />}
              <span>{Math.abs(changePct).toFixed(1)}%</span>
              {previousValue !== undefined && (
                <span className="text-slate-500 font-normal ml-1">
                  vs {prefix}{formatNumber(previousValue)}{suffix}
                </span>
              )}
            </div>
          )}

          {description && (
            <p className="text-[11px] text-slate-500 mt-1">{description}</p>
          )}
        </div>

        {Icon && (
          <div className={clsx('p-2.5 rounded-xl bg-white/[0.04] flex-shrink-0 group-hover:bg-white/[0.07] transition-colors', iconColor)}>
            <Icon size={18} />
          </div>
        )}
      </div>

      {sparkline && sparkline.length > 1 && (
        <div className="mt-4 h-10">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={sparkline} margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
              <defs>
                <linearGradient id={`grad-${label}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#6366f1" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
              </defs>
              <Area
                type="monotone"
                dataKey="value"
                stroke="#6366f1"
                strokeWidth={1.5}
                fill={`url(#grad-${label})`}
                dot={false}
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  )
}
