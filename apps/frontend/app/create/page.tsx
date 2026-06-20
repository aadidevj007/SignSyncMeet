'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/lib/auth-context'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { Video, Lock, Settings, ArrowLeft, Copy, Check, Eye, EyeOff, Hand, Mic, Users, Share2, MessageSquare } from 'lucide-react'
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

export default function CreateMeetingPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [formData, setFormData] = useState({
    meetingName: '',
    enableLobby: true,
    enableSignToText: true,
    enableSpeechToText: true,
    password: '',
    enablePassword: false,
    allowScreenShare: true,
    allowChat: true,
    allowRecordings: false,
  })
  const [creating, setCreating] = useState(false)
  const [meetingId, setMeetingId] = useState('')
  const [meetingLink, setMeetingLink] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [copied, setCopied] = useState<'id' | 'link' | null>(null)

  useEffect(() => {
    if (!loading && !user) router.push('/login?redirect=/create')
  }, [user, loading, router])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target
    setFormData(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }))
  }

  const generateMeetingId = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
    return Array.from({ length: 8 }, () => chars[Math.floor(Math.random() * chars.length)]).join('')
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.meetingName.trim()) { toast.error('Please enter a meeting name'); return }
    if (formData.enablePassword && !formData.password.trim()) { toast.error('Please enter a password'); return }
    setCreating(true)
    try {
      const id = generateMeetingId()
      setMeetingId(id)
      setMeetingLink(`${window.location.origin}/meet/${id}`)
      toast.success('Meeting created!')
    } catch { toast.error('Failed to create meeting') }
    finally { setCreating(false) }
  }

  const copy = async (text: string, key: 'id' | 'link') => {
    await navigator.clipboard.writeText(text).catch(() => {})
    setCopied(key)
    toast.success('Copied!')
    setTimeout(() => setCopied(null), 2000)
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
        className="relative z-10 w-full max-w-2xl"
      >
        <motion.button
          onClick={() => router.push('/')}
          className="flex items-center gap-2 text-slate-500 hover:text-slate-800 text-sm mb-8 transition-colors group font-medium"
          whileHover={{ x: -3 }}
        >
          <ArrowLeft className="w-4 h-4 group-hover:text-[#2563eb] transition-colors" />
          Back to home
        </motion.button>

        <AnimatePresence mode="wait">
          {meetingId ? (
            /* ── SUCCESS STATE ── */
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.5, ease: [0.34, 1.56, 0.64, 1] }}
              className="glass-card p-8 aurora-border text-center"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, duration: 0.5, ease: [0.34, 1.56, 0.64, 1] }}
                className="w-20 h-20 rounded-3xl bg-gradient-to-br from-[#2563eb] to-[#7c3aed] flex items-center justify-center mx-auto mb-6"
                style={{ boxShadow: '0 8px 24px rgba(37,99,235,0.25)' }}
              >
                <Video className="w-10 h-10 text-white" />
              </motion.div>
              <h1 className="text-3xl font-display font-extrabold text-[#0f172a] mb-2">Meeting Ready! 🎉</h1>
              <p className="text-slate-500 mb-8 font-medium">Share the details below with your participants.</p>

              <div className="space-y-5 text-left mb-8">
                {/* Meeting ID */}
                <div>
                  <label className="block text-xs font-mono font-bold text-[#2563eb] uppercase tracking-wider mb-2">Meeting ID</label>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 bg-white border border-slate-200 rounded-xl px-4 py-3 font-mono text-xl font-bold text-slate-800 tracking-widest text-center shadow-sm">
                      {meetingId}
                    </div>
                    <motion.button
                      whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                      onClick={() => copy(meetingId, 'id')}
                      className="w-12 h-12 rounded-xl flex items-center justify-center transition-all"
                      style={{
                        background: copied === 'id' ? 'rgba(5,150,105,0.1)' : 'rgba(37,99,235,0.06)',
                        border: `1.5px solid ${copied === 'id' ? 'rgba(5,150,105,0.3)' : 'rgba(37,99,235,0.15)'}`,
                      }}
                    >
                      {copied === 'id' ? <Check className="w-4 h-4 text-[#059669]" /> : <Copy className="w-4 h-4 text-[#2563eb]" />}
                    </motion.button>
                  </div>
                </div>

                {/* Meeting Link */}
                <div>
                  <label className="block text-xs font-mono font-bold text-[#7c3aed] uppercase tracking-wider mb-2">Meeting Link</label>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 bg-white border border-slate-200 rounded-xl px-4 py-3 font-mono text-xs text-slate-600 truncate shadow-sm">
                      {meetingLink}
                    </div>
                    <motion.button
                      whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                      onClick={() => copy(meetingLink, 'link')}
                      className="w-12 h-12 rounded-xl flex items-center justify-center transition-all"
                      style={{
                        background: copied === 'link' ? 'rgba(5,150,105,0.1)' : 'rgba(124,58,237,0.06)',
                        border: `1.5px solid ${copied === 'link' ? 'rgba(5,150,105,0.3)' : 'rgba(124,58,237,0.15)'}`,
                      }}
                    >
                      {copied === 'link' ? <Check className="w-4 h-4 text-[#059669]" /> : <Copy className="w-4 h-4 text-[#7c3aed]" />}
                    </motion.button>
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <motion.button
                  whileHover={{ scale: 1.03, y: -2 }} whileTap={{ scale: 0.97 }}
                  onClick={() => router.push(`/meet/${meetingId}`)}
                  className="btn btn-primary flex-1 py-3.5 text-base"
                >
                  <Video className="w-5 h-5" /> Join Now
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.03, y: -2 }} whileTap={{ scale: 0.97 }}
                  onClick={() => { setMeetingId(''); setMeetingLink('') }}
                  className="btn btn-ghost flex-1 py-3.5 text-base"
                >
                  New Meeting
                </motion.button>
              </div>
            </motion.div>
          ) : (
            /* ── FORM STATE ── */
            <motion.div key="form" className="glass-card p-8 aurora-border">
              {/* Header */}
              <div className="flex items-center gap-4 mb-8">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#2563eb] to-[#7c3aed] flex items-center justify-center"
                  style={{ boxShadow: '0 8px 24px rgba(37,99,235,0.2)' }}>
                  <Video className="w-7 h-7 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-display font-extrabold text-[#0f172a]">Create Meeting</h1>
                  <p className="text-slate-500 text-sm font-medium">Set up your AI-powered conference</p>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Meeting Name */}
                <div>
                  <label className="block text-xs font-mono font-bold text-[#2563eb] uppercase tracking-wider mb-2">
                    Meeting Name *
                  </label>
                  <input
                    name="meetingName" type="text" value={formData.meetingName}
                    onChange={handleChange} required placeholder="e.g. Team Standup"
                    className="input-neon"
                  />
                </div>

                {/* Features & Security */}
                <div className="grid sm:grid-cols-2 gap-8">
                  <div>
                    <h3 className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                      <Settings className="w-3.5 h-3.5" /> Features
                    </h3>
                    <div className="space-y-4">
                      {[
                        { key: 'enableSignToText', icon: Hand, label: 'Sign → Text AI', color: '#2563eb' },
                        { key: 'enableSpeechToText', icon: Mic, label: 'Voice → Text', color: '#7c3aed' },
                        { key: 'allowScreenShare', icon: Share2, label: 'Screen Sharing', color: '#ec4899' },
                        { key: 'allowChat', icon: MessageSquare, label: 'Chat & Q&A', color: '#059669' },
                        { key: 'enableLobby', icon: Users, label: 'Meeting Lobby', color: '#d97706' },
                      ].map(item => (
                        <label key={item.key} className="flex items-center gap-3 cursor-pointer group">
                          <div className="relative">
                            <input type="checkbox" name={item.key}
                              checked={(formData as any)[item.key]} onChange={handleChange}
                              className="sr-only" />
                            <div className={`w-10 h-5 rounded-full transition-all duration-300 relative ${(formData as any)[item.key] ? '' : 'bg-slate-200/60'}`}
                              style={{
                                background: (formData as any)[item.key] ? `${item.color}15` : undefined,
                                border: `1.5px solid ${(formData as any)[item.key] ? item.color : 'rgba(0,0,0,0.1)'}`
                              }}
                              onClick={() => setFormData(prev => ({ ...prev, [item.key]: !(prev as any)[item.key] }))}
                            >
                              <div className={`absolute top-[1px] w-4 h-4 rounded-full transition-all duration-300 ${(formData as any)[item.key] ? 'left-5' : 'left-0.5 bg-slate-400/80'}`}
                                style={{ background: (formData as any)[item.key] ? item.color : undefined }} />
                            </div>
                          </div>
                          <span style={{ color: (formData as any)[item.key] ? item.color : '#94a3b8' }} className="transition-colors"><item.icon className="w-4 h-4" /></span>
                          <span className={`text-sm font-semibold transition-colors ${(formData as any)[item.key] ? 'text-slate-800' : 'text-slate-400'}`}>{item.label}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                      <Lock className="w-3.5 h-3.5" /> Security
                    </h3>
                    <label className="flex items-center gap-3 cursor-pointer mb-5">
                      <div className="relative">
                        <input type="checkbox" name="enablePassword"
                          checked={formData.enablePassword} onChange={handleChange} className="sr-only" />
                        <div className={`w-10 h-5 rounded-full transition-all duration-300 ${formData.enablePassword ? '' : 'bg-slate-200/60'}`}
                          style={{
                            background: formData.enablePassword ? 'rgba(236,72,153,0.15)' : undefined,
                            border: `1.5px solid ${formData.enablePassword ? '#ec4899' : 'rgba(0,0,0,0.1)'}`
                          }}
                          onClick={() => setFormData(prev => ({ ...prev, enablePassword: !prev.enablePassword }))}
                        >
                          <div className={`absolute top-[1px] w-4 h-4 rounded-full transition-all duration-300 ${formData.enablePassword ? 'left-5 bg-[#ec4899]' : 'left-0.5 bg-slate-400/80'}`} />
                        </div>
                      </div>
                      <span style={{ color: formData.enablePassword ? '#ec4899' : '#94a3b8' }} className="transition-colors"><Lock className="w-4 h-4" /></span>
                      <span className={`text-sm font-semibold transition-colors ${formData.enablePassword ? 'text-slate-800' : 'text-slate-400'}`}>Require Password</span>
                    </label>
                    <AnimatePresence>
                      {formData.enablePassword && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="relative overflow-hidden"
                        >
                          <input
                            type={showPassword ? 'text' : 'password'}
                            name="password" value={formData.password} onChange={handleChange}
                            placeholder="Meeting password" className="input-neon pr-12 font-medium"
                          />
                          <button type="button" onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 transition-colors">
                            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>

                <motion.button
                  type="submit" disabled={creating}
                  whileHover={{ scale: creating ? 1 : 1.02, y: creating ? 0 : -2 }}
                  whileTap={{ scale: 0.98 }}
                  className="btn btn-primary w-full py-4 text-base disabled:opacity-50 disabled:cursor-not-allowed mt-4"
                >
                  {creating ? (
                    <span className="flex items-center gap-2">
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Creating...
                    </span>
                  ) : (
                    <><Video className="w-5 h-5" /> Create Meeting</>
                  )}
                </motion.button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  )
}

