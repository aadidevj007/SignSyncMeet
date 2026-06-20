'use client'

import { motion } from 'framer-motion'
import { useRouter } from 'next/navigation'
import { Eye, Brain, Waves, CheckCircle, Hand, Mic, Smile, Video } from 'lucide-react'
import Header from '@/components/Header'

function PageBg() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none" style={{
      background: 'linear-gradient(135deg, #f0f9ff 0%, #f0f4ff 35%, #fdf4ff 65%, #fff7ed 100%)'
    }}>
      <motion.div className="absolute rounded-full -top-40 left-1/3 w-[600px] h-[600px]"
        style={{ background: 'radial-gradient(circle, rgba(37,99,235,0.1) 0%, transparent 70%)', filter: 'blur(80px)' }}
        animate={{ scale:[1,1.12,1] }} transition={{ duration: 20, repeat: Infinity }} />
      <motion.div className="absolute rounded-full -bottom-20 right-0 w-[450px] h-[450px]"
        style={{ background: 'radial-gradient(circle, rgba(236,72,153,0.08) 0%, transparent 70%)', filter: 'blur(70px)' }}
        animate={{ scale:[1.1,1,1.1] }} transition={{ duration: 18, repeat: Infinity, delay: 6 }} />
      <div className="absolute inset-0 grid-overlay" style={{ opacity: 0.45 }} />
    </div>
  )
}

const steps = [
  {
    num: '01', color: '#2563eb', icon: Eye,
    title: 'Camera Detects Your Hands',
    desc: 'MediaPipe HandLandmarker instantly identifies both hands in the video frame and maps 21 anatomical keypoints per hand at over 30 frames per second, even in challenging lighting conditions.',
    detail: 'The model runs entirely in WebAssembly inside your browser — zero upload latency.',
    tag: 'Hand Detection',
  },
  {
    num: '02', color: '#7c3aed', icon: Brain,
    title: 'AI Classifies the Gesture',
    desc: 'A pure geometry classifier analyzes joint angles, finger extension states, and inter-landmark distances to identify which ASL sign you\'re making with high accuracy.',
    detail: '35+ ASL signs · 21 geometric features per hand · < 50ms classification time.',
    tag: 'Sign Classification',
  },
  {
    num: '03', color: '#ec4899', icon: Smile,
    title: 'Face AI Reads Your Emotion',
    desc: 'Simultaneously, FaceLandmarker analyzes 478 facial keypoints to compute smile scores, brow positions, eye openness and mouth geometry — detecting 7 distinct emotions.',
    detail: 'Happy · Surprised · Angry · Sad · Fearful · Disgusted · Neutral — all on-device.',
    tag: 'Emotion Detection',
  },
  {
    num: '04', color: '#0891b2', icon: Mic,
    title: 'Voice is Transcribed Instantly',
    desc: 'The Web Speech API runs continuous recognition in parallel with sign detection. When you speak, text appears in real-time with high accuracy, even across accents.',
    detail: 'Continuous mode · Auto-restart on silence · Mute-state synchronized.',
    tag: 'Voice Recognition',
  },
  {
    num: '05', color: '#059669', icon: Waves,
    title: 'Captions Appear for Everyone',
    desc: 'Both sign translations and voice transcriptions appear as color-coded live caption overlays, visible to all meeting participants with timestamps and confidence percentages.',
    detail: 'Dual-source captions · Exportable history · Confidence scores included.',
    tag: 'Live Captions',
  },
]

export default function HowItWorksPage() {
  const router = useRouter()
  return (
    <div className="min-h-screen relative overflow-hidden" style={{ color: '#0f172a' }}>
      <PageBg />
      <Header />
      <main className="relative z-10 pt-28 pb-24 px-6">
        <div className="max-w-4xl mx-auto">

          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }} className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-6 text-sm font-medium"
              style={{ background: 'rgba(37,99,235,0.07)', border: '1px solid rgba(37,99,235,0.18)', color: '#2563eb' }}>
              <Brain className="w-4 h-4" /> Under the Hood
            </div>
            <h1 className="text-5xl md:text-6xl font-display font-extrabold tracking-tighter mb-6">
              How it <span className="gradient-text">works</span>
            </h1>
            <p className="text-xl max-w-xl mx-auto leading-relaxed" style={{ color: '#64748b' }}>
              Five parallel AI pipelines run simultaneously — all inside your browser, all in real-time.
            </p>
          </motion.div>

          {/* Timeline Steps */}
          <div className="relative">
            <div className="absolute left-[2.6rem] top-0 bottom-0 w-px" 
              style={{ background: 'linear-gradient(to bottom, #2563eb, #7c3aed, #ec4899, #0891b2, #059669)', opacity: 0.3 }} />
            <div className="space-y-8">
              {steps.map((step, i) => (
                <motion.div key={i}
                  initial={{ opacity: 0, x: -40 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}
                  transition={{ delay: i * 0.12, duration: 0.6, ease: [0.34,1.56,0.64,1] }}
                  className="flex gap-6 group">
                  {/* Step number circle */}
                  <div className="flex-shrink-0 w-[5.2rem] flex flex-col items-center">
                    <motion.div
                      whileHover={{ scale: 1.12 }}
                      className="w-14 h-14 rounded-2xl flex items-center justify-center font-display font-black text-xl z-10 relative"
                      style={{ background: `${step.color}12`, border: `1.5px solid ${step.color}30`, color: step.color }}>
                      {step.num}
                    </motion.div>
                  </div>
                  {/* Card */}
                  <motion.div whileHover={{ x: 5 }} className="flex-1 rounded-2xl p-7 cursor-default"
                    style={{ background: '#ffffff', border: '1px solid rgba(0,0,0,0.07)', boxShadow: '0 2px 12px rgba(0,0,0,0.05)', transition: 'all 0.25s ease' }}>
                    <div className="flex items-center gap-3 mb-3">
                      <step.icon className="w-5 h-5" style={{ color: step.color }} />
                      <h3 className="font-display font-bold text-xl" style={{ color: '#0f172a' }}>{step.title}</h3>
                      <span className="ml-auto text-xs font-mono font-semibold px-2 py-1 rounded-full"
                        style={{ background: `${step.color}10`, color: step.color, border: `1px solid ${step.color}25` }}>
                        {step.tag}
                      </span>
                    </div>
                    <p className="leading-relaxed mb-4" style={{ color: '#64748b' }}>{step.desc}</p>
                    <div className="flex items-start gap-2 p-3 rounded-xl text-sm"
                      style={{ background: `${step.color}06`, border: `1px solid ${step.color}15` }}>
                      <CheckCircle className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color: step.color }} />
                      <span className="font-mono text-xs" style={{ color: '#334155' }}>{step.detail}</span>
                    </div>
                  </motion.div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* CTA */}
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            className="mt-20 text-center">
            <div className="aurora-border p-0.5 rounded-2xl inline-block">
              <div className="rounded-2xl p-10" style={{ background: 'rgba(255,255,255,0.95)' }}>
                <h2 className="text-2xl font-display font-bold mb-3">See it live in a meeting</h2>
                <p className="mb-6" style={{ color: '#64748b' }}>All 5 pipelines run simultaneously in your next meeting.</p>
                <button onClick={() => router.push('/create')} className="btn btn-primary px-8 py-3.5 text-base">
                  <Video className="w-5 h-5" /> Start Meeting Now
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      </main>
    </div>
  )
}
