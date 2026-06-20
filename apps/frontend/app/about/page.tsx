'use client'

import { motion } from 'framer-motion'
import { useRouter } from 'next/navigation'
import { Users, Globe, Shield, Zap, Brain, Code2, Hand, Heart, ArrowRight } from 'lucide-react'
import Header from '@/components/Header'

/* ─── Light Page Background ─── */
function PageBg() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none" style={{
      background: 'linear-gradient(135deg, #eef2ff 0%, #f0f4ff 30%, #f5f0ff 60%, #fff0f8 100%)'
    }}>
      <motion.div className="absolute rounded-full -top-40 -left-32 w-[600px] h-[600px]"
        style={{ background: 'radial-gradient(circle, rgba(37,99,235,0.1) 0%, transparent 70%)', filter: 'blur(60px)' }}
        animate={{ scale: [1,1.1,1], x:[0,20,0] }} transition={{ duration: 18, repeat: Infinity, ease:'easeInOut' }} />
      <motion.div className="absolute rounded-full -bottom-32 -right-24 w-[500px] h-[500px]"
        style={{ background: 'radial-gradient(circle, rgba(124,58,237,0.1) 0%, transparent 70%)', filter: 'blur(60px)' }}
        animate={{ scale:[1,1.15,1], y:[0,-20,0] }} transition={{ duration: 22, repeat: Infinity, ease:'easeInOut', delay:4 }} />
      <div className="absolute inset-0 grid-overlay" style={{ opacity: 0.5 }} />
    </div>
  )
}

const teamMembers = [
  { name: 'Aadidev J', role: 'Full-Stack & AI Lead', section: 'S13', reg: '99230041022', color: '#2563eb' },
  { name: 'S Dhanush', role: 'Backend & Infrastructure', section: 'S13', reg: '99230041087', color: '#059669' },
  { name: 'S Ganesh Kumar', role: 'ML & Sign Detection', section: 'S13', reg: '99230041090', color: '#7c3aed' },
  { name: 'G Sudharsan', role: 'Frontend & UX Design', section: 'S13', reg: '99230041105', color: '#d97706' },
]

const techStack = [
  { name: 'Next.js 14', color: '#2563eb', desc: 'App Router + SSR', icon: '⚡' },
  { name: 'MediaPipe', color: '#0891b2', desc: 'Hand & Face Landmarks', icon: '✋' },
  { name: 'WebRTC', color: '#ec4899', desc: 'Real-time Video', icon: '📹' },
  { name: 'Web Speech API', color: '#7c3aed', desc: 'Voice Recognition', icon: '🎤' },
  { name: 'Firebase', color: '#d97706', desc: 'Auth & Real-time DB', icon: '🔥' },
  { name: 'TensorFlow.js', color: '#059669', desc: 'On-device AI', icon: '🧠' },
]

const timeline = [
  { year: '2024 Q1', title: 'Project Inception', desc: 'Research and feasibility study for AI-powered sign language translation in video conferencing.' },
  { year: '2024 Q2', title: 'MVP Development', desc: 'Built core video conferencing with WebRTC and integrated MediaPipe hand tracking.' },
  { year: '2024 Q3', title: 'AI Integration', desc: 'Deployed landmark classifier for ASL recognition with >95% accuracy on test sets.' },
  { year: '2024 Q4', title: 'Emotion Detection', desc: 'Added real-time emotion detection from facial landmarks — 7 emotion classes.' },
  { year: '2025 Q1', title: 'Public Launch', desc: 'Released SignSync Meet v4 with full bidirectional sign ↔ speech translation and light theme.' },
]

export default function AboutPage() {
  const router = useRouter()

  return (
    <div className="min-h-screen relative overflow-hidden" style={{ color: '#0f172a' }}>
      <PageBg />
      <Header />

      <main className="relative z-10 pt-28 pb-24 px-6">
        <div className="max-w-5xl mx-auto">

          {/* Hero */}
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}
            className="text-center mb-20">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-6 text-sm font-medium"
              style={{ background: 'rgba(37,99,235,0.07)', border: '1px solid rgba(37,99,235,0.18)', color: '#2563eb' }}>
              <Heart className="w-4 h-4" /> Built for accessibility
            </div>
            <h1 className="text-5xl md:text-7xl font-display font-extrabold tracking-tighter mb-6" style={{ color: '#0f172a' }}>
              About <span className="gradient-text">SignSync Meet</span>
            </h1>
            <p className="text-xl max-w-2xl mx-auto leading-relaxed" style={{ color: '#64748b' }}>
              We're on a mission to make digital communication truly inclusive for the
              430 million people worldwide living with hearing loss.
            </p>
          </motion.div>

          {/* Mission */}
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            className="aurora-border p-0.5 rounded-2xl mb-16">
            <div className="glass-card p-10 text-center rounded-2xl">
              <Zap className="w-12 h-12 mx-auto mb-4" style={{ color: '#d97706' }} />
              <h2 className="text-3xl font-display font-extrabold mb-4" style={{ color: '#0f172a' }}>Our Mission</h2>
              <p className="text-lg leading-relaxed max-w-3xl mx-auto" style={{ color: '#64748b' }}>
                To create a world where communication knows no boundaries. SignSync Meet empowers
                deaf and hard-of-hearing individuals to participate fully in digital conversations
                through cutting-edge AI that translates sign language in real-time — both ways.
              </p>
            </div>
          </motion.div>

          {/* Feature Cards */}
          <div className="grid md:grid-cols-3 gap-6 mb-20">
            {[
              { icon: Users, color: '#2563eb', bg: 'rgba(37,99,235,0.07)', border: 'rgba(37,99,235,0.15)', title: 'Inclusive Communication', desc: 'Break down language barriers with AI-powered sign language translation that works in real meetings.' },
              { icon: Globe, color: '#059669', bg: 'rgba(5,150,105,0.07)', border: 'rgba(5,150,105,0.15)', title: 'Global Accessibility', desc: 'Connect people worldwide through seamless video conferencing designed for everyone.' },
              { icon: Shield, color: '#7c3aed', bg: 'rgba(124,58,237,0.07)', border: 'rgba(124,58,237,0.15)', title: 'Secure & Private', desc: 'On-device processing with end-to-end encryption. Your data stays with you.' },
            ].map((card, i) => (
              <motion.div key={i}
                initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.6 }}
                whileHover={{ y: -6, scale: 1.02 }}
                className="rounded-2xl p-7"
                style={{ background: '#ffffff', border: `1px solid ${card.border}`, boxShadow: '0 2px 12px rgba(0,0,0,0.05)' }}>
                <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-4"
                  style={{ background: card.bg, border: `1px solid ${card.border}` }}>
                  <card.icon className="w-6 h-6" style={{ color: card.color }} />
                </div>
                <h3 className="font-display font-bold text-lg mb-2" style={{ color: '#0f172a' }}>{card.title}</h3>
                <p className="text-sm leading-relaxed" style={{ color: '#64748b' }}>{card.desc}</p>
              </motion.div>
            ))}
          </div>

          {/* Timeline */}
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="mb-20">
            <h2 className="text-3xl font-display font-extrabold text-center mb-12">
              Our <span className="gradient-text">Journey</span>
            </h2>
            <div className="relative">
              <div className="absolute left-6 top-0 bottom-0 w-px opacity-40"
                style={{ background: 'linear-gradient(to bottom, #2563eb, #7c3aed, #ec4899)' }} />
              <div className="space-y-6 pl-16">
                {timeline.map((item, i) => (
                  <motion.div key={i}
                    initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}
                    transition={{ delay: i * 0.1 }} className="relative">
                    <div className="absolute -left-12 top-3 w-4 h-4 rounded-full"
                      style={{ background: '#2563eb', boxShadow: '0 0 10px rgba(37,99,235,0.5)' }} />
                    <div className="rounded-2xl p-5"
                      style={{ background: '#ffffff', border: '1px solid rgba(0,0,0,0.07)', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
                      <span className="text-xs font-mono font-bold tracking-wider" style={{ color: '#2563eb' }}>{item.year}</span>
                      <h3 className="font-display font-bold text-base mt-1 mb-2" style={{ color: '#0f172a' }}>{item.title}</h3>
                      <p className="text-sm" style={{ color: '#64748b' }}>{item.desc}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Tech Stack */}
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="mb-20">
            <h2 className="text-3xl font-display font-extrabold text-center mb-12">
              Powered by <span className="gradient-text">Advanced AI</span>
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {techStack.map((tech, i) => (
                <motion.div key={i}
                  initial={{ opacity: 0, scale: 0.9 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }}
                  transition={{ delay: i * 0.08 }} whileHover={{ y: -4, scale: 1.03 }}
                  className="rounded-2xl p-5 text-center"
                  style={{ background: '#ffffff', border: `1px solid rgba(0,0,0,0.07)`, boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
                  <div className="text-2xl mb-2">{tech.icon}</div>
                  <div className="font-display font-bold text-sm mb-1" style={{ color: '#0f172a' }}>{tech.name}</div>
                  <div className="text-xs" style={{ color: '#94a3b8' }}>{tech.desc}</div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Team */}
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <h2 className="text-3xl font-display font-extrabold text-center mb-12">
              Meet the <span className="gradient-text">Team</span>
            </h2>
            <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-5">
              {teamMembers.map((member, i) => (
                <motion.div key={i}
                  initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }} whileHover={{ y: -6, scale: 1.03 }}
                  className="aurora-border p-0.5 rounded-2xl">
                  <div className="rounded-2xl p-6 text-center h-full"
                    style={{ background: '#ffffff' }}>
                    <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-2xl font-display font-extrabold text-white mx-auto mb-4"
                      style={{ background: `linear-gradient(135deg, ${member.color}, ${member.color}99)`, boxShadow: `0 4px 16px ${member.color}30` }}>
                      {member.name[0]}
                    </div>
                    <h3 className="font-display font-bold text-sm mb-1" style={{ color: '#0f172a' }}>{member.name}</h3>
                    <p className="text-xs font-medium mb-2" style={{ color: member.color }}>{member.role}</p>
                    <p className="text-xs font-mono" style={{ color: '#94a3b8' }}>{member.section} · {member.reg}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </main>
    </div>
  )
}
