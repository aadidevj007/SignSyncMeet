'use client'

import { motion } from 'framer-motion'
import { Shield, Lock, Eye, Server, Globe, CheckCircle } from 'lucide-react'
import Header from '@/components/Header'

function PageBg() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none" style={{
      background: 'linear-gradient(135deg, #f0fdf4 0%, #f0f4ff 35%, #fdf4ff 65%, #fff7ed 100%)'
    }}>
      <motion.div className="absolute rounded-full -top-32 -right-20 w-[500px] h-[500px]"
        style={{ background: 'radial-gradient(circle, rgba(5,150,105,0.1) 0%, transparent 70%)', filter: 'blur(70px)' }}
        animate={{ scale:[1,1.1,1] }} transition={{ duration: 18, repeat: Infinity }} />
      <div className="absolute inset-0 grid-overlay" style={{ opacity: 0.5 }} />
    </div>
  )
}

const sections = [
  {
    icon: Eye, color: '#2563eb', title: 'What We Collect',
    content: 'SignSync Meet collects only what is necessary to provide the service: your name, email address (for authentication), and meeting session data. We do NOT collect video footage, sign language patterns, or facial data — all AI processing is done locally in your browser.',
  },
  {
    icon: Server, color: '#7c3aed', title: 'On-Device Processing',
    content: 'All AI inference (sign recognition, emotion detection, voice transcription) runs entirely on your device using WebAssembly. Your camera feed never leaves your browser for AI processing. This is a core architectural decision, not an afterthought.',
  },
  {
    icon: Lock, color: '#059669', title: 'Data Security',
    content: 'Authentication is handled by Firebase, which uses industry-standard encryption. Meeting links and IDs are randomly generated. Passwords are hashed using bcrypt. We use HTTPS everywhere and implement Content Security Policy headers.',
  },
  {
    icon: Globe, color: '#d97706', title: 'Third-Party Services',
    content: 'We use Firebase for authentication and optional data sync. MediaPipe models are loaded from Google CDN. We do not use advertising networks, analytics trackers, or data brokers of any kind.',
  },
  {
    icon: Shield, color: '#ec4899', title: 'Your Rights',
    content: 'You can delete your account at any time from Profile Settings. All associated data is permanently deleted within 30 days. You can export your caption history as a text file at any time. You have the right to opt out of any data collection.',
  },
]

export default function PrivacyPage() {
  return (
    <div className="min-h-screen relative overflow-hidden" style={{ color: '#0f172a' }}>
      <PageBg />
      <Header />
      <main className="relative z-10 pt-28 pb-24 px-6">
        <div className="max-w-3xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }} className="text-center mb-16">
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6"
              style={{ background: 'rgba(5,150,105,0.08)', border: '1px solid rgba(5,150,105,0.2)' }}>
              <Shield className="w-8 h-8" style={{ color: '#059669' }} />
            </div>
            <h1 className="text-5xl font-display font-extrabold tracking-tighter mb-6">
              Privacy <span className="gradient-text">Policy</span>
            </h1>
            <p className="text-lg" style={{ color: '#64748b' }}>
              Last updated: January 2025 · SignSync Meet respects your privacy.
            </p>
          </motion.div>

          <div className="space-y-5">
            {sections.map((s, i) => (
              <motion.div key={i}
                initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="rounded-2xl p-7"
                style={{ background: '#ffffff', border: '1px solid rgba(0,0,0,0.07)', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                    style={{ background: `${s.color}10`, border: `1px solid ${s.color}25` }}>
                    <s.icon className="w-5 h-5" style={{ color: s.color }} />
                  </div>
                  <h2 className="font-display font-bold text-xl" style={{ color: '#0f172a' }}>{s.title}</h2>
                </div>
                <p className="leading-relaxed" style={{ color: '#64748b' }}>{s.content}</p>
              </motion.div>
            ))}
          </div>

          <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}
            className="mt-12 rounded-2xl p-7 text-center"
            style={{ background: 'rgba(5,150,105,0.05)', border: '1px solid rgba(5,150,105,0.2)' }}>
            <CheckCircle className="w-8 h-8 mx-auto mb-3" style={{ color: '#059669' }} />
            <h3 className="font-display font-bold text-lg mb-2" style={{ color: '#0f172a' }}>Questions about privacy?</h3>
            <p className="text-sm mb-4" style={{ color: '#64748b' }}>Contact us at privacy@signsync.app — we respond within 48 hours.</p>
            <a href="mailto:privacy@signsync.app" className="btn btn-outline text-sm px-6 py-2.5 inline-flex">Contact Privacy Team</a>
          </motion.div>
        </div>
      </main>
    </div>
  )
}
