'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/lib/auth-context'
import { useRouter, useSearchParams } from 'next/navigation'
import { motion } from 'framer-motion'
import { Eye, EyeOff, Mail, Lock, ArrowLeft, Hand } from 'lucide-react'
import toast from 'react-hot-toast'
import { LogoMark } from '@/components/Logo'

/* ─── Animated Light Background ─── */
function LightBg() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none" style={{ background: 'var(--grad-hero)' }}>
      <motion.div className="absolute w-[700px] h-[700px] rounded-full -top-60 -left-40 pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(37,99,235,0.12) 0%, transparent 70%)', filter: 'blur(60px)' }}
        animate={{ scale: [1, 1.15, 1], x: [0, 30, 0] }} transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }} />
      <motion.div className="absolute w-[500px] h-[500px] rounded-full -bottom-32 -right-20 pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(124,58,237,0.1) 0%, transparent 70%)', filter: 'blur(60px)' }}
        animate={{ scale: [1, 1.2, 1], y: [0, 25, 0] }} transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut', delay: 4 }} />
      <div className="absolute inset-0 grid-overlay" />
    </div>
  )
}

/* ─── Floating Label Input ─── */
interface InputProps {
  id: string; type: string; value: string
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void
  label: string; icon: React.ReactNode
  placeholder?: string; required?: boolean; rightElement?: React.ReactNode
}
function FloatingInput({ id, type, value, onChange, label, icon, required, rightElement }: InputProps) {
  const [focused, setFocused] = useState(false)
  const lifted = focused || value.length > 0
  return (
    <div className="relative">
      <div className="relative rounded-2xl overflow-hidden transition-all duration-300"
        style={{
          border: `1.5px solid ${focused ? '#2563eb' : 'rgba(0,0,0,0.1)'}`,
          boxShadow: focused ? '0 0 0 3px rgba(37,99,235,0.08), 0 2px 8px rgba(37,99,235,0.1)' : '0 1px 3px rgba(0,0,0,0.04)',
          background: focused ? '#ffffff' : 'rgba(255,255,255,0.85)',
        }}>
        <div className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: focused ? '#2563eb' : '#94a3b8' }}>
          {icon}
        </div>
        <input
          id={id} type={type} value={value} onChange={onChange}
          onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
          required={required}
          className="w-full bg-transparent pl-12 pr-12 pt-5 pb-2 text-base outline-none placeholder-transparent peer"
          placeholder={label}
          style={{ color: '#0f172a' }}
          autoComplete={type === 'password' ? 'current-password' : type === 'email' ? 'email' : 'off'}
        />
        <label
          htmlFor={id}
          className={`absolute left-12 transition-all duration-200 pointer-events-none ${
            lifted ? 'top-2 text-[10px] font-bold tracking-wider uppercase' : 'top-1/2 -translate-y-1/2 text-sm'
          }`}
          style={{ color: lifted ? '#2563eb' : '#94a3b8' }}
        >
          {label}
        </label>
        {rightElement && <div className="absolute right-4 top-1/2 -translate-y-1/2">{rightElement}</div>}
      </div>
    </div>
  )
}

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const { signIn, signInWithGoogle, user } = useAuth()
  const router = useRouter()
  const searchParams = useSearchParams()
  const redirectTo = searchParams.get('redirect') || '/'

  useEffect(() => { if (user) router.push(redirectTo) }, [user, router, redirectTo])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email || !password) { toast.error('Please fill in all fields'); return }
    setLoading(true)
    try { await signIn(email, password); toast.success('Welcome back!'); router.push(redirectTo) }
    catch (error: any) { toast.error(error.message || 'Failed to sign in') }
    finally { setLoading(false) }
  }

  const handleGoogleSignIn = async () => {
    setLoading(true)
    try { await signInWithGoogle(); toast.success('Signed in with Google!'); router.push(redirectTo) }
    catch (error: any) { toast.error(error.message || 'Failed to sign in with Google') }
    finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen relative flex items-center justify-center px-4 py-12" style={{ background: '#f0f4ff' }}>
      <LightBg />

      <motion.div
        initial={{ opacity: 0, y: 40, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, ease: [0.34, 1.56, 0.64, 1] }}
        className="relative z-10 w-full max-w-md"
      >
        {/* Back */}
        <motion.button onClick={() => router.push('/')}
          className="flex items-center gap-2 text-sm mb-8 transition-colors group"
          style={{ color: '#94a3b8' }}
          whileHover={{ x: -3 }}
          onMouseEnter={e => (e.currentTarget.style.color = '#334155')}
          onMouseLeave={e => (e.currentTarget.style.color = '#94a3b8')}
        >
          <ArrowLeft className="w-4 h-4" />
          Back to home
        </motion.button>

        {/* Card */}
        <div className="glass-card p-9 aurora-border">

          {/* Header */}
          <div className="flex flex-col items-center mb-8">
            <motion.div
              className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4"
              style={{ background: 'linear-gradient(135deg, #2563eb, #7c3aed)', boxShadow: '0 8px 24px rgba(37,99,235,0.3)' }}
              animate={{ boxShadow: ['0 8px 24px rgba(37,99,235,0.3)', '0 8px 24px rgba(124,58,237,0.4)', '0 8px 24px rgba(37,99,235,0.3)'] }}
              transition={{ duration: 3, repeat: Infinity }}
            >
              <Hand className="w-8 h-8 text-white" strokeWidth={2.5} />
            </motion.div>
            <h1 className="text-2xl font-display font-extrabold tracking-tight" style={{ color: '#0f172a' }}>Welcome back</h1>
            <p className="text-sm mt-1.5" style={{ color: '#94a3b8' }}>Sign in to your SignSync account</p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <FloatingInput id="email" type="email" value={email} onChange={e => setEmail(e.target.value)}
              label="Email address" icon={<Mail className="w-4 h-4" />} required />
            <FloatingInput id="password" type={showPassword ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)}
              label="Password" icon={<Lock className="w-4 h-4" />} required
              rightElement={
                <button type="button" onClick={() => setShowPassword(!showPassword)}
                  className="transition-colors" style={{ color: '#94a3b8' }}>
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              }
            />
            <motion.button
              type="submit" disabled={loading}
              whileHover={{ scale: loading ? 1 : 1.02, y: loading ? 0 : -2 }}
              whileTap={{ scale: 0.98 }}
              className="btn btn-primary w-full py-4 text-base mt-6 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Signing in...
                </span>
              ) : 'Sign In'}
            </motion.button>
          </form>

          {/* Divider */}
          <div className="flex items-center gap-4 my-6">
            <div className="flex-1 h-px" style={{ background: 'rgba(0,0,0,0.08)' }} />
            <span className="text-xs font-medium" style={{ color: '#94a3b8' }}>OR</span>
            <div className="flex-1 h-px" style={{ background: 'rgba(0,0,0,0.08)' }} />
          </div>

          {/* Google */}
          <motion.button
            onClick={handleGoogleSignIn} disabled={loading}
            whileHover={{ scale: 1.02, y: -1 }} whileTap={{ scale: 0.98 }}
            className="btn btn-ghost w-full py-3.5 text-sm font-medium disabled:opacity-50"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            Continue with Google
          </motion.button>

          {/* Sign up link */}
          <p className="text-center text-sm mt-6" style={{ color: '#94a3b8' }}>
            Don't have an account?{' '}
            <button onClick={() => router.push('/signup')}
              className="font-semibold transition-colors" style={{ color: '#2563eb' }}
              onMouseEnter={e => (e.currentTarget.style.color = '#1d4ed8')}
              onMouseLeave={e => (e.currentTarget.style.color = '#2563eb')}>
              Sign up free
            </button>
          </p>
        </div>
      </motion.div>
    </div>
  )
}
