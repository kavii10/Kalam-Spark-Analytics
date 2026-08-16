import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { Eye, EyeOff, Lock, Mail, AlertCircle, Loader2 } from 'lucide-react'

export default function LoginPage() {
  const { signIn, isConfigured } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)
    const { error } = await signIn(email, password)
    setLoading(false)
    if (error) {
      setError('Invalid credentials or insufficient permissions. Only authorized founders and admins can access this console.')
    } else {
      navigate('/')
    }
  }

  if (!isConfigured) {
    return (
      <div className="min-h-screen bg-[#0f0f1a] flex items-center justify-center p-4">
        <div className="max-w-md w-full">
          <div className="glass-card p-8 text-center space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center mx-auto mb-4">
              <AlertCircle size={28} className="text-amber-400" />
            </div>
            <h2 className="text-white font-bold text-xl">Setup Required</h2>
            <p className="text-slate-400 text-sm leading-relaxed">
              Supabase credentials are not configured. Copy <code className="text-brand-400 bg-white/[0.08] px-1.5 py-0.5 rounded text-xs">.env.example</code> to <code className="text-brand-400 bg-white/[0.08] px-1.5 py-0.5 rounded text-xs">.env.local</code> and add your Supabase URL and publishable key.
            </p>
            <div className="text-left bg-white/[0.04] border border-white/[0.08] rounded-lg p-4 font-mono text-xs text-slate-300 space-y-1">
              <div><span className="text-slate-500">VITE_SUPABASE_URL=</span><span className="text-emerald-400">your_url</span></div>
              <div><span className="text-slate-500">VITE_SUPABASE_PUBLISHABLE_KEY=</span><span className="text-emerald-400">your_key</span></div>
            </div>
            <p className="text-[11px] text-slate-500">
              See <strong className="text-slate-400">.env.example</strong> and <strong className="text-slate-400">README.md</strong> for setup instructions.
            </p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#0f0f1a] flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -left-40 w-80 h-80 bg-brand-600/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -right-40 w-80 h-80 bg-purple-600/10 rounded-full blur-3xl" />
      </div>

      <div className="w-full max-w-sm relative z-10 animate-slide-up">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-gradient-brand flex items-center justify-center mx-auto mb-4 shadow-glow">
            <span className="text-white font-bold text-xl">KS</span>
          </div>
          <h1 className="text-white font-bold text-2xl">Kalam Spark</h1>
          <p className="text-slate-400 text-sm mt-1">Intelligence Console</p>
          <p className="text-slate-600 text-xs mt-2">Private founder access only</p>
        </div>

        {/* Login form */}
        <div className="glass-card p-6 space-y-4">
          <form onSubmit={(e) => { void handleSubmit(e) }} className="space-y-4">
            {/* Email */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-400 block">Email</label>
              <div className="relative">
                {!email && <Mail size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 transition-opacity" />}
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  required
                  autoComplete="off"
                  placeholder="Enter email address"
                  className={`input-field ${email ? 'pl-3' : 'pl-9'}`}
                />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-400 block">Password</label>
              <div className="relative">
                {!password && <Lock size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 transition-opacity" />}
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                  autoComplete="new-password"
                  placeholder="Enter password"
                  className={`input-field ${password ? 'pl-3' : 'pl-9'} pr-10`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
                >
                  {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>
            </div>

            {/* Error */}
            {error && (
              <div className="flex items-start gap-2 bg-red-500/10 border border-red-500/20 rounded-lg p-3 animate-fade-in">
                <AlertCircle size={14} className="text-red-400 flex-shrink-0 mt-0.5" />
                <p className="text-red-400 text-xs leading-relaxed">{error}</p>
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full flex items-center justify-center gap-2 mt-2"
            >
              {loading ? (
                <>
                  <Loader2 size={14} className="animate-spin" />
                  Signing in…
                </>
              ) : (
                'Access Console'
              )}
            </button>
          </form>
        </div>

        <p className="text-center text-[11px] text-slate-600 mt-6">
          🔒 Secure private access — unauthorized logins are logged.
        </p>
      </div>
    </div>
  )
}
