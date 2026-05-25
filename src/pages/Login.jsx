import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Zap, Eye, EyeOff } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const QUICK_ROLES = [
  { label: 'Admin',     email: 'admin@wsr.com',   password: 'Admin123' },
  { label: 'Lead',      email: 'lead@wsr.com',    password: 'Lead123' },
  { label: 'Developer', email: 'dev@wsr.com',     password: 'Dev123' },
]

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    await new Promise(r => setTimeout(r, 350))
    const ok = login(email, password)
    if (ok) navigate('/dashboard')
    else setError('Invalid email or password.')
    setLoading(false)
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 px-4">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl mb-4" style={{ background: 'linear-gradient(135deg, #7B2CBF, #A855F7)' }}>
            <Zap className="w-7 h-7 text-white" />
          </div>
          <h1 className="text-[22px] font-bold text-gray-900">WSR Platform</h1>
          <p className="text-[12px] italic text-gray-400 mt-0.5">weekly pulse of every project</p>
        </div>

        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-7">
          {/* Quick select */}
          <div className="mb-5">
            <p className="text-[10px] text-gray-500 uppercase tracking-wider font-semibold mb-2">Quick sign-in</p>
            <div className="flex gap-2">
              {QUICK_ROLES.map(r => (
                <button
                  key={r.label}
                  type="button"
                  onClick={() => { setEmail(r.email); setPassword(r.password); setError('') }}
                  className="flex-1 py-1.5 text-[11px] font-medium border border-gray-200 rounded-lg hover:border-purple-300 hover:bg-purple-50 hover:text-purple-700 transition-colors text-gray-600"
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3 mb-5">
            <div className="flex-1 h-px bg-gray-100" />
            <span className="text-[10px] text-gray-400">or sign in manually</span>
            <div className="flex-1 h-px bg-gray-100" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label className="block text-[11px] font-medium text-gray-700 mb-1">Email</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="you@wsr.com"
                className="w-full px-3 py-2 text-[12px] border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-300 focus:border-purple-300 transition-colors"
                required
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-gray-700 mb-1">Password</label>
              <div className="relative">
                <input
                  type={showPw ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3 py-2 pr-9 text-[12px] border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-300 focus:border-purple-300 transition-colors"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPw(s => !s)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPw ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            {error && (
              <p className="text-[11px] text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{error}</p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 text-[12px] font-semibold text-white rounded-lg transition-all hover:opacity-90 active:scale-[0.99] disabled:opacity-60"
              style={{ background: 'linear-gradient(135deg, #7B2CBF, #A855F7)' }}
            >
              {loading ? 'Signing in…' : 'Sign in'}
            </button>
          </form>
        </div>

        <p className="text-center text-[10px] text-gray-400 mt-4">
          WSR Platform v2 · Internal use only
        </p>
      </div>
    </div>
  )
}
