'use client'

import React from 'react'
import { motion } from 'framer-motion'

interface LogoMarkProps {
  size?: number
  variant?: 'dark' | 'light' | 'color'
  className?: string
}

export function LogoMark({ size = 40, variant = 'color', className = '' }: LogoMarkProps) {
  const bgColor = variant === 'dark' ? '#0a1628' : variant === 'light' ? '#ffffff' : '#f0f4ff'
  const fgGrad = 'url(#logo-grad-1)'
  const uid = `logo-${variant}-${size}`

  return (
    <svg
      width={size} height={size} viewBox="0 0 40 40"
      fill="none" xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <defs>
        <linearGradient id={`${uid}-g1`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#2563eb" />
          <stop offset="50%" stopColor="#7c3aed" />
          <stop offset="100%" stopColor="#ec4899" />
        </linearGradient>
        <linearGradient id={`${uid}-g2`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#2563eb" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#7c3aed" stopOpacity="0.8" />
        </linearGradient>
        <filter id={`${uid}-glow`}>
          <feGaussianBlur stdDeviation="1.2" result="blur" />
          <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
        <radialGradient id={`${uid}-bg`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={bgColor} />
          <stop offset="100%" stopColor={variant === 'light' ? '#f0f4ff' : bgColor} />
        </radialGradient>
      </defs>

      {/* Background */}
      <rect width="40" height="40" rx="11" fill={`url(#${uid}-bg)`} />

      {/* Gradient border ring */}
      <rect x="0.75" y="0.75" width="38.5" height="38.5" rx="10.5"
        stroke={`url(#${uid}-g1)`} strokeWidth="1.5" fill="none" opacity="0.55" />

      {/* Signal arcs – left */}
      <path d="M 9 20 Q 7 15.5 9 11.5" stroke={`url(#${uid}-g2)`} strokeWidth="1.6" fill="none" strokeLinecap="round" opacity="0.75" />
      <path d="M 6 22 Q 2.5 15.5 6 9.5" stroke={`url(#${uid}-g2)`} strokeWidth="1.4" fill="none" strokeLinecap="round" opacity="0.4" />

      {/* Signal arcs – right */}
      <path d="M 31 20 Q 33 15.5 31 11.5" stroke={`url(#${uid}-g2)`} strokeWidth="1.6" fill="none" strokeLinecap="round" opacity="0.75" />
      <path d="M 34 22 Q 37.5 15.5 34 9.5" stroke={`url(#${uid}-g2)`} strokeWidth="1.4" fill="none" strokeLinecap="round" opacity="0.4" />

      {/* Palm */}
      <rect x="14" y="20" width="12" height="9" rx="3" fill={`url(#${uid}-g1)`} filter={`url(#${uid}-glow)`} />
      {/* Fingers */}
      <rect x="14" y="11.5" width="3" height="10" rx="1.5" fill={`url(#${uid}-g1)`} />
      <rect x="18.5" y="9.5" width="3" height="12" rx="1.5" fill={`url(#${uid}-g1)`} />
      <rect x="23" y="11.5" width="3" height="10" rx="1.5" fill={`url(#${uid}-g1)`} />
      {/* Thumb */}
      <rect x="9.5" y="21" width="5.5" height="3.2" rx="1.6" fill={`url(#${uid}-g1)`} transform="rotate(-18 12 22)" />
      {/* Center dot */}
      <circle cx="20" cy="24" r="1.5" fill="#2563eb" opacity="0.95" filter={`url(#${uid}-glow)`} />
    </svg>
  )
}

/* ─── LogoFull: adapts text color to light or dark context ─── */
interface LogoFullProps {
  size?: 'sm' | 'md' | 'lg' | 'xl'
  showTagline?: boolean
  className?: string
  onClick?: () => void
  theme?: 'light' | 'dark'
}

const SIZES = {
  sm: { mark: 30, title: '1.05rem', tag: '0.53rem' },
  md: { mark: 38, title: '1.22rem', tag: '0.62rem' },
  lg: { mark: 50, title: '1.55rem', tag: '0.7rem' },
  xl: { mark: 66, title: '2rem',    tag: '0.82rem' },
}

export function LogoFull({ size = 'md', showTagline = false, className = '', onClick, theme = 'light' }: LogoFullProps) {
  const s = SIZES[size]
  const isDark = theme === 'dark'
  const signColor = isDark ? '#ffffff' : '#0f172a'
  const meetColor = isDark ? 'rgba(255,255,255,0.5)' : '#64748b'

  return (
    <motion.div
      className={`flex items-center gap-3 cursor-pointer select-none ${className}`}
      onClick={onClick}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
    >
      <LogoMark size={s.mark} variant={isDark ? 'dark' : 'light'} />
      <div className="flex flex-col leading-none">
        <div className="font-display font-bold" style={{ fontSize: s.title, lineHeight: 1 }}>
          <span style={{ color: signColor }}>Sign</span>
          <span style={{
            background: 'linear-gradient(135deg, #2563eb, #7c3aed)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
          }}>Sync</span>
          <span style={{ color: meetColor, fontWeight: 500 }}> Meet</span>
        </div>
        {showTagline && (
          <div className="font-mono tracking-widest uppercase mt-1"
            style={{ fontSize: s.tag, color: isDark ? 'rgba(255,255,255,0.25)' : '#94a3b8', letterSpacing: '0.18em' }}>
            AI Sign Language Platform
          </div>
        )}
      </div>
    </motion.div>
  )
}

export default LogoMark