'use client'

import { motion } from 'framer-motion'
import { useRouter } from 'next/navigation'
import { Hand, Mic, Video, Shield, Brain, Zap, CheckCircle, Star, ArrowRight } from 'lucide-react'
import Header from '@/components/Header'

function PageBg() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none" style={{
      background: 'linear-gradient(135deg, #f0f4ff 0%, #faf5ff 40%, #fff0f8 70%, #f0fdf4 100%)'
    }}>
      <motion.div className="absolute rounded-full -top-32 right-0 w-[500px] h-[500px]"
        style={{ background: 'radial-gradient(circle, rgba(124,58,237,0.12) 0%, transparent 70%)', filter: 'blur(70px)' }}
        animate={{ scale:[1,1.15,1] }} transition={{ duration: 20, repeat: Infinity, ease:'easeInOut' }} />
      <motion.div className="absolute rounded-full bottom-0 -left-20 w-[400px] h-[400px]"
        style={{ background: 'radial-gradient(circle, rgba(37,99,235,0.1) 0%, transparent 70%)', filter: 'blur(60px)' }}
        animate={{ scale:[1.1,1,1.1] }} transition={{ duration: 16, repeat: Infinity, ease:'easeInOut', delay:5 }} />
      <div className="absolute inset-0 grid-overlay" style={{ opacity: 0.5 }} />
    </div>
  )
}

const features = [
  {
    icon: Hand, color: '#2563eb', bg: 'rgba(37,99,235,0.07)', title: 'Sign Language Recognition',
    desc: 'MediaPipe HandLandmarker detects 21 keypoints per hand at 30+ fps. 35+ ASL signs recognized in real-time with emoji output and confidence scoring.',
    bullets: ['35+ ASL signs', '21-point hand skeleton', 'Emoji-tagged output', 'Debounced for stability'],
  },
  {
    icon: Brain, color: '#7c3aed', bg: 'rgba(124,58,237,0.07)', title: 'Emotion Detection AI',
    desc: 'FaceLandmarker analyzes 478 facial keypoints to detect 7 emotions from geometric ratios — no cloud upload needed.',
    bullets: ['Happy, Sad, Angry, Surprised', 'Fearful, Disgusted, Neutral', 'Temporal smoothing (5 frames)', '100% on-device privacy'],
  },
  {
    icon: Mic, color: '#ec4899', bg: 'rgba(236,72,153,0.07)', title: 'Voice-to-Text',
    desc: 'Continuous Web Speech API transcription with automatic restart, mute sync, and multi-language support.',
    bullets: ['Continuous recognition', 'Auto-restart on end', 'Mute state sync', 'Multi-language'],
  },
  {
    icon: Video, color: '#0891b2', bg: 'rgba(8,145,178,0.07)', title: 'HD Video Conferencing',
    desc: '1080p WebRTC video with active speaker detection, screen sharing, and adaptive grid layouts.',
    bullets: ['1080p quality', 'Screen sharing', 'Adaptive grid', 'Low latency'],
  },
  {
    icon: Shield, color: '#059669', bg: 'rgba(5,150,105,0.07)', title: 'Privacy First',
    desc: 'All AI inference runs on WebAssembly in your browser. Nothing is uploaded to servers for processing.',
    bullets: ['On-device inference', 'No video uploads', 'WebAssembly runtime', 'End-to-end security'],
  },
  {
    icon: Zap, color: '#d97706', bg: 'rgba(217,119,6,0.07)', title: 'Real-time Captions',
    desc: 'Color-coded dual-source captions for both sign language and voice, with exportable history.',
    bullets: ['Dual-source captions', 'Color-coded output', 'Downloadable history', 'Confidence scores'],
  },
]

export default function FeaturesPage() {
  const router = useRouter()
  return (
    <div className="min-h-screen relative overflow-hidden" style={{ color: '#0f172a' }}>
      <PageBg />
      <Header />
      <main className="relative z-10 pt-28 pb-24 px-6">
        <div className="max-w-6xl mx-auto">

          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }} className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-6 text-sm font-medium"
              style={{ background: 'rgba(124,58,237,0.07)', border: '1px solid rgba(124,58,237,0.18)', color: '#7c3aed' }}>
              <Zap className="w-4 h-4" /> Platform Features
            </div>
            <h1 className="text-5xl md:text-6xl font-display font-extrabold tracking-tighter mb-6">
              Everything for <span className="gradient-text">inclusive</span><br />communication
            </h1>
            <p className="text-xl max-w-2xl mx-auto leading-relaxed" style={{ color: '#64748b' }}>
              Built from the ground up for the deaf and hard-of-hearing community. Every feature designed with accessibility at its core.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <motion.div key={i}
                initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
                transition={{ delay: i * 0.08 }} whileHover={{ y: -6 }}
                className="rounded-2xl p-7 group cursor-default"
                style={{ background: '#ffffff', border: '1px solid rgba(0,0,0,0.07)', boxShadow: '0 2px 12px rgba(0,0,0,0.05)', transition: 'all 0.25s ease' }}>
                <div className="w-12 h-12 rounded-2xl flex items-center justify-center mb-5"
                  style={{ background: f.bg, border: `1px solid ${f.color}20` }}>
                  <f.icon className="w-6 h-6" style={{ color: f.color }} />
                </div>
                <h3 className="font-display font-bold text-lg mb-3" style={{ color: '#0f172a' }}>{f.title}</h3>
                <p className="text-sm leading-relaxed mb-5" style={{ color: '#64748b' }}>{f.desc}</p>
                <ul className="space-y-1.5">
                  {f.bullets.map((b, j) => (
                    <li key={j} className="flex items-center gap-2 text-xs font-medium" style={{ color: '#334155' }}>
                      <CheckCircle className="w-3.5 h-3.5 flex-shrink-0" style={{ color: f.color }} />
                      {b}
                    </li>
                  ))}
                </ul>
                <div className="mt-5 h-px w-0 group-hover:w-full transition-all duration-500"
                  style={{ background: `linear-gradient(90deg, ${f.color}, transparent)` }} />
              </motion.div>
            ))}
          </div>

          {/* CTA */}
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            className="mt-20 text-center aurora-border p-0.5 rounded-2xl max-w-2xl mx-auto">
            <div className="rounded-2xl p-12" style={{ background: 'rgba(255,255,255,0.95)' }}>
              <h2 className="text-3xl font-display font-bold mb-4">Ready to try it?</h2>
              <p className="mb-8" style={{ color: '#64748b' }}>Start a meeting right now — no signup required for your first meeting.</p>
              <button onClick={() => router.push('/create')} className="btn btn-primary px-10 py-4 text-base">
                <Video className="w-5 h-5" /> Start Free Meeting <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        </div>
      </main>
    </div>
  )
}
