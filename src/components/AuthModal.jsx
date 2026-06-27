import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, User, Mail, Lock, Eye, EyeOff, AlertCircle } from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'

export default function AuthModal({ onClose }) {
  const { login, register } = useAuth()
  const [tab,      setTab]  = useState('login')  // 'login' | 'register'
  const [loading,  setLoading]  = useState(false)
  const [error,    setError]    = useState('')
  const [showPwd,  setShowPwd]  = useState(false)
  const [form,     setForm]     = useState({ username: '', email: '', password: '' })

  const set = (k) => (e) => { setForm((f) => ({ ...f, [k]: e.target.value })); setError('') }

  async function submit(e) {
    e.preventDefault()
    setLoading(true); setError('')
    try {
      if (tab === 'login') await login(form.email, form.password)
      else                 await register(form.username, form.email, form.password)
      onClose()
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.88)', backdropFilter: 'blur(6px)' }}
      onClick={(e) => e.target === e.currentTarget && onClose()}>
      <motion.div
        initial={{ scale: 0.92, opacity: 0, y: 12 }} animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="w-full max-w-sm rounded-2xl overflow-hidden shadow-2xl"
        style={{ background: '#111', border: '1px solid #222' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4" style={{ borderBottom: '1px solid #1a1a1a' }}>
          <div className="flex gap-0.5">
            {['login', 'register'].map((t) => (
              <button key={t} onClick={() => { setTab(t); setError('') }}
                className="px-3 py-1.5 rounded-lg text-sm font-sans capitalize transition-all"
                style={tab === t ? { background: '#fff', color: '#000', fontWeight: 600 }
                               : { color: '#444' }}>
                {t === 'login' ? 'Sign In' : 'Create Account'}
              </button>
            ))}
          </div>
          <button onClick={onClose} style={{ color: '#444' }}><X size={16} /></button>
        </div>

        {/* Form */}
        <form onSubmit={submit} className="px-5 py-5 space-y-3">
          <AnimatePresence mode="wait">
            {tab === 'register' && (
              <motion.div key="username" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }} style={{ overflow: 'hidden' }}>
                <Field icon={User} placeholder="Username" value={form.username} onChange={set('username')} />
              </motion.div>
            )}
          </AnimatePresence>
          <Field icon={Mail}  placeholder="Email"    type="email"    value={form.email}    onChange={set('email')} />
          <Field icon={Lock}  placeholder="Password" type={showPwd ? 'text' : 'password'} value={form.password} onChange={set('password')}
            right={<button type="button" onClick={() => setShowPwd((v) => !v)} style={{ color: '#444' }}>
              {showPwd ? <EyeOff size={14} /> : <Eye size={14} />}
            </button>} />

          {error && (
            <div className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-sans"
              style={{ background: 'rgba(255,40,40,0.08)', border: '1px solid rgba(255,40,40,0.18)', color: '#ff6666' }}>
              <AlertCircle size={12} /> {error}
            </div>
          )}

          <button type="submit" disabled={loading}
            className="w-full py-2.5 rounded-xl text-sm font-semibold font-sans transition-all mt-1"
            style={{ background: loading ? '#222' : '#fff', color: loading ? '#555' : '#000' }}>
            {loading ? 'Please wait…' : tab === 'login' ? 'Sign In' : 'Create Account'}
          </button>

          <p className="text-center text-xs font-sans" style={{ color: '#333' }}>
            {tab === 'login' ? 'No account? ' : 'Already have one? '}
            <button type="button" onClick={() => setTab(tab === 'login' ? 'register' : 'login')}
              style={{ color: '#666' }}>
              {tab === 'login' ? 'Create one →' : 'Sign in →'}
            </button>
          </p>
        </form>
      </motion.div>
    </div>
  )
}

function Field({ icon: Icon, right, ...props }) {
  return (
    <div className="flex items-center gap-2.5 rounded-xl px-3.5 py-2.5"
      style={{ background: '#1a1a1a', border: '1px solid #2a2a2a' }}>
      <Icon size={14} style={{ color: '#444', flexShrink: 0 }} />
      <input {...props}
        className="flex-1 bg-transparent text-sm font-sans outline-none placeholder-[#333] text-white"
        required autoComplete={props.type === 'password' ? 'current-password' : undefined} />
      {right}
    </div>
  )
}
