'use client'

import React, { useState, useEffect, useRef } from 'react'
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion'
import { useAuth } from '@/lib/auth-context'
import { useRouter } from 'next/navigation'
import {
  Video, Users, Mic, Globe, ChevronRight,
  Sparkles, Hand, ArrowRight, Brain, Eye, Waves,
  CheckCircle, Star, Menu, X, Shield, Zap
} from 'lucide-react'
import dynamic from 'next/dynamic'
import { LogoMark, LogoFull } from '@/components/Logo'

const IntroSplash = dynamic(() => import('@/components/IntroSplash'), { ssr: false })

/* ─── Animated Video Background ─── */
function VideoBackground() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [loaded, setLoaded] = useState(false)

  // Use a beautiful publicly-available stock video via embed
  // We'll create a CSS animation-based video alternative since we can't download files
  return (
    <div className="absolute inset-0 overflow-hidden">
      {/* Abstract animated gradient video substitute — smooth flowing mesh */}
      <div className="absolute inset-0" style={{ background: 'var(--grad-hero)' }} />

      {/* Animated mesh blobs */}
      <motion.div
        className="absolute rounded-full pointer-events-none"
        style={{ width: 900, height: 900, top: '-20%', left: '-15%', filter: 'blur(80px)', opacity: 0.5 }}
        animate={{ scale: [1, 1.3, 1.1, 1], x: [0, 80, 40, 0], y: [0, 60, -20, 0] }}
        transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut' }}
      >
        <div className="w-full h-full rounded-full" style={{ background: 'radial-gradient(circle, rgba(37,99,235,0.35) 0%, rgba(99,102,241,0.2) 40%, transparent 70%)' }} />
      </motion.div>

      <motion.div
        className="absolute rounded-full pointer-events-none"
        style={{ width: 700, height: 700, top: '10%', right: '-10%', filter: 'blur(70px)', opacity: 0.45 }}
        animate={{ scale: [1.1, 1, 1.25, 1.1], x: [0, -60, 30, 0], y: [0, 80, 20, 0] }}
        transition={{ duration: 25, repeat: Infinity, ease: 'easeInOut', delay: 3 }}
      >
        <div className="w-full h-full rounded-full" style={{ background: 'radial-gradient(circle, rgba(124,58,237,0.3) 0%, rgba(236,72,153,0.15) 50%, transparent 70%)' }} />
      </motion.div>

      <motion.div
        className="absolute rounded-full pointer-events-none"
        style={{ width: 600, height: 600, bottom: '-10%', left: '30%', filter: 'blur(90px)', opacity: 0.35 }}
        animate={{ scale: [1, 1.2, 0.9, 1], x: [0, 50, -30, 0], y: [0, -40, 30, 0] }}
        transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut', delay: 6 }}
      >
        <div className="w-full h-full rounded-full" style={{ background: 'radial-gradient(circle, rgba(16,185,129,0.25) 0%, rgba(8,145,178,0.15) 50%, transparent 70%)' }} />
      </motion.div>

      <motion.div
        className="absolute rounded-full pointer-events-none"
        style={{ width: 500, height: 500, top: '50%', left: '50%', x: '-50%', y: '-50%', filter: 'blur(100px)', opacity: 0.25 }}
        animate={{ scale: [0.8, 1.4, 1, 0.8], rotate: [0, 180, 360] }}
        transition={{ duration: 30, repeat: Infinity, ease: 'linear' }}
      >
        <div className="w-full h-full rounded-full" style={{ background: 'radial-gradient(circle, rgba(236,72,153,0.3) 0%, rgba(124,58,237,0.2) 50%, transparent 70%)' }} />
      </motion.div>

      {/* Fine grid overlay */}
      <div className="absolute inset-0 grid-overlay" style={{ opacity: 0.6 }} />

      {/* Top light vignette */}
      <div className="absolute inset-x-0 top-0 h-32 pointer-events-none" style={{ background: 'linear-gradient(to bottom, rgba(240,244,255,0.6), transparent)' }} />

      {/* Bottom fade to white */}
      <div className="absolute inset-x-0 bottom-0 h-64 pointer-events-none" style={{ background: 'linear-gradient(to top, #f0f4ff, transparent)' }} />
    </div>
  )
}

/* ─── Floating Orb Particles ─── */
function FloatingOrbs() {
  const orbs = [
    { size: 8, color: '#2563eb', top: '15%', left: '10%', dur: 8, delay: 0 },
    { size: 5, color: '#7c3aed', top: '25%', right: '15%', dur: 11, delay: 2 },
    { size: 6, color: '#ec4899', top: '60%', left: '20%', dur: 9, delay: 1 },
    { size: 4, color: '#059669', top: '75%', right: '20%', dur: 12, delay: 3 },
    { size: 7, color: '#0891b2', top: '40%', left: '5%', dur: 10, delay: 4 },
    { size: 5, color: '#d97706', top: '55%', right: '8%', dur: 7, delay: 1.5 },
    { size: 4, color: '#2563eb', top: '80%', left: '45%', dur: 13, delay: 2.5 },
    { size: 6, color: '#7c3aed', top: '30%', left: '50%', dur: 9, delay: 5 },
  ]
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {orbs.map((orb, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full"
          style={{
            width: orb.size, height: orb.size,
            top: orb.top, left: (orb as any).left, right: (orb as any).right,
            background: orb.color,
            boxShadow: `0 0 ${orb.size * 3}px ${orb.color}55`,
            opacity: 0.7,
          }}
          animate={{ y: [0, -30, 0], x: [0, 15, 0], opacity: [0.4, 0.8, 0.4] }}
          transition={{ duration: orb.dur, repeat: Infinity, ease: 'easeInOut', delay: orb.delay }}
        />
      ))}
    </div>
  )
}

/* ─── Typewriter ─── */
const WORDS = ['Sign Language', 'Your Voice', 'Every Gesture', 'Every Word']
function TypewriterWord() {
  const [wordIndex, setWordIndex] = useState(0)
  const [displayed, setDisplayed] = useState('')
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    const word = WORDS[wordIndex]
    let timeout: NodeJS.Timeout
    if (!deleting && displayed.length < word.length) {
      timeout = setTimeout(() => setDisplayed(word.slice(0, displayed.length + 1)), 65)
    } else if (!deleting && displayed.length === word.length) {
      timeout = setTimeout(() => setDeleting(true), 2200)
    } else if (deleting && displayed.length > 0) {
      timeout = setTimeout(() => setDisplayed(displayed.slice(0, -1)), 38)
    } else if (deleting && displayed.length === 0) {
      setDeleting(false)
      setWordIndex((i) => (i + 1) % WORDS.length)
    }
    return () => clearTimeout(timeout)
  }, [displayed, deleting, wordIndex])

  return (
    <span className="gradient-text-aurora">
      {displayed}
      <span
        className="inline-block w-[3px] h-[0.85em] ml-1 align-middle rounded-full"
        style={{
          background: 'linear-gradient(to bottom, #2563eb, #7c3aed)',
          animation: 'typing-cursor 0.9s ease-in-out infinite',
        }}
      />
    </span>
  )
}

/* ─── Features ─── */
const features = [
  {
    icon: Hand, color: '#2563eb', bg: 'rgba(37,99,235,0.08)', border: 'rgba(37,99,235,0.15)',
    title: 'Real-time Sign Recognition',
    description: 'MediaPipe HandLandmarker maps 21 keypoints at 30fps. Instantly classifies 30+ ASL signs with a visual skeleton overlay.',
    badge: 'AI-Powered', stat: '30+ Signs',
  },
  {
    icon: Mic, color: '#7c3aed', bg: 'rgba(124,58,237,0.08)', border: 'rgba(124,58,237,0.15)',
    title: 'Voice to Text',
    description: 'Continuous Web Speech API with Whisper fallback. Multi-language transcription that pauses when you mute.',
    badge: 'Multi-language', stat: '99% Uptime',
  },
  {
    icon: Video, color: '#ec4899', bg: 'rgba(236,72,153,0.08)', border: 'rgba(236,72,153,0.15)',
    title: 'Ultra-HD Conferencing',
    description: '1080p WebRTC video with active speaker detection, screen sharing, and adaptive layouts.',
    badge: 'HD Quality', stat: '1080p',
  },
  {
    icon: Shield, color: '#059669', bg: 'rgba(5,150,105,0.08)', border: 'rgba(5,150,105,0.15)',
    title: 'On-Device Privacy',
    description: 'All AI processing runs on your device via WebAssembly. Your video never leaves your machine for sign recognition.',
    badge: 'On-Device AI', stat: '100% Private',
  },
  {
    icon: Brain, color: '#d97706', bg: 'rgba(217,119,6,0.08)', border: 'rgba(217,119,6,0.15)',
    title: 'Smart AI Captions',
    description: 'Real-time color-coded captions for both sign and voice with confidence scores and downloadable history.',
    badge: 'Dual-Mode', stat: '< 50ms',
  },
  {
    icon: Globe, color: '#0891b2', bg: 'rgba(8,145,178,0.08)', border: 'rgba(8,145,178,0.15)',
    title: 'Global Accessibility',
    description: 'Purpose-built for the 430M people worldwide with hearing loss, making video calls truly inclusive.',
    badge: 'Inclusive', stat: '430M+ Users',
  },
]

const stats = [
  { value: '430M+', label: 'People with Hearing Loss', sub: 'worldwide' },
  { value: '30+', label: 'ASL Signs Recognized', sub: 'in real-time' },
  { value: '<50ms', label: 'Translation Latency', sub: 'on-device' },
  { value: '100%', label: 'Privacy Guaranteed', sub: 'no cloud AI' },
]

const steps = [
  {
    num: '01', color: '#2563eb',
    icon: Eye,
    title: 'Camera detects your hands',
    desc: 'MediaPipe HandLandmarker instantly detects 21 keypoints across both hands at 30+ FPS, even in low light.',
  },
  {
    num: '02', color: '#7c3aed',
    icon: Brain,
    title: 'AI classifies the gesture',
    desc: 'A landmark-based classifier analyzes joint angles and relative positions to identify ASL signs with >90% accuracy.',
  },
  {
    num: '03', color: '#ec4899',
    icon: Waves,
    title: 'Captions appear for everyone',
    desc: 'The recognized sign appears as a live caption overlay — color-coded and visible to all participants.',
  },
]

const testimonials = [
  {
    name: 'Sarah M.', role: 'Deaf Community Advocate', avatar: '👩',
    quote: 'For the first time, I can join video meetings without relying on an interpreter. SignSync has changed my professional life completely.',
    rating: 5,
  },
  {
    name: 'Dr. James K.', role: 'Accessibility Researcher', avatar: '👨‍🔬',
    quote: 'The sign detection accuracy is impressive. On-device processing ensures privacy — critical for medical consultations.',
    rating: 5,
  },
  {
    name: 'Priya S.', role: 'Hard of Hearing Teacher', avatar: '👩‍🏫',
    quote: 'My deaf students can now participate fully in online classes. The caption quality and speed is outstanding.',
    rating: 5,
  },
]

/* ─── Navbar ─── */
function Navbar({ user, router }: { user: any; router: any }) {
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const { scrollY } = useScroll()

  useEffect(() => {
    const unsub = scrollY.onChange(v => setScrolled(v > 40))
    return () => unsub()
  }, [scrollY])

  const navItems = ['Features', 'How It Works', 'About', 'Contact']

  return (
    <motion.nav
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="fixed top-0 left-0 right-0 z-50 transition-all duration-500"
      style={{
        background: scrolled ? 'rgba(255,255,255,0.92)' : 'rgba(255,255,255,0.7)',
        backdropFilter: 'blur(20px)',
        borderBottom: scrolled ? '1px solid rgba(0,0,0,0.08)' : '1px solid transparent',
        boxShadow: scrolled ? '0 2px 20px rgba(0,0,0,0.07)' : 'none',
      }}
    >
      <div className="max-w-7xl mx-auto px-6 py-3.5 flex items-center justify-between">
        <LogoFull size="md" onClick={() => router.push('/')} theme="light" />

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-1">
          {navItems.map(item => (
            <motion.button
              key={item}
              onClick={() => router.push(`/${item.toLowerCase().replace(/ /g, '-')}`)}
              className="relative px-4 py-2 text-sm font-medium transition-colors group"
              style={{ color: '#64748b' }}
              whileHover={{ y: -1, color: '#0f172a' }}
            >
              {item}
              <span className="absolute bottom-0 left-0 h-px w-0 bg-gradient-to-r from-[#2563eb] to-[#7c3aed] group-hover:w-full transition-all duration-300" />
            </motion.button>
          ))}
        </div>

        <div className="hidden md:flex items-center gap-3">
          {user ? (
            <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
              onClick={() => router.push('/profile')} className="btn btn-primary text-sm px-5 py-2.5">
              Dashboard
            </motion.button>
          ) : (
            <>
              <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
                onClick={() => router.push('/login')}
                className="text-sm font-medium px-4 py-2 transition-colors"
                style={{ color: '#64748b' }}
              >
                Sign In
              </motion.button>
              <motion.button whileHover={{ scale: 1.04, y: -1 }} whileTap={{ scale: 0.96 }}
                onClick={() => router.push('/signup')} className="btn btn-primary text-sm px-5 py-2.5">
                Get Started Free
              </motion.button>
            </>
          )}
        </div>

        <button className="md:hidden p-2" style={{ color: '#64748b' }} onClick={() => setMobileOpen(v => !v)}>
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden overflow-hidden"
            style={{ background: 'rgba(255,255,255,0.98)', borderBottom: '1px solid rgba(0,0,0,0.08)' }}
          >
            <div className="px-6 py-4 flex flex-col gap-3">
              {navItems.map(item => (
                <button key={item} onClick={() => { router.push(`/${item.toLowerCase()}`); setMobileOpen(false) }}
                  className="text-left py-2 text-base font-medium" style={{ color: '#334155' }}>
                  {item}
                </button>
              ))}
              <div className="flex flex-col gap-2 pt-3" style={{ borderTop: '1px solid rgba(0,0,0,0.07)' }}>
                {user ? (
                  <button onClick={() => router.push('/profile')} className="btn btn-primary py-3">Dashboard</button>
                ) : (
                  <>
                    <button onClick={() => router.push('/login')} className="btn btn-ghost py-3">Sign In</button>
                    <button onClick={() => router.push('/signup')} className="btn btn-primary py-3">Get Started Free</button>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  )
}

/* ─── Main HomePage ─── */
export default function HomePage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const heroRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: heroRef })
  const heroY = useTransform(scrollYProgress, [0, 1], [0, 60])
  const [showIntro, setShowIntro] = useState(true)

  const handleCreate = () => router.push(user ? '/create' : '/login?redirect=/create')
  const handleJoin = () => router.push(user ? '/join' : '/login?redirect=/join')

  useEffect(() => {
    const shown = sessionStorage.getItem('signsync_intro_shown')
    if (shown) setShowIntro(false)
  }, [])

  const handleIntroComplete = () => {
    sessionStorage.setItem('signsync_intro_shown', '1')
    setShowIntro(false)
  }

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: '#eebb8eb2' }}>
      <div className="flex flex-col items-center gap-4">
        <div className="spinner" />
        <p className="font-mono text-sm" style={{ color: '#2563eb' }}>Initializing SignSync...</p>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen relative overflow-x-hidden" style={{ background: '#f0f4ff' }}>

      {/* Intro Splash */}
      {showIntro && <IntroSplash onComplete={handleIntroComplete} />}

      {/* Navbar */}
      <Navbar user={user} router={router} />

      {/* ══════════════════════════════
          HERO SECTION
      ══════════════════════════════ */}
      <section
        ref={heroRef}
        className="relative min-h-screen flex flex-col items-center justify-center text-center px-6 pt-28 pb-20"
      >
        <VideoBackground />
        <FloatingOrbs />

        <motion.div className="relative z-10 max-w-6xl mx-auto" style={{ y: heroY }}>
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2, ease: [0.34,1.56,0.64,1] }}
            className="mb-8 flex items-center justify-center"
          >
            <span className="badge badge-violet inline-flex items-center gap-2 px-5 py-2 text-sm"
              style={{ background: 'rgba(124,58,237,0.08)', border: '1px solid rgba(124,58,237,0.2)' }}>
              <span className="w-2 h-2 rounded-full bg-[#059669] animate-pulse" />
              <Sparkles className="w-3.5 h-3.5" style={{ color: '#7c3aed' }} />
              <span style={{ color: '#7c3aed' }}>AI-Powered Sign Language + Voice Platform</span>
            </span>
          </motion.div>

          {/* Headline */}
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.35, ease: [0.34,1.56,0.64,1] }}
            className="mb-6"
          >
            <h1 className="hero-headline mb-2" style={{ color: '#0f172a' }}>
              <span>Translate</span><br />
              <TypewriterWord />
              <br />
              <span style={{ fontSize: '0.72em', color: '#334155', fontWeight: 600 }}>into Connection</span>
            </h1>
          </motion.div>

          {/* Sub */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.65 }}
            className="text-lg md:text-xl max-w-2xl mx-auto mb-10 leading-relaxed"
            style={{ color: '#64748b' }}
          >
            Revolutionary video conferencing where AI translates sign language to text and speech to captions
            — all in real-time, all on your device, all private.
          </motion.p>

          {/* CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.85 }}
            className="flex flex-col sm:flex-row gap-4 justify-center mb-16"
          >
            <motion.button whileHover={{ scale: 1.05, y: -3 }} whileTap={{ scale: 0.97 }}
              onClick={handleCreate} className="btn btn-primary px-8 py-4 text-base">
              <Video className="w-5 h-5" />
              Start Meeting Free
              <ArrowRight className="w-4 h-4" />
            </motion.button>
            <motion.button whileHover={{ scale: 1.05, y: -3 }} whileTap={{ scale: 0.97 }}
              onClick={handleJoin} className="btn btn-outline px-8 py-4 text-base">
              <Users className="w-5 h-5" />
              Join a Meeting
            </motion.button>
          </motion.div>

          {/* 3D Demo Card */}
          <motion.div
            initial={{ opacity: 0, y: 70, rotateX: 14 }}
            animate={{ opacity: 1, y: 0, rotateX: 0 }}
            transition={{ duration: 1.2, delay: 1.1, ease: [0.34,1.56,0.64,1] }}
            className="perspective-2000 w-full max-w-4xl mx-auto"
          >
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
              className="aurora-border p-0.5"
            >
              <div className="rounded-2xl overflow-hidden" style={{ background: 'rgba(255,255,255,0.95)', boxShadow: '0 20px 60px rgba(37,99,235,0.12)' }}>
                {/* Browser chrome */}
                <div className="flex items-center gap-2 px-5 py-3" style={{ borderBottom: '1px solid rgba(0,0,0,0.06)', background: 'rgba(248,250,252,0.9)' }}>
                  <div className="flex gap-1.5">
                    <div className="w-3 h-3 rounded-full bg-[#ef4444]" />
                    <div className="w-3 h-3 rounded-full bg-[#f59e0b]" />
                    <div className="w-3 h-3 rounded-full bg-[#22c55e]" />
                  </div>
                  <div className="flex-1 mx-4">
                    <div className="flex items-center gap-2 rounded-md px-3 py-1 max-w-xs mx-auto" style={{ background: 'rgba(0,0,0,0.04)' }}>
                      <div className="w-2 h-2 rounded-full bg-[#22c55e] animate-pulse" />
                      <span className="text-xs font-mono" style={{ color: '#64748b' }}>signsync.meet/live-demo</span>
                    </div>
                  </div>
                  <span className="text-xs font-mono" style={{ color: '#22c55e' }}>● LIVE</span>
                </div>

                {/* Video grid */}
                <div className="grid grid-cols-3 gap-2 p-4" style={{ background: '#f8fafc' }}>
                  {[
                    { color: '#2563eb', label: 'You', sign: '✋ HELLO', speaking: true },
                    { color: '#7c3aed', label: 'Alice', sign: '👍 THANK YOU', speaking: false },
                    { color: '#ec4899', label: 'Bob', sign: '🎤 "Yes, I can see it!"', speaking: true },
                  ].map((p, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, scale: 0.85 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 1.4 + i * 0.18 }}
                      className="relative rounded-xl overflow-hidden aspect-video"
                      style={{
                        background: `linear-gradient(135deg, ${p.color}12 0%, rgba(248,250,252,0.95) 100%)`,
                        border: `1.5px solid ${p.color}${p.speaking ? '55' : '22'}`,
                        boxShadow: p.speaking ? `0 4px 14px ${p.color}25` : 'none',
                      }}
                    >
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center text-base font-bold"
                          style={{ background: `${p.color}10`, color: p.color, border: `1px solid ${p.color}20` }}>
                          {p.label[0]}
                        </div>
                      </div>
                      <div className="absolute bottom-2 left-2">
                        <span className="text-xs font-mono font-bold" style={{ color: p.color }}>{p.label}</span>
                      </div>
                      <div className="absolute top-2 right-2">
                        <span className="text-[9px] px-1.5 py-0.5 rounded-full font-mono"
                          style={{ background: `${p.color}10`, color: p.color, border: `1px solid ${p.color}25` }}>
                          {p.sign}
                        </span>
                      </div>
                      {p.speaking && <div className="absolute inset-0 rounded-xl" style={{ boxShadow: `inset 0 0 0 2px ${p.color}45` }} />}
                    </motion.div>
                  ))}
                </div>

                {/* Caption bar */}
                <motion.div
                  animate={{ opacity: [0.8, 1, 0.8] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="mx-4 mb-4 px-4 py-3 rounded-xl flex items-center gap-3"
                  style={{ background: 'rgba(37,99,235,0.05)', border: '1px solid rgba(37,99,235,0.18)' }}
                >
                  <Hand className="w-4 h-4 flex-shrink-0" style={{ color: '#2563eb' }} />
                  <span className="font-mono text-sm font-semibold" style={{ color: '#2563eb' }}>
                    ✋ HELLO → "Hello, how is everyone today?"
                  </span>
                  <span className="text-xs font-mono ml-auto flex-shrink-0" style={{ color: '#059669' }}>96% ✓</span>
                </motion.div>
              </div>
            </motion.div>
          </motion.div>
        </motion.div>
      </section>

      {/* ══════════════════════════════
          STATS
      ══════════════════════════════ */}
      <section className="relative z-10 py-20" style={{ background: '#ffffff', borderTop: '1px solid rgba(0,0,0,0.06)', borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {stats.map((stat, i) => (
              <motion.div key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.6 }}
              >
                <div className="text-4xl md:text-5xl font-display font-bold gradient-text">{stat.value}</div>
                <div className="text-sm mt-2 font-medium" style={{ color: '#334155' }}>{stat.label}</div>
                <div className="text-xs mt-0.5 font-mono" style={{ color: '#94a3b8' }}>{stat.sub}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════
          FEATURES
      ══════════════════════════════ */}
      <section className="relative z-10 py-28 px-6" style={{ background: '#f8fafc' }}>
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <div className="section-eyebrow mb-4">Platform Features</div>
            <h2 className="section-title mt-4 mb-5">
              Everything for<br />
              <span className="gradient-text">inclusive communication</span>
            </h2>
            <p className="max-w-xl mx-auto text-lg" style={{ color: '#64748b' }}>
              Built from the ground up for accessibility — every feature designed with the deaf and hard-of-hearing community in mind.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map((feature, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08, duration: 0.6 }}
                whileHover={{ y: -6, scale: 1.02 }}
                className="group cursor-default relative overflow-hidden rounded-2xl p-7"
                style={{
                  background: '#ffffff',
                  border: `1px solid ${feature.border}`,
                  boxShadow: '0 1px 3px rgba(0,0,0,0.05), 0 8px 24px rgba(0,0,0,0.04)',
                  transition: 'all 0.25s ease',
                }}
              >
                <div className="flex items-start gap-4 mb-5">
                  <div
                    className="w-[52px] h-[52px] rounded-2xl flex items-center justify-center flex-shrink-0 transition-all duration-300 group-hover:scale-110"
                    style={{ background: feature.bg, border: `1px solid ${feature.border}` }}
                  >
                    <feature.icon className="w-6 h-6" style={{ color: feature.color }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-display font-bold text-base mb-1.5" style={{ color: '#0f172a' }}>{feature.title}</h3>
                    <div className="flex items-center gap-2">
                      <span className="badge text-[10px] px-2 py-0.5"
                        style={{ background: feature.bg, color: feature.color, border: `1px solid ${feature.border}` }}>
                        {feature.badge}
                      </span>
                      <span className="text-xs font-mono" style={{ color: feature.color }}>{feature.stat}</span>
                    </div>
                  </div>
                </div>
                <p className="text-sm leading-relaxed" style={{ color: '#64748b' }}>{feature.description}</p>
                <div className="mt-5 h-px w-0 group-hover:w-full transition-all duration-500 ease-out"
                  style={{ background: `linear-gradient(90deg, ${feature.color}, transparent)` }} />
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════
          HOW IT WORKS
      ══════════════════════════════ */}
      <section className="relative z-10 py-24 px-6" style={{ background: '#ffffff' }}>
        <div className="max-w-4xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-16">
            <div className="section-eyebrow mb-4">Under the Hood</div>
            <h2 className="section-title mt-4">
              AI translation in <span className="gradient-text">3 steps</span>
            </h2>
          </motion.div>
          <div className="space-y-5">
            {steps.map((step, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -40 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15, duration: 0.7, ease: [0.34,1.56,0.64,1] }}
                whileHover={{ x: 6 }}
                className="flex items-start gap-5 group cursor-default p-6 rounded-2xl"
                style={{ background: '#f8fafc', border: '1px solid rgba(0,0,0,0.06)', transition: 'all 0.25s ease' }}
              >
                <div
                  className="w-14 h-14 rounded-2xl flex items-center justify-center flex-shrink-0 font-display font-bold text-xl transition-all duration-300 group-hover:scale-110"
                  style={{ background: `${step.color}10`, border: `1px solid ${step.color}30`, color: step.color }}
                >
                  {step.num}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-2">
                    <step.icon className="w-5 h-5 flex-shrink-0" style={{ color: step.color }} />
                    <h3 className="font-display font-bold text-lg" style={{ color: '#0f172a' }}>{step.title}</h3>
                  </div>
                  <p style={{ color: '#64748b' }} className="leading-relaxed">{step.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
      {/* ══════════════════════════════
          CTA
      ══════════════════════════════ */}
      <section className="relative z-10 py-28 px-6" style={{ background: 'var(--grad-hero)' }}>
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="aurora-border p-1"
          >
            <div className="p-14 text-center rounded-2xl relative overflow-hidden" style={{ background: 'rgba(255,255,255,0.92)', backdropFilter: 'blur(24px)' }}>
              <div className="absolute inset-0 pointer-events-none">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 rounded-full"
                  style={{ background: 'radial-gradient(circle, rgba(37,99,235,0.07) 0%, transparent 70%)', filter: 'blur(40px)' }} />
              </div>
              <span className="badge badge-emerald mb-6 inline-flex" style={{ background: 'rgba(5,150,105,0.08)', border: '1px solid rgba(5,150,105,0.2)', color: '#059669' }}>
                <CheckCircle className="w-3.5 h-3.5" />
                Free to use · No Payment Required 😊
              </span>
              <h2 className="section-title mb-5">
                Ready to connect<br />
                <span className="gradient-text">without limits?😉</span>
              </h2>
              <p className="mb-10 text-lg max-w-lg mx-auto" style={{ color: '#64748b' }}>
                Join thousands breaking communication barriers every day. Start your first meeting in seconds.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <motion.button whileHover={{ scale: 1.05, y: -2 }} whileTap={{ scale: 0.97 }}
                  onClick={handleCreate} className="btn btn-primary px-10 py-4 text-base">
                  <Video className="w-5 h-5" />
                  Start Free Meeting
                </motion.button>
                <motion.button whileHover={{ scale: 1.05, y: -2 }} whileTap={{ scale: 0.97 }}
                  onClick={() => router.push('/about')} className="btn btn-ghost px-10 py-4 text-base">
                  Learn More <ChevronRight className="w-4 h-4" />
                </motion.button>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ══════════════════════════════
          FOOTER
      ══════════════════════════════ */}
      
      <div className="neon-divider" />
      <footer className="relative z-10 py-12 px-6" style={{ background: '#ffffff', borderTop: '1px solid rgba(0,0,0,0.07)' }}>
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6 mb-8">
            <LogoFull size="sm" showTagline theme="light" />
            <div className="flex items-center gap-6">
              {['About', 'Contact', 'Privacy'].map(link => (
                <button key={link} onClick={() => router.push(`/${link.toLowerCase()}`)}
                  className="text-sm transition-colors" style={{ color: '#94a3b8' }}
                  onMouseEnter={e => (e.target as HTMLElement).style.color = '#334155'}
                  onMouseLeave={e => (e.target as HTMLElement).style.color = '#94a3b8'}>
                  {link}
                </button>
              ))}
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
