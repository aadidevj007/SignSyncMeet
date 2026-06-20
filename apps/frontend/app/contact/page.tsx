'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { useState } from 'react'
import { Mail, Phone, Send, ChevronDown, User, MessageSquare, Tag } from 'lucide-react'
import Header from '@/components/Header'
import toast from 'react-hot-toast'

function PageBg() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none" style={{
      background: 'linear-gradient(135deg, #f0f9ff 0%, #eef2ff 30%, #f5f0ff 60%, #fff0f8 100%)'
    }}>
      <motion.div className="absolute rounded-full -top-40 right-0 w-[600px] h-[600px]"
        style={{ background: 'radial-gradient(circle, rgba(124,58,237,0.1) 0%, transparent 70%)', filter: 'blur(80px)' }}
        animate={{ scale: [1, 1.1, 1] }} transition={{ duration: 20, repeat: Infinity }} />
      <motion.div className="absolute rounded-full bottom-0 -left-20 w-[500px] h-[500px]"
        style={{ background: 'radial-gradient(circle, rgba(37,99,235,0.08) 0%, transparent 70%)', filter: 'blur(80px)' }}
        animate={{ scale: [1.1, 1, 1.1] }} transition={{ duration: 18, repeat: Infinity, delay: 6 }} />
      <div className="absolute inset-0 grid-overlay" style={{ opacity: 0.5 }} />
    </div>
  )
}

const faqs = [
  { q: 'How does sign language translation work?', a: 'Our AI uses MediaPipe to detect 21 hand keypoints per frame, then a geometric classifier identifies ASL signs from joint angles and distances. The result is displayed as a caption overlay visible to all meeting participants.' },
  { q: 'Is SignSync Meet free to use?', a: 'Yes! We offer a fully free tier with all core features. You can create and join meetings, use AI sign detection, emotion detection, and voice transcription at no cost.' },
  { q: 'What sign languages are supported?', a: 'We currently support American Sign Language (ASL) with plans to expand to BSL, ISL, and others in future updates.' },
  { q: 'How secure is the platform?', a: 'All video streams are encrypted. AI processing happens on-device using WebAssembly. We use Firebase for authentication with industry-standard security. Your video never leaves your browser.' },
]

function FAQItem({ item, index }: { item: typeof faqs[0]; index: number }) {
  const [open, setOpen] = useState(false)
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
      transition={{ delay: index * 0.08 }}
      className="rounded-2xl overflow-hidden"
      style={{ background: '#ffffff', border: '1px solid rgba(0,0,0,0.07)', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
      <button onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between p-5 text-left group">
        <span className="font-semibold text-sm pr-4" style={{ color: '#0f172a' }}>{item.q}</span>
        <motion.div animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.25 }}
          className="flex-shrink-0 transition-colors" style={{ color: open ? '#2563eb' : '#94a3b8' }}>
          <ChevronDown className="w-5 h-5" />
        </motion.div>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3 }}>
            <div className="px-5 pb-5 text-sm leading-relaxed" style={{ color: '#64748b', borderTop: '1px solid rgba(0,0,0,0.06)', paddingTop: '16px' }}>
              {item.a}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

function FInput({ id, name, label, type = 'text', value, icon, onChange, required, textarea, rows }: {
  id: string; name: string; label: string; type?: string; value: string; icon: React.ReactNode
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void
  required?: boolean; textarea?: boolean; rows?: number
}) {
  const [focused, setFocused] = useState(false)
  const lifted = focused || value.length > 0
  const base = "w-full bg-transparent pl-12 pr-4 text-sm outline-none"

  return (
    <div className="relative rounded-xl overflow-hidden transition-all"
      style={{
        border: `1.5px solid ${focused ? '#2563eb' : 'rgba(0,0,0,0.1)'}`,
        boxShadow: focused ? '0 0 0 3px rgba(37,99,235,0.08)' : '0 1px 3px rgba(0,0,0,0.04)',
        background: focused ? '#ffffff' : 'rgba(255,255,255,0.85)',
      }}>
      <div className={`absolute left-4 transition-colors ${textarea ? 'top-4' : 'top-1/2 -translate-y-1/2'}`}
        style={{ color: focused ? '#2563eb' : '#94a3b8' }}>{icon}</div>
      {textarea
        ? <textarea id={id} name={name} value={value} onChange={onChange}
            onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
            rows={rows || 4} required={required} placeholder=""
            className={`${base} pt-6 pb-3 resize-none`} style={{ color: '#0f172a' }} />
        : <input id={id} name={name} type={type} value={value} onChange={onChange}
            onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
            required={required} placeholder=""
            className={`${base} pt-5 pb-2`} style={{ color: '#0f172a' }} />
      }
      <label htmlFor={id}
        className={`absolute left-12 pointer-events-none transition-all duration-200 ${
          lifted ? `text-[10px] font-bold tracking-wider uppercase ${textarea ? 'top-1.5' : 'top-1.5'}` : `text-sm ${textarea ? 'top-4' : 'top-1/2 -translate-y-1/2'}`
        }`}
        style={{ color: lifted ? '#2563eb' : '#94a3b8' }}>
        {label}
      </label>
    </div>
  )
}

const teamMembers = [
  { name: 'Aadidev J', reg: '99230041022', color: '#2563eb' },
  { name: 'S Dhanush', reg: '99230041087', color: '#059669' },
  { name: 'S Ganesh Kumar', reg: '99230041090', color: '#7c3aed' },
  { name: 'G Sudharsan', reg: '99230041105', color: '#d97706' },
]

export default function ContactPage() {
  const [formData, setFormData] = useState({ name: '', email: '', subject: '', message: '' })
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.name || !formData.email || !formData.message) { toast.error('Please fill in all required fields'); return }
    setLoading(true)
    try {
      const response = await fetch('/api/contact', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })
      const result = await response.json()
      if (result.success) { toast.success('Message sent!'); setSent(true); setFormData({ name: '', email: '', subject: '', message: '' }) }
      else toast.error(result.error || 'Failed to send. Please try again.')
    } catch { toast.error('Failed to send. Please try again.') }
    finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen relative overflow-hidden" style={{ color: '#0f172a' }}>
      <PageBg />
      <Header />

      <main className="relative z-10 pt-28 pb-20 px-6">
        <div className="max-w-6xl mx-auto">

          {/* Hero */}
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
            className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-6 text-sm font-medium"
              style={{ background: 'rgba(124,58,237,0.07)', border: '1px solid rgba(124,58,237,0.18)', color: '#7c3aed' }}>
              <Mail className="w-4 h-4" /> Get in touch
            </div>
            <h1 className="text-5xl md:text-6xl font-display font-extrabold tracking-tighter mb-4" style={{ color: '#0f172a' }}>
              Contact <span className="gradient-text">Us</span>
            </h1>
            <p className="text-lg max-w-xl mx-auto" style={{ color: '#64748b' }}>
              Have a question or want to collaborate? We'd love to hear from you.
            </p>
          </motion.div>

          <div className="grid lg:grid-cols-2 gap-10">
            {/* Left */}
            <div className="space-y-6">
              <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }}
                className="rounded-2xl p-7"
                style={{ background: '#ffffff', border: '1px solid rgba(0,0,0,0.07)', boxShadow: '0 2px 12px rgba(0,0,0,0.05)' }}>
                <h2 className="font-display font-bold text-lg mb-5" style={{ color: '#0f172a' }}>Get in Touch</h2>
                {[
                  { icon: Mail, color: '#2563eb', bg: 'rgba(37,99,235,0.07)', label: 'Email', value: 'aadidevj4047@gmail.com' },
                  { icon: Phone, color: '#059669', bg: 'rgba(5,150,105,0.07)', label: 'Phone', value: '+91 7593014047' },
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-4 mb-4 last:mb-0">
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
                      style={{ background: item.bg, border: `1px solid ${item.color}20` }}>
                      <item.icon className="w-5 h-5" style={{ color: item.color }} />
                    </div>
                    <div>
                      <p className="text-xs uppercase tracking-wider font-bold mb-0.5" style={{ color: '#94a3b8', fontFamily: 'JetBrains Mono, monospace' }}>{item.label}</p>
                      <p className="font-medium text-sm" style={{ color: '#0f172a' }}>{item.value}</p>
                    </div>
                  </div>
                ))}
              </motion.div>

              <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}
                className="rounded-2xl p-7"
                style={{ background: '#ffffff', border: '1px solid rgba(0,0,0,0.07)', boxShadow: '0 2px 12px rgba(0,0,0,0.05)' }}>
                <h2 className="font-display font-bold text-lg mb-5" style={{ color: '#0f172a' }}>Project Team — Section S13</h2>
                <div className="space-y-3">
                  {teamMembers.map((m, i) => (
                    <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 + i * 0.08 }}
                      className="flex items-center gap-3 p-3 rounded-xl transition-colors"
                      style={{ border: '1px solid rgba(0,0,0,0.06)' }}
                      onMouseEnter={e => (e.currentTarget.style.background = 'rgba(0,0,0,0.02)')}
                      onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-sm flex-shrink-0"
                        style={{ background: `linear-gradient(135deg, ${m.color}, ${m.color}88)` }}>
                        {m.name[0]}
                      </div>
                      <div>
                        <p className="text-sm font-semibold" style={{ color: '#0f172a' }}>{m.name}</p>
                        <p className="text-xs font-mono" style={{ color: '#94a3b8' }}>{m.reg}</p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            </div>

            {/* Contact Form */}
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}
              className="rounded-2xl p-8"
              style={{ background: '#ffffff', border: '1px solid rgba(0,0,0,0.07)', boxShadow: '0 4px 20px rgba(0,0,0,0.06)' }}>
              <h2 className="font-display font-bold text-xl mb-6" style={{ color: '#0f172a' }}>Send a Message</h2>
              <AnimatePresence mode="wait">
                {sent ? (
                  <motion.div key="success" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                    className="flex flex-col items-center justify-center py-12 text-center">
                    <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4"
                      style={{ background: 'rgba(5,150,105,0.08)', border: '1px solid rgba(5,150,105,0.25)' }}>
                      <Send className="w-8 h-8" style={{ color: '#059669' }} />
                    </div>
                    <h3 className="font-display font-bold text-xl mb-2" style={{ color: '#0f172a' }}>Message Sent!</h3>
                    <p className="mb-6" style={{ color: '#64748b' }}>We'll get back to you within 24 hours.</p>
                    <button onClick={() => setSent(false)} className="btn btn-outline py-2.5 px-6 text-sm">Send Another</button>
                  </motion.div>
                ) : (
                  <motion.form key="form" onSubmit={handleSubmit} className="space-y-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    <FInput id="name" name="name" label="Full name *" value={formData.name} onChange={handleChange} icon={<User className="w-4 h-4" />} required />
                    <FInput id="email" name="email" type="email" label="Email address *" value={formData.email} onChange={handleChange} icon={<Mail className="w-4 h-4" />} required />
                    <FInput id="subject" name="subject" label="Subject" value={formData.subject} onChange={handleChange} icon={<Tag className="w-4 h-4" />} />
                    <FInput id="message" name="message" label="Message *" value={formData.message} onChange={handleChange} icon={<MessageSquare className="w-4 h-4" />} required textarea rows={5} />
                    <motion.button type="submit" disabled={loading}
                      whileHover={{ scale: loading ? 1 : 1.02, y: loading ? 0 : -2 }} whileTap={{ scale: 0.98 }}
                      className="btn btn-primary w-full py-3.5 text-base font-bold mt-2 disabled:opacity-50">
                      {loading
                        ? <span className="flex items-center gap-2"><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Sending...</span>
                        : <><Send className="w-4 h-4" /> Send Message</>}
                    </motion.button>
                  </motion.form>
                )}
              </AnimatePresence>
            </motion.div>
          </div>

          {/* FAQ */}
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="mt-20">
            <h2 className="text-3xl font-display font-extrabold text-center mb-12">
              Frequently Asked <span className="gradient-text">Questions</span>
            </h2>
            <div className="max-w-3xl mx-auto space-y-3">
              {faqs.map((faq, i) => <FAQItem key={i} item={faq} index={i} />)}
            </div>
          </motion.div>
        </div>
      </main>
    </div>
  )
}
