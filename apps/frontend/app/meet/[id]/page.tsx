"use client";
import type { LucideIcon } from 'lucide-react'

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Mic, MicOff, Video, VideoOff, Monitor, Hand, Users,
  MoreVertical, PhoneOff, Subtitles, X, Copy, Check,
  Activity, Download, Maximize, Mail, Trash2, Info,
  Radio, Minimize, MessageSquare, Smile
} from "lucide-react";
import { HandLandmarker, FaceLandmarker, FilesetResolver } from '@mediapipe/tasks-vision';
import {
  recognizeSignDebounced,
  detectEmotionSmoothed,
  type EmotionResult,
} from "@/lib/signRecognition";
import { LogoMark } from "@/components/Logo";
import { motion, AnimatePresence } from "framer-motion";
import "@/styles/meet.css";

type Entry = { text: string; confidence: number; ts: number; source: 'sign' | 'voice' };

/* ─── VU Meter ─── */
function VUMeter({ active }: { active: boolean }) {
  if (!active) return null
  return (
    <div className="flex items-end gap-0.5 h-3">
      {[1,2,3,4,5].map(i => (
        <div
          key={i}
          className="w-0.5 rounded-full vu-bar"
          style={{
            background: '#7c3aed',
            boxShadow: '0 0 3px rgba(124,58,237,0.5)',
            animationDelay: `${(i-1)*0.13}s`,
            minHeight: '20%',
          }}
        />
      ))}
    </div>
  )
}

/* ─── Control Button ─── */
function CtrlBtn({
  icon: Icon,
  label,
  onClick,
  active = false,
  danger = false,
  disabled = false,
  shortcut,
  activeColor = '#2563eb',
  badge,
}: {
  icon: LucideIcon
  label: string
  onClick: () => void
  active?: boolean
  danger?: boolean
  disabled?: boolean
  shortcut?: string
  activeColor?: string
  badge?: number
}) {
  return (
    <motion.button
      whileHover={{ scale: disabled ? 1 : 1.08, y: disabled ? 0 : -2 }}
      whileTap={{ scale: disabled ? 1 : 0.92 }}
      onClick={onClick}
      disabled={disabled}
      data-tooltip={shortcut ? `${label} [${shortcut}]` : label}
      className={`meet-ctrl relative ${disabled ? 'opacity-40 cursor-not-allowed' : ''}`}
      style={active && !danger ? {
        borderColor: `${activeColor}40`,
        background: `${activeColor}08`,
      } : danger ? {
        borderColor: 'rgba(220,38,38,0.35)',
        background: 'rgba(220,38,38,0.06)',
      } : {}}
    >
      <div
        className="meet-ctrl-icon"
        style={{
          background: active && !danger ? `${activeColor}12` : danger ? 'rgba(220,38,38,0.08)' : undefined,
          borderColor: active && !danger ? `${activeColor}35` : danger ? 'rgba(220,38,38,0.25)' : undefined,
        }}
      >
        <Icon size={18} style={{ color: active && !danger ? activeColor : danger ? '#dc2626' : '#334155' }} />
      </div>
      <span className="meet-ctrl-label">{label}</span>
      {active && !danger && (
        <motion.div
          className="absolute inset-0 rounded-2xl pointer-events-none"
          animate={{ boxShadow: [`0 0 0 0 ${activeColor}25`, `0 0 0 5px ${activeColor}00`] }}
          transition={{ duration: 1.5, repeat: Infinity }}
        />
      )}
      {badge !== undefined && badge > 0 && (
        <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full text-white text-[9px] font-bold flex items-center justify-center"
          style={{ background: '#ec4899' }}>
          {badge > 9 ? '9+' : badge}
        </span>
      )}
    </motion.button>
  )
}

/* ─── Confirm Dialog ─── */
function ConfirmDialog({ open, onClose, onConfirm, title, description, confirmLabel, danger = true }: {
  open: boolean; onClose: () => void; onConfirm: () => void;
  title: string; description: string; confirmLabel: string; danger?: boolean
}) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="meet-modal-backdrop fixed inset-0 z-50" onClick={onClose} />
          <motion.div
            initial={{ opacity: 0, scale: 0.88, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.88, y: 24 }}
            transition={{ duration: 0.28, ease: [0.34,1.56,0.64,1] }}
            className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-full max-w-sm p-7 meet-modal"
          >
            <div className="text-center">
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-5 mx-auto text-2xl"
                style={{ background: danger ? 'rgba(220,38,38,0.08)' : 'rgba(234,179,8,0.08)',
                  border: `1px solid ${danger ? 'rgba(220,38,38,0.25)' : 'rgba(234,179,8,0.25)'}` }}>
                {danger ? '⚠️' : '❓'}
              </div>
              <h3 className="font-display font-bold text-lg mb-2" style={{ color: '#0f172a' }}>{title}</h3>
              <p className="text-sm mb-7 leading-relaxed" style={{ color: '#64748b' }}>{description}</p>
              <div className="flex gap-3">
                <button onClick={onClose}
                  className="flex-1 py-3 rounded-2xl text-sm font-semibold transition-all"
                  style={{ border: '1px solid rgba(0,0,0,0.1)', color: '#64748b' }}>
                  Cancel
                </button>
                <button
                  onClick={onConfirm}
                  className="flex-1 py-3 rounded-2xl text-sm font-semibold transition-all"
                  style={{ background: danger ? 'rgba(220,38,38,0.1)' : 'rgba(234,179,8,0.1)',
                    border: `1px solid ${danger ? 'rgba(220,38,38,0.35)' : 'rgba(234,179,8,0.35)'}`,
                    color: danger ? '#dc2626' : '#d97706' }}>
                  {confirmLabel}
                </button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

/* ══════════════════════════════════════════════════
   MAIN MEETING PAGE
══════════════════════════════════════════════════ */
export default function MeetPage({ params }: { params: { id: string } | Promise<{ id: string }> }) {
  const router = useRouter()
  const mountedRef = useRef(true)

  const [meetingId, setMeetingId] = useState<string>("")
  const [isMuted, setIsMuted] = useState(false)
  const [isVideoOff, setIsVideoOff] = useState(false)
  const [isScreenSharing, setIsScreenSharing] = useState(false)
  const [showCaptions, setShowCaptions] = useState(true)
  const [showSidebar, setShowSidebar] = useState(false)
  const [showMoreMenu, setShowMoreMenu] = useState(false)
  const [showMeetingDetails, setShowMeetingDetails] = useState(false)
  const [showLeaveConfirm, setShowLeaveConfirm] = useState(false)
  const [sidebarTab, setSidebarTab] = useState<'people' | 'captions'>('people')
  const [captions, setCaptions] = useState<Entry[]>([])
  const [currentSign, setCurrentSign] = useState<{ text: string; confidence: number; emoji?: string } | null>(null)
  const [currentEmotion, setCurrentEmotion] = useState<EmotionResult | null>(null)
  const [timer, setTimer] = useState(0)
  const [stream, setStream] = useState<MediaStream | null>(null)
  const [handRaised, setHandRaised] = useState(false)
  const [participants] = useState([{ id: 1, name: 'You', isHost: true }])
  const [copiedLink, setCopiedLink] = useState(false)
  const [detectionStatus, setDetectionStatus] = useState({ hands: 0, fps: 0 })
  const [videoLoading, setVideoLoading] = useState(true)
  const [videoError, setVideoError] = useState<string | null>(null)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [isLeaving, setIsLeaving] = useState(false)

  const videoRef = useRef<HTMLVideoElement>(null)
  const handLandmarkerRef = useRef<HandLandmarker | null>(null)
  const faceLandmarkerRef = useRef<FaceLandmarker | null>(null)
  const recognitionRef = useRef<any>(null)
  const animationRef = useRef<number>()
  const streamRef = useRef<MediaStream | null>(null)
  const lastVideoTimeRef = useRef(-1)
  const fpsRef = useRef({ frames: 0, lastTime: Date.now() })
  const mutedRef = useRef(isMuted)
  const signBadgeTimerRef = useRef<NodeJS.Timeout>()
  const emotionTimerRef = useRef<NodeJS.Timeout>()

  useEffect(() => { mutedRef.current = isMuted }, [isMuted])
  useEffect(() => { streamRef.current = stream }, [stream])

  // Track mount state
  useEffect(() => {
    mountedRef.current = true
    return () => { mountedRef.current = false }
  }, [])

  // Resolve params
  useEffect(() => {
    if (params instanceof Promise) params.then(p => setMeetingId(p.id))
    else setMeetingId(params.id)
  }, [params])

  // Add caption
  const addCaption = useCallback((text: string, confidence: number, source: 'sign' | 'voice', emoji?: string) => {
    if (!mountedRef.current) return
    setCaptions(prev => [...prev.slice(-29), { text, confidence, ts: Date.now(), source }])
    if (source === 'sign') {
      setCurrentSign({ text, confidence, emoji })
      if (signBadgeTimerRef.current) clearTimeout(signBadgeTimerRef.current)
      signBadgeTimerRef.current = setTimeout(() => {
        if (mountedRef.current) setCurrentSign(null)
      }, 3500)
    }
  }, [])

  // Timer
  useEffect(() => {
    const t = setInterval(() => {
      if (mountedRef.current) setTimer(v => v + 1)
    }, 1000)
    return () => clearInterval(t)
  }, [])

  const formatTime = (s: number) => {
    const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60
    return h > 0
      ? `${h}:${m.toString().padStart(2,'0')}:${sec.toString().padStart(2,'0')}`
      : `${m.toString().padStart(2,'0')}:${sec.toString().padStart(2,'0')}`
  }

  // Init MediaPipe (Hand + Face)
  useEffect(() => {
    let mounted = true
    const init = async () => {
      try {
        const vision = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.8/wasm"
        )
        if (!mounted) return

        handLandmarkerRef.current = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task',
            delegate: "GPU",
          },
          runningMode: "VIDEO", numHands: 2,
          minHandDetectionConfidence: 0.55,
          minHandPresenceConfidence: 0.55,
          minTrackingConfidence: 0.5,
        })

        if (!mounted) return
        faceLandmarkerRef.current = await FaceLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task',
            delegate: "GPU",
          },
          runningMode: "VIDEO", numFaces: 1,
          minFaceDetectionConfidence: 0.5,
          minFacePresenceConfidence: 0.5,
          minTrackingConfidence: 0.5,
        })
      } catch (e) {
        console.error('MediaPipe init failed:', e)
      }
    }
    init()
    return () => {
      mounted = false
      if (animationRef.current) cancelAnimationFrame(animationRef.current)
    }
  }, [])

  // Camera stream
  useEffect(() => {
    let mounted = true, localStream: MediaStream | null = null
    const initMedia = async () => {
      try {
        setVideoLoading(true); setVideoError(null)
        if (!navigator.mediaDevices?.getUserMedia) throw new Error('getUserMedia not supported')
        const ms = await navigator.mediaDevices.getUserMedia({
          video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' },
          audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
        })
        if (!mounted) { ms.getTracks().forEach(t => t.stop()); return }
        localStream = ms; setStream(ms)
        if (videoRef.current) {
          videoRef.current.srcObject = ms
          videoRef.current.onloadeddata = () => { if (mounted) setVideoLoading(false) }
          try { await videoRef.current.play(); if (mounted) setVideoLoading(false) } catch (e) { if (mounted) { setVideoError(`${e}`); setVideoLoading(false) } }
        }
      } catch (e: any) {
        if (!mounted) return
        const msg = e.name === 'NotAllowedError' ? 'Camera/mic permission denied. Allow access and refresh.'
          : e.name === 'NotFoundError' ? 'No camera/microphone found.'
          : e.name === 'NotReadableError' ? 'Camera is in use by another app.'
          : `Media error: ${e.message}`
        setVideoError(msg); setVideoLoading(false)
      }
    }
    initMedia()
    return () => { mounted = false; localStream?.getTracks().forEach(t => t.stop()) }
  }, [])

  // Voice recognition
  useEffect(() => {
    if (typeof window === 'undefined') return
    const SpeechAPI = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    if (!SpeechAPI) return
    const rec = new SpeechAPI()
    rec.continuous = true; rec.interimResults = true; rec.lang = 'en-US'; rec.maxAlternatives = 1
    let shouldRestart = true, restartTimer: NodeJS.Timeout

    rec.onresult = (e: any) => {
      let final = ''
      for (let i = e.resultIndex; i < e.results.length; i++) {
        if (e.results[i].isFinal) final += e.results[i][0].transcript + ' '
      }
      if (final.trim() && !mutedRef.current && mountedRef.current) addCaption(final.trim(), 0.95, 'voice')
    }
    rec.onerror = (e: any) => { if (e.error === 'not-allowed') shouldRestart = false }
    rec.onend = () => { if (!shouldRestart || mutedRef.current) return; restartTimer = setTimeout(() => { try { rec.start() } catch {} }, 300) }

    recognitionRef.current = rec
    const startTimer = setTimeout(() => { try { rec.start() } catch {} }, 1000)
    return () => { shouldRestart = false; clearTimeout(restartTimer); clearTimeout(startTimer); try { rec.stop() } catch {} }
  }, [addCaption])

  useEffect(() => {
    if (!recognitionRef.current) return
    if (isMuted) { try { recognitionRef.current.stop() } catch {} }
    else if (stream) { try { recognitionRef.current.start() } catch {} }
  }, [isMuted, stream])

  // AI detection loop
  useEffect(() => {
    if (!stream || !videoRef.current) return
    const detectLoop = () => {
      if (!mountedRef.current) return
      const video = videoRef.current
      if (!video || video.readyState < 2) { animationRef.current = requestAnimationFrame(detectLoop); return }

      if (lastVideoTimeRef.current !== video.currentTime) {
        lastVideoTimeRef.current = video.currentTime
        const now = performance.now()

        try {
          if (handLandmarkerRef.current) {
            const hr = handLandmarkerRef.current.detectForVideo(video, now)
            if (hr.landmarks?.length > 0) {
              if (mountedRef.current) setDetectionStatus(prev => ({ ...prev, hands: hr.landmarks.length }))
              for (const lm of hr.landmarks) {
                const sign = recognizeSignDebounced(lm)
                if (sign) addCaption(sign.text, sign.confidence, 'sign', sign.emoji)
              }
            } else {
              if (mountedRef.current) setDetectionStatus(prev => ({ ...prev, hands: 0 }))
            }
          }
        } catch {}

        try {
          if (faceLandmarkerRef.current) {
            const fr = faceLandmarkerRef.current.detectForVideo(video, now)
            if (fr.faceLandmarks?.length > 0) {
              const emotion = detectEmotionSmoothed(fr.faceLandmarks[0])
              if (emotion && mountedRef.current) {
                setCurrentEmotion(emotion)
                if (emotionTimerRef.current) clearTimeout(emotionTimerRef.current)
                emotionTimerRef.current = setTimeout(() => {
                  if (mountedRef.current) setCurrentEmotion(null)
                }, 5000)
              }
            }
          }
        } catch {}

        fpsRef.current.frames++
        const elapsed = Date.now() - fpsRef.current.lastTime
        if (elapsed >= 1000) {
          if (mountedRef.current) setDetectionStatus(prev => ({ ...prev, fps: Math.round(fpsRef.current.frames * 1000 / elapsed) }))
          fpsRef.current.frames = 0
          fpsRef.current.lastTime = Date.now()
        }
      }
      animationRef.current = requestAnimationFrame(detectLoop)
    }
    detectLoop()
    return () => { if (animationRef.current) cancelAnimationFrame(animationRef.current) }
  }, [stream, addCaption])

  // Keyboard shortcuts
  useEffect(() => {
    const handle = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
      switch (e.key.toLowerCase()) {
        case 'm': e.preventDefault(); toggleMute(); break
        case 'v': e.preventDefault(); toggleVideo(); break
        case 'r': e.preventDefault(); setHandRaised(v => !v); break
        case 'c': e.preventDefault(); setShowCaptions(v => !v); break
        case 'l': e.preventDefault(); setShowLeaveConfirm(true); break
        case 'escape': setShowMoreMenu(false); setShowMeetingDetails(false); setShowLeaveConfirm(false); break
      }
    }
    window.addEventListener('keydown', handle)
    return () => window.removeEventListener('keydown', handle)
  }, [])

  // Close more menu on outside click
  useEffect(() => {
    if (!showMoreMenu) return
    const h = (e: MouseEvent) => { if (!(e.target as HTMLElement).closest('.more-menu-container')) setShowMoreMenu(false) }
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, [showMoreMenu])

  const toggleMute = () => { stream?.getAudioTracks().forEach(t => { t.enabled = isMuted }); setIsMuted(v => !v) }
  const toggleVideo = () => { stream?.getVideoTracks().forEach(t => { t.enabled = isVideoOff }); setIsVideoOff(v => !v) }

  const toggleScreenShare = async () => {
    if (!isScreenSharing) {
      try {
        const ss = await navigator.mediaDevices.getDisplayMedia({ video: true })
        setIsScreenSharing(true)
        ss.getVideoTracks()[0].onended = () => setIsScreenSharing(false)
      } catch {}
    } else { setIsScreenSharing(false) }
  }

  const clearCaptions = () => { setCaptions([]); setCurrentSign(null) }

  const downloadCaptions = () => {
    if (!captions.length) return
    const sign = captions.filter(c => c.source === 'sign')
    const voice = captions.filter(c => c.source === 'voice')
    const content = `SignSync Meet — Caption Export\nMeeting: ${meetingId}\nDate: ${new Date().toLocaleString()}\n\n=== SIGN CAPTIONS ===\n${sign.map((c,i) => `${i+1}. [${new Date(c.ts).toLocaleTimeString()}] ${c.text} (${Math.round(c.confidence*100)}%)`).join('\n')}\n\n=== VOICE CAPTIONS ===\n${voice.map((c,i) => `${i+1}. [${new Date(c.ts).toLocaleTimeString()}] ${c.text} (${Math.round(c.confidence*100)}%)`).join('\n')}`
    const blob = new Blob([content], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = `captions-${meetingId}.txt`; a.click()
    URL.revokeObjectURL(url)
  }

  const copyMeetingLink = () => {
    navigator.clipboard.writeText(`${window.location.origin}/meet/${meetingId}`)
    setCopiedLink(true); setTimeout(() => setCopiedLink(false), 2500)
  }

  // ── FIXED: endCall — proper cleanup + router navigation ──
  const endCall = useCallback(() => {
    if (isLeaving) return  // prevent double-fire
    setIsLeaving(true)
    setShowLeaveConfirm(false)

    // Stop AI detection
    if (animationRef.current) cancelAnimationFrame(animationRef.current)

    // Stop speech recognition
    try { recognitionRef.current?.stop() } catch {}
    recognitionRef.current = null

    // Stop all media tracks
    const currentStream = streamRef.current || stream
    if (currentStream) {
      currentStream.getTracks().forEach(t => { try { t.stop() } catch {} })
    }

    // Clear video element
    if (videoRef.current) {
      videoRef.current.srcObject = null
    }

    // Clear timers
    if (signBadgeTimerRef.current) clearTimeout(signBadgeTimerRef.current)
    if (emotionTimerRef.current) clearTimeout(emotionTimerRef.current)

    // Mark unmounted to stop state updates
    mountedRef.current = false

    // Navigate away using router (Next.js App Router)
    setTimeout(() => {
      router.push('/')
    }, 80)
  }, [isLeaving, stream, router])

  const latestSign = captions.filter(c => c.source === 'sign').at(-1)
  const latestVoice = captions.filter(c => c.source === 'voice').at(-1)
  const confidencePct = currentSign ? Math.round(currentSign.confidence * 100) : 0

  // Show leaving overlay
  if (isLeaving) {
    return (
      <div className="fixed inset-0 z-[9999] flex items-center justify-center"
        style={{ background: 'linear-gradient(135deg, #f0f4ff 0%, #e8eeff 50%, #f5f0ff 100%)' }}>
        <div className="text-center">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
            className="w-12 h-12 rounded-full border-4 border-violet-200 border-t-violet-600 mx-auto mb-4"
          />
          <p className="text-slate-600 font-medium">Leaving meeting...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="meet-page">
      <div className="meet-bg-grid" />

      {/* ── TOP BAR ── */}
      <header className="meet-topbar">
        <div className="meet-brand">
          <LogoMark size={36} variant="light" />
          <div className="meet-brand-text">
            <div className="meet-brand-eyebrow">SignSync Live</div>
            <div className="meet-brand-title">{meetingId || "Connecting..."}</div>
          </div>
        </div>

        <div className="meet-top-meta">
          <span className="meet-stat-pill live">
            <span className="meet-stat-dot" style={{ background: '#16a34a' }} />
            Live
          </span>
          <span className="meet-stat-pill">⏱ {formatTime(timer)}</span>
          <span className="meet-stat-pill">👥 {participants.length}</span>
          <span className="meet-stat-pill"
            style={detectionStatus.fps > 20 ? { color: '#2563eb', borderColor: 'rgba(37,99,235,0.3)', background: 'rgba(37,99,235,0.05)' } : {}}>
            ⚡ {detectionStatus.fps} fps
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button onClick={() => setShowMeetingDetails(true)} className="meet-top-action">
            <Info size={14} /> Details
          </button>
          <button onClick={copyMeetingLink} className="meet-top-action">
            {copiedLink ? <><Check size={14} /> Copied!</> : <><Copy size={14} /> Share</>}
          </button>
          {/* Quick leave from top bar */}
          <button
            onClick={() => setShowLeaveConfirm(true)}
            className="meet-top-action"
            style={{ color: '#dc2626', borderColor: 'rgba(220,38,38,0.3)', background: 'rgba(220,38,38,0.05)' }}
          >
            <PhoneOff size={14} /> Leave
          </button>
        </div>
      </header>

      {/* ── MAIN ── */}
      <main className="meet-main">
        <section className="meet-stage-wrap">
          <div className="meet-stage">
            <video ref={videoRef} autoPlay playsInline muted
              className="meet-video" style={{ transform: 'scaleX(-1)' }} />

            <div className="meet-stage-shine" />

            {videoLoading && !videoError && (
              <div className="meet-state-overlay" style={{ zIndex: 20 }}>
                <div className="meet-spinner" />
                <div className="meet-state-title">Loading camera...</div>
                <div className="meet-state-sub">Allow camera & microphone access</div>
              </div>
            )}
            {videoError && (
              <div className="meet-state-overlay" style={{ zIndex: 20 }}>
                <div className="meet-error-icon">⚠</div>
                <div className="meet-state-title">Camera Error</div>
                <div className="meet-state-sub">{videoError}</div>
                <button onClick={() => window.location.reload()} className="meet-top-action mt-2">Retry</button>
              </div>
            )}
            {isVideoOff && !videoLoading && !videoError && (
              <div className="meet-state-overlay" style={{ zIndex: 10, background: 'rgba(248,250,252,0.92)' }}>
                <div className="meet-avatar-large">You</div>
                <div className="meet-state-sub mt-2">Camera is off</div>
              </div>
            )}

            {/* Telemetry HUD */}
            <div className="meet-telemetry">
              <div className={`meet-hud-chip ${detectionStatus.hands > 0 ? 'sign-active' : ''}`}>
                <Hand size={11} /> {detectionStatus.hands} hand{detectionStatus.hands !== 1 ? 's' : ''}
              </div>
              <div className={`meet-hud-chip ${!isMuted ? 'voice-live' : 'voice-muted'}`}>
                <Radio size={11} /> {isMuted ? 'Muted' : 'Live'}
              </div>
              {currentEmotion && (
                <div className="meet-hud-chip" style={{ background: 'rgba(236,72,153,0.07)', borderColor: 'rgba(236,72,153,0.25)', color: '#be185d' }}>
                  <Smile size={11} /> {currentEmotion.emotion}
                </div>
              )}
            </div>

            {/* Emotion badge */}
            <AnimatePresence>
              {currentEmotion && (
                <motion.div
                  key={currentEmotion.emotion}
                  initial={{ opacity: 0, scale: 0.85, y: -10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.85, y: -6 }}
                  transition={{ duration: 0.35, ease: [0.34,1.56,0.64,1] }}
                  className="meet-emotion-badge"
                >
                  <span className="emotion-emoji">{currentEmotion.emoji}</span>
                  <div>
                    <div className="text-xs font-bold" style={{ color: '#0f172a' }}>{currentEmotion.emotion}</div>
                    <div className="text-[10px] font-mono" style={{ color: '#94a3b8' }}>{Math.round(currentEmotion.confidence * 100)}% confident</div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Sign Detection Badge */}
            <AnimatePresence>
              {currentSign && showCaptions && (
                <motion.div
                  key={currentSign.text}
                  initial={{ opacity: 0, y: 20, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10, scale: 0.9 }}
                  transition={{ duration: 0.35, ease: [0.34,1.56,0.64,1] }}
                  className="meet-sign-badge"
                >
                  <span style={{ fontSize: '1.6rem' }}>✋</span>
                  <div>
                    <div className="meet-sign-text">{currentSign.text}</div>
                    <div className="meet-sign-conf">{confidencePct}% confidence</div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Hand raised indicator */}
            <AnimatePresence>
              {handRaised && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  className="absolute top-4 left-4 flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-semibold"
                  style={{ background: 'rgba(236,72,153,0.1)', border: '1px solid rgba(236,72,153,0.3)', color: '#be185d' }}
                >
                  ✋ Hand Raised
                </motion.div>
              )}
            </AnimatePresence>

            {/* Captions bar */}
            {showCaptions && (
              <div className="meet-captions-bar">
                <AnimatePresence mode="popLayout">
                  {latestSign && (
                    <motion.div key={latestSign.ts}
                      initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                      className="meet-caption-pill sign">
                      <Hand size={15} style={{ color: '#2563eb' }} className="meet-caption-icon" />
                      <div>
                        <div className="meet-caption-source" style={{ color: '#2563eb' }}>Sign</div>
                        <div className="meet-caption-text">{latestSign.text}</div>
                      </div>
                      <span className="meet-caption-conf">{Math.round(latestSign.confidence * 100)}%</span>
                    </motion.div>
                  )}
                  {latestVoice && (
                    <motion.div key={latestVoice.ts + 'v'}
                      initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                      className="meet-caption-pill voice">
                      <Mic size={15} style={{ color: '#7c3aed' }} className="meet-caption-icon" />
                      <div>
                        <div className="meet-caption-source" style={{ color: '#7c3aed' }}>Voice</div>
                        <div className="meet-caption-text">{latestVoice.text}</div>
                      </div>
                      <span className="meet-caption-conf">{Math.round(latestVoice.confidence * 100)}%</span>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}
          </div>
        </section>

        {/* Sidebar */}
        <AnimatePresence>
          {showSidebar && (
            <motion.aside
              initial={{ opacity: 0, x: 40, width: 0 }}
              animate={{ opacity: 1, x: 0, width: 'clamp(260px, 26vw, 340px)' }}
              exit={{ opacity: 0, x: 40, width: 0 }}
              transition={{ duration: 0.3, ease: [0.34,1.56,0.64,1] }}
              className="meet-sidebar" style={{ overflow: 'hidden', flexShrink: 0 }}
            >
              <div className="meet-sidebar-header">
                <div className="meet-tab-row">
                  <button className={`meet-tab-btn ${sidebarTab === 'people' ? 'active' : ''}`}
                    onClick={() => setSidebarTab('people')}>👥 People ({participants.length})</button>
                  <button className={`meet-tab-btn ${sidebarTab === 'captions' ? 'active' : ''}`}
                    onClick={() => setSidebarTab('captions')}>💬 Captions ({captions.length})</button>
                </div>
              </div>
              <div className="meet-sidebar-body">
                {sidebarTab === 'people' ? (
                  <div>
                    {participants.map(p => (
                      <div key={p.id} className="meet-person-row">
                        <div className="meet-avatar">{p.name[0]}</div>
                        <div className="flex-1 min-w-0">
                          <div className="meet-person-name">{p.name}</div>
                          <div className="meet-person-role">{p.isHost ? '👑 Host' : 'Guest'}</div>
                        </div>
                        {isMuted && <MicOff size={13} style={{ color: '#dc2626' }} />}
                      </div>
                    ))}
                    <div className="meet-empty-state">Invite others by sharing your meeting link</div>
                  </div>
                ) : (
                  <div className="meet-caption-log">
                    {captions.length > 0 ? (
                      <>
                        <div className="flex items-center justify-between mb-2 px-1">
                          <span className="text-xs font-mono" style={{ color: '#94a3b8' }}>{captions.length} entries</span>
                          <button onClick={clearCaptions} className="text-xs font-mono transition-colors" style={{ color: '#94a3b8' }}>Clear</button>
                        </div>
                        {captions.slice(-20).reverse().map(cap => (
                          <div key={cap.ts} className={`meet-log-item ${cap.source}`}>
                            <div className="meet-log-source">{cap.source === 'sign' ? '✋ Sign' : '🎤 Voice'}</div>
                            <div className="meet-log-text">{cap.text}</div>
                            <div className="meet-log-meta">{Math.round(cap.confidence * 100)}% · {new Date(cap.ts).toLocaleTimeString()}</div>
                          </div>
                        ))}
                      </>
                    ) : <div className="meet-empty-state">No captions yet. Make a sign or speak to begin.</div>}
                  </div>
                )}
              </div>
            </motion.aside>
          )}
        </AnimatePresence>
      </main>

      {/* ── CONTROL BAR ── */}
      <footer className="meet-controlbar">
        <div className="meet-footer-left">
          <span className="meet-timer">{formatTime(timer)}</span>
        </div>

        <div className="meet-controls">
          <div className="relative">
            <CtrlBtn icon={isMuted ? MicOff : Mic} label={isMuted ? 'Unmute' : 'Mute'}
              onClick={toggleMute} active={!isMuted} activeColor="#7c3aed" shortcut="M" />
            {!isMuted && <div className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 pointer-events-none"><VUMeter active={!isMuted} /></div>}
          </div>

          <CtrlBtn icon={isVideoOff ? VideoOff : Video} label={isVideoOff ? 'Camera' : 'Camera'}
            onClick={toggleVideo} active={!isVideoOff} activeColor="#2563eb" shortcut="V" />

          <CtrlBtn icon={Subtitles} label="Captions" onClick={() => setShowCaptions(v => !v)}
            active={showCaptions} activeColor="#059669" shortcut="C" />

          <div className="meet-ctrl-divider" />

          <CtrlBtn icon={Monitor} label="Present" onClick={toggleScreenShare}
            active={isScreenSharing} activeColor="#d97706" />

          <CtrlBtn icon={Hand} label={handRaised ? 'Lower' : 'Raise'} onClick={() => setHandRaised(v => !v)}
            active={handRaised} activeColor="#ec4899" shortcut="R" />

          <CtrlBtn icon={Users} label="People"
            onClick={() => { setShowSidebar(v => !v); setSidebarTab('people') }}
            active={showSidebar && sidebarTab === 'people'} activeColor="#6366f1" />

          <CtrlBtn icon={MessageSquare} label="Captions"
            onClick={() => { setShowSidebar(v => !v); setSidebarTab('captions') }}
            active={showSidebar && sidebarTab === 'captions'}
            badge={captions.length > 0 && !showSidebar ? Math.min(captions.length, 9) : 0} />

          {/* More menu */}
          <div className="relative more-menu-container">
            <CtrlBtn icon={MoreVertical} label="More" onClick={() => setShowMoreMenu(v => !v)} active={showMoreMenu} />
            <AnimatePresence>
              {showMoreMenu && (
                <motion.div initial={{ opacity: 0, y: 10, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }} transition={{ duration: 0.18 }}
                  className="meet-more-menu">
                  <button className="meet-menu-item" onClick={() => { clearCaptions(); setShowMoreMenu(false) }}>
                    <Trash2 size={14} /> Clear captions</button>
                  <button className="meet-menu-item" onClick={() => { downloadCaptions(); setShowMoreMenu(false) }} disabled={captions.length === 0}>
                    <Download size={14} /> Download captions</button>
                  <button className="meet-menu-item" onClick={() => { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); setIsFullscreen(v => !v); setShowMoreMenu(false) }}>
                    {isFullscreen ? <Minimize size={14} /> : <Maximize size={14} />} {isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}</button>
                  <button className="meet-menu-item" onClick={() => { setShowMeetingDetails(true); setShowMoreMenu(false) }}>
                    <Info size={14} /> Meeting info</button>
                  <button className="meet-menu-item" onClick={() => { window.open(`mailto:?subject=Join my SignSync Meet&body=${window.location.href}`); setShowMoreMenu(false) }}>
                    <Mail size={14} /> Invite via email</button>
                  <button className="meet-menu-item danger" onClick={() => { setShowLeaveConfirm(true); setShowMoreMenu(false) }}>
                    <PhoneOff size={14} /> Leave meeting</button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="meet-ctrl-divider" />

          {/* Leave button */}
          <motion.button
            whileHover={{ scale: 1.08, y: -2 }}
            whileTap={{ scale: 0.93 }}
            onClick={() => setShowLeaveConfirm(true)}
            className="meet-ctrl-end"
          >
            <div className="meet-ctrl-icon"><PhoneOff size={18} style={{ color: '#dc2626' }} /></div>
            <span className="meet-ctrl-label" style={{ color: '#dc2626' }}>Leave</span>
          </motion.button>
        </div>

        {/* Right — AI status */}
        <div className="hidden md:flex items-center gap-2">
          <div className="meet-stat-pill"
            style={detectionStatus.hands > 0 ? { color: '#2563eb', borderColor: 'rgba(37,99,235,0.35)', background: 'rgba(37,99,235,0.06)' } : {}}>
            <Hand size={10} /> AI {detectionStatus.hands > 0 ? 'Detecting' : 'Ready'}
          </div>
          {currentEmotion && (
            <div className="meet-stat-pill" style={{ color: '#be185d', borderColor: 'rgba(190,24,93,0.3)', background: 'rgba(236,72,153,0.05)' }}>
              {currentEmotion.emoji} {currentEmotion.emotion}
            </div>
          )}
        </div>
      </footer>

      {/* Meeting Details Modal */}
      <AnimatePresence>
        {showMeetingDetails && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="meet-modal-backdrop fixed inset-0 z-50" onClick={() => setShowMeetingDetails(false)} />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-full max-w-sm p-6 meet-modal"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-base" style={{ color: '#0f172a' }}>Meeting Details</h3>
                <button onClick={() => setShowMeetingDetails(false)} className="p-1 rounded-lg hover:bg-slate-100">
                  <X size={16} style={{ color: '#64748b' }} />
                </button>
              </div>
              <div className="space-y-3">
                <div className="p-3 rounded-xl" style={{ background: 'rgba(241,245,249,0.8)' }}>
                  <div className="text-xs font-mono mb-1" style={{ color: '#94a3b8' }}>MEETING ID</div>
                  <div className="font-mono font-semibold text-sm" style={{ color: '#0f172a' }}>{meetingId}</div>
                </div>
                <button onClick={copyMeetingLink}
                  className="w-full py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-all"
                  style={{ background: 'linear-gradient(135deg, #2563eb, #7c3aed)', color: 'white' }}>
                  <Copy size={14} /> {copiedLink ? 'Copied!' : 'Copy Meeting Link'}
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Leave Confirm Dialog */}
      <ConfirmDialog
        open={showLeaveConfirm}
        onClose={() => setShowLeaveConfirm(false)}
        onConfirm={endCall}
        title="Leave meeting?"
        description="Your AI sign detection and voice transcription will stop. You can always rejoin with the same meeting ID."
        confirmLabel="Leave Meeting"
        danger
      />
    </div>
  )
}
