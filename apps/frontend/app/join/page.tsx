'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/lib/auth-context'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { Video, Users, ArrowLeft, Eye, EyeOff, Link2, Hash } from 'lucide-react'
import toast from 'react-hot-toast'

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

export default function JoinMeetingPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [formData, setFormData] = useState({ meetingId: '', password: '', displayName: '' })
  const [joining, setJoining] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [linkInput, setLinkInput] = useState('')

  useEffect(() => {
    if (!loading && !user) router.push('/login?redirect=/join')
    if (user && !formData.displayName) {
      setFormData(prev => ({ ...prev, displayName: user.displayName || user.email?.split('@')[0] || '' }))
    }
  }, [user, loading, router])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.meetingId.trim()) { toast.error('Please enter a meeting ID'); return }
    if (!formData.displayName.trim()) { toast.error('Please enter your name'); return }
    setJoining(true)
    try {
      router.push(`/meet/${formData.meetingId.trim().toUpperCase()}`)
    } catch { toast.error('Failed to join meeting') }
    finally { setJoining(false) }
  }

  const extractFromLink = () => {
    const match = linkInput.match(/\/meet\/([A-Z0-9a-z]+)/)
    if (match) {
      setFormData(prev => ({ ...prev, meetingId: match[1].toUpperCase() }))
      toast.success('Meeting ID extracted!')
    } else {
      toast.error('Invalid meeting link format')
    }
  }

  if (loading) return (
    <div className="min-h-screen bg-[#f0f4ff] flex items-center justify-center">
      <div className="w-8 h-8 border-4 border-[#2563eb]/20 border-t-[#2563eb] rounded-full animate-spin" />
    </div>
  )

  return (
    <div className="min-h-screen relative overflow-hidden flex items-center justify-center px-4 py-12" style={{ background: '#f0f4ff' }}>
      <LightBg />

      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, ease: [0.34, 1.56, 0.64, 1] }}
        className="relative z-10 w-full max-w-md"
      >
        <motion.button
          onClick={() => router.push('/')}
          className="flex items-center gap-2 text-slate-500 hover:text-slate-800 text-sm mb-8 transition-colors group font-medium"
          whileHover={{ x: -3 }}
        >
          <ArrowLeft className="w-4 h-4 group-hover:text-[#2563eb]" />
          Back to home
        </motion.button>

        <div className="glass-card p-8 aurora-border">
          {/* Header */}
          <div className="flex items-center gap-4 mb-8">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#7c3aed] to-[#ec4899] flex items-center justify-center"
              style={{ boxShadow: '0 8px 24px rgba(124,58,237,0.2)' }}>
              <Users className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-display font-extrabold text-[#0f172a]">Join Meeting</h1>
              <p className="text-slate-500 text-sm font-medium">Enter meeting details to connect</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Meeting ID */}
            <div>
              <label className="block text-xs font-mono font-bold text-[#2563eb] uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <Hash className="w-3.5 h-3.5" /> Meeting ID *
              </label>
              <input
                name="meetingId" type="text" value={formData.meetingId}
                onChange={handleChange} required
                placeholder="e.g. ABCD1234"
                className="input-neon text-center font-mono text-xl font-bold tracking-widest uppercase"
              />
            </div>

            {/* Display Name */}
            <div>
              <label className="block text-xs font-mono font-bold text-[#7c3aed] uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5" /> Your Name *
              </label>
              <input
                name="displayName" type="text" value={formData.displayName}
                onChange={handleChange} required
                placeholder="How you'll appear in the meeting"
                className="input-neon font-medium"
              />
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-mono font-bold text-slate-400 uppercase tracking-wider mb-2">
                Password (if required)
              </label>
              <div className="relative">
                <input
                  name="password" type={showPassword ? 'text' : 'password'} value={formData.password}
                  onChange={handleChange} placeholder="Optional meeting password"
                  className="input-neon pr-12 font-medium"
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 transition-colors">
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <motion.button
              type="submit" disabled={joining}
              whileHover={{ scale: joining ? 1 : 1.02, y: joining ? 0 : -2 }}
              whileTap={{ scale: 0.98 }}
              className="btn btn-primary w-full py-4 text-base disabled:opacity-50 mt-2"
            >
              {joining ? (
                <span className="flex items-center justify-center gap-2">
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Joining...
                </span>
              ) : (
                <><Video className="w-5 h-5" />Join Meeting</>
              )}
            </motion.button>
          </form>

          {/* Or paste link */}
          <div className="mt-6 pt-6 border-t border-slate-100">
            <p className="text-xs font-mono text-slate-400 uppercase tracking-wider text-center mb-4">Or paste a meeting link</p>
            <div className="flex gap-2">
              <input
                type="text" value={linkInput} onChange={e => setLinkInput(e.target.value)}
                placeholder="https://...signsync.../meet/XXXX"
                className="input-neon flex-1 text-sm font-medium"
              />
              <motion.button
                whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                onClick={extractFromLink}
                className="btn btn-outline py-2 px-4"
              >
                <Link2 className="w-4 h-4 text-[#2563eb]" />
              </motion.button>
            </div>
          </div>

          {/* Create link */}
          <p className="text-center text-slate-500 text-sm mt-6 font-medium">
            Don't have a meeting?{' '}
            <button onClick={() => router.push('/create')} className="text-[#2563eb] hover:text-[#1d4ed8] font-semibold transition-colors">
              Create one
            </button>
          </p>
        </div>
      </motion.div>
    </div>
  )
}

