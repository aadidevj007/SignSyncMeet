'use client'

/**
 * SignSync Meet — Ultra-Cinematic Intro v5.0
 *
 * New design: Aurora/gradient light theme splash
 * – Brilliant white-to-violet aurora background
 * – 3D holographic logo reveal
 * – Liquid chrome wordmark
 * – Morphing gradient orbs
 * – Smooth cinematic exit
 */

import React, { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { LogoMark } from './Logo'

/* ─── Morphing Aurora Background ─── */
function AuroraBackground() {
  return (
    <div className="absolute inset-0 overflow-hidden">
      {/* Base gradient */}
      <div className="absolute inset-0" style={{
        background: 'linear-gradient(135deg, #0a0118 0%, #0d0530 30%, #06021a 60%, #120a2e 100%)',
      }} />

      {/* Animated aurora orbs */}
      <motion.div
        className="absolute rounded-full"
        style={{
          width: '70vw', height: '70vw',
          top: '-20%', left: '-15%',
          background: 'radial-gradient(circle, rgba(99,102,241,0.35) 0%, rgba(139,92,246,0.2) 40%, transparent 70%)',
          filter: 'blur(60px)',
        }}
        animate={{ x: [0, 40, 0], y: [0, -30, 0], scale: [1, 1.15, 1] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute rounded-full"
        style={{
          width: '60vw', height: '60vw',
          bottom: '-15%', right: '-10%',
          background: 'radial-gradient(circle, rgba(236,72,153,0.30) 0%, rgba(167,139,250,0.18) 40%, transparent 70%)',
          filter: 'blur(70px)',
        }}
        animate={{ x: [0, -50, 0], y: [0, 40, 0], scale: [1, 1.2, 1] }}
        transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
      />
      <motion.div
        className="absolute rounded-full"
        style={{
          width: '50vw', height: '50vw',
          top: '30%', left: '50%',
          background: 'radial-gradient(circle, rgba(59,130,246,0.28) 0%, rgba(99,102,241,0.15) 40%, transparent 70%)',
          filter: 'blur(80px)',
        }}
        animate={{ x: [0, 30, -20, 0], y: [0, -20, 30, 0], scale: [1, 1.1, 0.95, 1] }}
        transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
      />

      {/* Fine star grid */}
      <div className="absolute inset-0" style={{
        backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.08) 1px, transparent 1px)',
        backgroundSize: '40px 40px',
      }} />

      {/* Subtle noise texture */}
      <div className="absolute inset-0 opacity-[0.03]" style={{
        backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 256 256\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'noise\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.9\' numOctaves=\'4\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23noise)\' opacity=\'1\'/%3E%3C/svg%3E")',
        backgroundRepeat: 'repeat',
        backgroundSize: '200px 200px',
      }} />
    </div>
  )
}

/* ─── Floating particles ─── */
function FloatingParticles() {
  const count = 40
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {Array.from({ length: count }).map((_, i) => {
        const size = Math.random() * 3 + 1
        const x = Math.random() * 100
        const delay = Math.random() * 5
        const duration = Math.random() * 8 + 8
        const colors = ['#818cf8','#a78bfa','#f472b6','#60a5fa','#c084fc']
        const color = colors[i % colors.length]
        return (
          <motion.div
            key={i}
            className="absolute rounded-full"
            style={{
              width: size, height: size,
              left: `${x}%`,
              bottom: '-5%',
              background: color,
              boxShadow: `0 0 ${size * 3}px ${color}`,
            }}
            animate={{ y: [0, -(window?.innerHeight || 900) - 100], opacity: [0, 0.9, 0.9, 0] }}
            transition={{
              duration,
              delay,
              repeat: Infinity,
              ease: 'linear',
            }}
          />
        )
      })}
    </div>
  )
}

/* ─── Holographic flare ─── */
function HoloFlare({ triggered }: { triggered: boolean }) {
  if (!triggered) return null
  return (
    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
      {/* Core burst */}
      <motion.div
        className="absolute rounded-full"
        style={{
          width: 80, height: 80,
          background: 'radial-gradient(circle, rgba(255,255,255,0.95) 0%, rgba(167,139,250,0.6) 40%, transparent 70%)',
          filter: 'blur(2px)',
        }}
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: [0, 3, 0], opacity: [0, 1, 0] }}
        transition={{ duration: 0.7, ease: 'easeOut' }}
      />

      {/* Rings */}
      {[1, 2, 3, 4].map((n, i) => (
        <motion.div
          key={n}
          className="absolute rounded-full border"
          style={{
            width: 60, height: 60,
            borderColor: ['rgba(99,102,241,0.9)', 'rgba(167,139,250,0.7)', 'rgba(236,72,153,0.6)', 'rgba(59,130,246,0.5)'][i],
            borderWidth: 2 - i * 0.3,
          }}
          initial={{ scale: 0, opacity: 1 }}
          animate={{ scale: [0, 2 + i * 2], opacity: [0.9, 0] }}
          transition={{ duration: 0.8 + i * 0.3, ease: 'easeOut', delay: i * 0.08 }}
        />
      ))}

      {/* Light rays */}
      {Array.from({ length: 24 }).map((_, i) => {
        const angle = (i / 24) * 360
        const len = 50 + (i % 3) * 40
        const colors = ['rgba(99,102,241,0.9)', 'rgba(167,139,250,0.8)', 'rgba(236,72,153,0.7)']
        return (
          <motion.div
            key={i}
            className="absolute rounded-full"
            style={{
              width: 1, height: len,
              background: `linear-gradient(to top, ${colors[i % 3]}, transparent)`,
              transformOrigin: '50% 100%',
              bottom: '50%', left: '50%',
              marginLeft: '-0.5px',
              rotate: angle,
            }}
            initial={{ scaleY: 0, opacity: 0 }}
            animate={{ scaleY: [0, 1, 0], opacity: [0, 1, 0] }}
            transition={{ duration: 0.9, delay: 0.05 + i * 0.015, ease: 'easeOut' }}
          />
        )
      })}
    </div>
  )
}

/* ─── Scanning line ─── */
function ScanLine() {
  return (
    <motion.div
      className="absolute left-0 right-0 h-px pointer-events-none"
      style={{
        background: 'linear-gradient(90deg, transparent 0%, rgba(99,102,241,0) 10%, rgba(99,102,241,0.8) 30%, rgba(167,139,250,0.9) 50%, rgba(236,72,153,0.7) 70%, rgba(99,102,241,0) 90%, transparent 100%)',
        boxShadow: '0 0 30px rgba(99,102,241,0.7), 0 0 60px rgba(167,139,250,0.4)',
      }}
      initial={{ top: '-2px', opacity: 0 }}
      animate={{ top: '102%', opacity: [0, 1, 1, 0] }}
      transition={{ duration: 2.5, ease: 'linear' }}
    />
  )
}

/* ─── Main Component ─── */
export default function IntroSplash({ onComplete }: { onComplete: () => void }) {
  const [phase, setPhase] = useState(0)
  // 0=black, 1=bg+logo, 2=burst, 3=wordmark, 4=meet, 5=tagline+progress, 6=exit

  useEffect(() => {
    const starts = [250, 800, 1100, 1700, 2200, 3700]
    const exitTimer = setTimeout(onComplete, 4500)
    const phaseTimers = starts.map((t, i) => setTimeout(() => setPhase(i + 1), t))
    return () => { [...phaseTimers, exitTimer].forEach(clearTimeout) }
  }, [onComplete])

  const isExiting = phase >= 6

  return (
    <AnimatePresence>
      {(phase < 6 || isExiting) && (
        <motion.div
          className="fixed inset-0 z-[9999] flex items-center justify-center overflow-hidden"
          animate={isExiting ? {
            scale: 1.12,
            opacity: 0,
            filter: 'blur(24px) brightness(1.5)',
          } : { scale: 1, opacity: 1, filter: 'blur(0px) brightness(1)' }}
          transition={{ duration: 0.8, ease: [0.4, 0, 0.2, 1] }}
          onAnimationComplete={() => { if (isExiting) onComplete() }}
        >
          {/* Aurora BG */}
          <AuroraBackground />

          {/* Floating particles — phase 1+ */}
          {phase >= 1 && <FloatingParticles />}

          {/* Scan line — phase 2+ */}
          {phase >= 2 && <ScanLine />}

          {/* HUD corner brackets */}
          {phase >= 2 && ['top-5 left-5', 'top-5 right-5', 'bottom-5 left-5', 'bottom-5 right-5'].map((pos, i) => (
            <motion.div
              key={i}
              className={`absolute ${pos} w-10 h-10 pointer-events-none`}
              style={{
                borderTop: i < 2 ? '1.5px solid rgba(167,139,250,0.5)' : 'none',
                borderBottom: i >= 2 ? '1.5px solid rgba(167,139,250,0.5)' : 'none',
                borderLeft: i % 2 === 0 ? '1.5px solid rgba(167,139,250,0.5)' : 'none',
                borderRight: i % 2 === 1 ? '1.5px solid rgba(167,139,250,0.5)' : 'none',
              }}
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4, delay: 0.1 + i * 0.08, ease: [0.34,1.56,0.64,1] }}
            />
          ))}

          {/* ── CENTRE CONTENT ── */}
          <div className="relative z-10 flex flex-col items-center" style={{ perspective: '1200px' }}>

            {/* Logo */}
            {phase >= 1 && (
              <motion.div
                className="relative mb-10"
                initial={{ scale: 0.05, opacity: 0, rotateY: -180, z: -500 }}
                animate={{ scale: 1, opacity: 1, rotateY: 0, z: 0 }}
                transition={{ duration: 1, ease: [0.34, 1.56, 0.64, 1] }}
              >
                {/* Outer glow rings */}
                {[80, 120, 160].map((size, i) => (
                  <motion.div
                    key={i}
                    className="absolute rounded-full"
                    style={{
                      width: size, height: size,
                      top: '50%', left: '50%',
                      transform: 'translate(-50%, -50%)',
                      border: `1px solid rgba(${['99,102,241', '167,139,250', '236,72,153'][i]},${0.4 - i * 0.1})`,
                    }}
                    animate={{ scale: [1, 1.08, 1], opacity: [0.4 - i * 0.1, 0.8 - i * 0.2, 0.4 - i * 0.1] }}
                    transition={{ duration: 2 + i * 0.5, repeat: Infinity, ease: 'easeInOut', delay: i * 0.3 }}
                  />
                ))}

                {/* Spinning gradient border */}
                <motion.div
                  className="absolute -inset-4 rounded-3xl"
                  style={{
                    background: 'transparent',
                    border: '2px solid transparent',
                    backgroundImage: 'linear-gradient(#0d0530, #0d0530), linear-gradient(135deg, #6366f1, #a78bfa, #ec4899, #6366f1)',
                    backgroundOrigin: 'border-box',
                    backgroundClip: 'padding-box, border-box',
                  }}
                  animate={{ rotate: 360 }}
                  transition={{ duration: 6, repeat: Infinity, ease: 'linear' }}
                />

                {/* Glow blob behind logo */}
                <motion.div
                  className="absolute -inset-8 rounded-full"
                  style={{
                    background: 'radial-gradient(circle, rgba(99,102,241,0.4) 0%, rgba(167,139,250,0.2) 50%, transparent 70%)',
                    filter: 'blur(20px)',
                  }}
                  animate={{ scale: [1, 1.2, 1], opacity: [0.6, 1, 0.6] }}
                  transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                />

                {/* Logo mark */}
                <div style={{
                  filter: 'drop-shadow(0 0 30px rgba(99,102,241,0.8)) drop-shadow(0 0 60px rgba(167,139,250,0.5)) drop-shadow(0 0 120px rgba(236,72,153,0.3))',
                }}>
                  <LogoMark size={96} variant="dark" />
                </div>

                {/* Holographic flare */}
                <HoloFlare triggered={phase >= 2} />
              </motion.div>
            )}

            {/* Wordmark: SignSync */}
            {phase >= 3 && (
              <motion.div
                className="flex items-baseline gap-1 justify-center overflow-hidden"
                style={{ perspective: '800px' }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                {/* "Sign" */}
                <motion.span
                  className="font-display font-black"
                  style={{
                    fontSize: 'clamp(3.5rem, 10vw, 7rem)',
                    letterSpacing: '-0.05em',
                    lineHeight: 1,
                    color: '#ffffff',
                    textShadow: '0 0 60px rgba(255,255,255,0.4), 0 0 120px rgba(167,139,250,0.3)',
                  }}
                  initial={{ opacity: 0, x: -80, rotateY: -30, filter: 'blur(16px)' }}
                  animate={{ opacity: 1, x: 0, rotateY: 0, filter: 'blur(0px)' }}
                  transition={{ duration: 0.7, ease: [0.34, 1.56, 0.64, 1] }}
                >
                  Sign
                </motion.span>

                {/* "Sync" — vivid gradient */}
                <motion.span
                  className="font-display font-black"
                  style={{
                    fontSize: 'clamp(3.5rem, 10vw, 7rem)',
                    letterSpacing: '-0.05em',
                    lineHeight: 1,
                    background: 'linear-gradient(135deg, #818cf8 0%, #a78bfa 35%, #f472b6 65%, #60a5fa 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text',
                    filter: 'drop-shadow(0 0 30px rgba(167,139,250,0.8))',
                  }}
                  initial={{ opacity: 0, x: 80, rotateY: 30, filter: 'blur(16px)' }}
                  animate={{ opacity: 1, x: 0, rotateY: 0, filter: 'blur(0px)' }}
                  transition={{ duration: 0.7, ease: [0.34, 1.56, 0.64, 1], delay: 0.06 }}
                >
                  Sync
                </motion.span>
              </motion.div>
            )}

            {/* Animated divider line */}
            {phase >= 3 && (
              <motion.div
                className="h-px mt-3 mb-5 rounded-full"
                style={{
                  background: 'linear-gradient(90deg, transparent, #6366f1, #a78bfa, #f472b6, #60a5fa, transparent)',
                  boxShadow: '0 0 20px rgba(167,139,250,0.6)',
                }}
                initial={{ width: 0, opacity: 0 }}
                animate={{ width: '85%', opacity: 1 }}
                transition={{ duration: 1, delay: 0.5, ease: 'easeOut' }}
              />
            )}

            {/* "MEET" subtitle */}
            {phase >= 4 && (
              <motion.div
                initial={{ opacity: 0, y: 24, scale: 0.85, filter: 'blur(8px)' }}
                animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
                transition={{ duration: 0.6, ease: [0.34, 1.56, 0.64, 1] }}
              >
                <span
                  className="font-display font-light tracking-[0.45em] uppercase"
                  style={{
                    fontSize: 'clamp(1.2rem, 3.5vw, 2.2rem)',
                    color: 'rgba(196,181,253,0.7)',
                    letterSpacing: '0.45em',
                  }}
                >
                  M E E T
                </span>
              </motion.div>
            )}

            {/* Tagline + progress */}
            {phase >= 5 && (
              <motion.div
                className="mt-10 text-center flex flex-col items-center gap-5"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7 }}
              >
                {/* Tagline */}
                <p
                  className="font-mono text-xs tracking-[0.3em] uppercase"
                  style={{ color: 'rgba(148,163,184,0.55)' }}
                >
                  AI Sign Language · Voice · Video Conferencing
                </p>

                {/* Progress bar */}
                <div className="flex items-center gap-4">
                  <div className="relative w-40 h-0.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.08)' }}>
                    <motion.div
                      className="absolute inset-y-0 left-0 rounded-full"
                      style={{
                        background: 'linear-gradient(90deg, #6366f1, #a78bfa, #f472b6)',
                        boxShadow: '0 0 12px rgba(167,139,250,0.8)',
                      }}
                      initial={{ width: '0%' }}
                      animate={{ width: '100%' }}
                      transition={{ duration: 1.4, ease: 'easeInOut' }}
                    />
                    {/* Shimmer overlay */}
                    <motion.div
                      className="absolute inset-y-0 w-1/3 rounded-full"
                      style={{
                        background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.6), transparent)',
                      }}
                      animate={{ x: ['-100%', '300%'] }}
                      transition={{ duration: 1.2, ease: 'easeInOut', repeat: 1 }}
                    />
                  </div>

                  {/* Pulse dots */}
                  {[0, 1, 2].map(i => (
                    <motion.div
                      key={i}
                      className="w-1.5 h-1.5 rounded-full"
                      style={{
                        background: ['#818cf8', '#a78bfa', '#f472b6'][i],
                        boxShadow: `0 0 8px ${ ['#818cf8', '#a78bfa', '#f472b6'][i] }`,
                      }}
                      animate={{ scale: [1, 2, 1], opacity: [0.5, 1, 0.5] }}
                      transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.25 }}
                    />
                  ))}
                </div>

                {/* Status label */}
                <motion.p
                  className="font-mono text-[10px] tracking-widest"
                  style={{ color: 'rgba(148,163,184,0.4)' }}
                  animate={{ opacity: [0.4, 0.8, 0.4] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                >
                  INITIALIZING AI ENGINE...
                </motion.p>
              </motion.div>
            )}
          </div>

          {/* Version watermark */}
          {phase >= 5 && (
            <motion.div
              className="absolute bottom-6 right-8 font-mono text-xs"
              style={{ color: 'rgba(148,163,184,0.2)' }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
            >
              v5.0 · AI Build
            </motion.div>
          )}

          {/* Subtle top gradient overlay */}
          <div className="absolute inset-x-0 top-0 h-32 pointer-events-none" style={{
            background: 'linear-gradient(to bottom, rgba(6,2,26,0.6), transparent)',
          }} />
          <div className="absolute inset-x-0 bottom-0 h-32 pointer-events-none" style={{
            background: 'linear-gradient(to top, rgba(6,2,26,0.6), transparent)',
          }} />
        </motion.div>
      )}
    </AnimatePresence>
  )
}
