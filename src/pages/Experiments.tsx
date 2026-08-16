import { useExperiments } from '@/hooks/useAnalytics'
import { EmptyState, ErrorState } from '@/components/ui/EmptyState'
import { FlaskConical, Play, Pause, CheckCircle, Archive } from 'lucide-react'
import { format } from 'date-fns'

const STATUS_ICONS: Record<string, React.ElementType> = {
  running:   Play,
  paused:    Pause,
  completed: CheckCircle,
  archived:  Archive,
  draft:     FlaskConical,
}

const STATUS_STYLES: Record<string, string> = {
  running:   'badge-green',
  paused:    'badge-yellow',
  completed: 'badge-blue',
  archived:  'badge text-slate-400 border-slate-700',
  draft:     'badge text-slate-400 border-slate-700',
}

export default function ExperimentsPage() {
  const { data: experiments, isLoading, error, refetch } = useExperiments()
  if (error) return <ErrorState message={(error as Error).message} retry={() => void refetch()} />

  const running   = experiments?.filter(e => e.status === 'running').length ?? 0
  const completed = experiments?.filter(e => e.status === 'completed').length ?? 0

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Experiments &amp; A/B Tests</h1>
          <p className="text-slate-400 text-sm mt-1">Track experiments, variants, and statistical results.</p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="glass-card p-4 text-center">
          <div className="text-2xl font-bold text-emerald-400">{running}</div>
          <div className="text-xs text-slate-400 mt-1">Running</div>
        </div>
        <div className="glass-card p-4 text-center">
          <div className="text-2xl font-bold text-blue-400">{completed}</div>
          <div className="text-xs text-slate-400 mt-1">Completed</div>
        </div>
        <div className="glass-card p-4 text-center">
          <div className="text-2xl font-bold text-white">{experiments?.length ?? 0}</div>
          <div className="text-xs text-slate-400 mt-1">Total</div>
        </div>
      </div>

      <div className="glass-card p-6">
        <h2 className="section-title mb-4">Experiment List</h2>
        {isLoading ? (
          <div className="space-y-3">{[1,2,3].map(i=><div key={i} className="skeleton-shimmer h-20 rounded-xl" />)}</div>
        ) : !experiments?.length ? (
          <EmptyState icon={FlaskConical} title="No experiments yet"
            description="Create experiments via the Supabase table or API. Track experiment exposures using the experiment_exposed event."
            action={
              <div className="text-xs text-slate-500 font-mono bg-white/[0.04] border border-white/[0.08] rounded-lg p-3 text-left">
                INSERT INTO experiments (experiment_id, name, status)<br/>
                VALUES ('short_vs_long_roadmap', 'Short vs Long Roadmap', 'draft');
              </div>
            }
          />
        ) : (
          <div className="space-y-3">
            {experiments.map(exp => {
              const Icon = STATUS_ICONS[exp.status] ?? FlaskConical
              return (
                <div key={exp.id} className="glass-card p-5 hover:border-brand-500/20 transition-all">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className={STATUS_STYLES[exp.status] ?? 'badge'}>
                          <Icon size={10} className="mr-1" />
                          {exp.status}
                        </span>
                        <span className="text-white font-semibold">{exp.name}</span>
                      </div>
                      {exp.hypothesis && <p className="text-sm text-slate-400 mb-2">{exp.hypothesis}</p>}
                      <div className="flex items-center gap-4 text-xs text-slate-500">
                        {exp.success_metric && <span>Metric: <span className="text-slate-300">{exp.success_metric}</span></span>}
                        {exp.start_date && <span>Started: {format(new Date(exp.start_date), 'MMM d, yyyy')}</span>}
                        {exp.end_date && <span>Ends: {format(new Date(exp.end_date), 'MMM d, yyyy')}</span>}
                      </div>
                    </div>
                  </div>

                  {Array.isArray(exp.variants) && exp.variants.length > 0 && (
                    <div className="mt-3 flex gap-2 flex-wrap">
                      <span className="badge-blue">Control: {exp.control_name}</span>
                      {(exp.variants as Array<{name: string}>).map(v => (
                        <span key={v.name} className="badge-purple">Variant: {v.name}</span>
                      ))}
                    </div>
                  )}

                  <p className="text-[10px] text-slate-600 mt-3 italic">
                    ⚠️ Statistical significance will only be reported when sample sizes are sufficient.
                  </p>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
