'use client'

import { useState, useCallback } from 'react'
import { useAuth } from '@/lib/auth-context'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { Menu, X, User, LogOut, Video, Users, Hand, ChevronDown } from 'lucide-react'
import { LogoFull, LogoMark } from '@/components/Logo'

export default function Header() {
  const { user, signOut } = useAuth()
  const router = useRouter()
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false)

  const handleSignOut = useCallback(async () => {
    try { await signOut() } catch {}
    setIsUserMenuOpen(false)
  }, [signOut])

  const navigate = (path: string) => {
    router.push(path)
    setIsMenuOpen(false)
    setIsUserMenuOpen(false)
  }

  return (
    <header className="fixed top-0 left-0 right-0 z-50">
      <div
        className="mx-4 mt-3 rounded-2xl px-5 py-3 flex items-center justify-between"
        style={{
          background: 'rgba(255,255,255,0.88)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          border: '1px solid rgba(0,0,0,0.08)',
          boxShadow: '0 2px 16px rgba(0,0,0,0.07)',
        }}
      >
        {/* Logo */}
        <LogoFull size="sm" theme="light" onClick={() => navigate('/')} />

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1">
          {[['/', 'Home'], ['/about', 'About'], ['/contact', 'Contact']].map(([path, label]) => (
            <motion.button
              key={path}
              onClick={() => navigate(path)}
              className="relative px-4 py-2 text-sm font-medium transition-colors group"
              style={{ color: '#64748b' }}
              whileHover={{ y: -1, color: '#0f172a' }}
            >
              {label}
              <span className="absolute bottom-0 left-2 right-2 h-px bg-gradient-to-r from-[#2563eb] to-[#7c3aed] scale-x-0 group-hover:scale-x-100 transition-transform origin-left duration-300" />
            </motion.button>
          ))}
        </nav>

        {/* Desktop Actions */}
        <div className="hidden md:flex items-center gap-2">
          {user ? (
            <>
              <motion.button
                whileHover={{ scale: 1.04, y: -1 }} whileTap={{ scale: 0.96 }}
                onClick={() => navigate('/create')}
                className="btn btn-primary py-2 px-4 text-sm"
              >
                <Video className="w-4 h-4" /> New Meeting
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.04, y: -1 }} whileTap={{ scale: 0.96 }}
                onClick={() => navigate('/join')}
                className="btn btn-outline py-2 px-4 text-sm"
              >
                <Users className="w-4 h-4" /> Join
              </motion.button>
              {/* User menu */}
              <div className="relative">
                <motion.button
                  onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                  className="flex items-center gap-2 px-3 py-2 rounded-xl transition-all"
                  style={{ color: '#334155' }}
                  whileHover={{ scale: 1.02, background: 'rgba(0,0,0,0.04)' }}
                >
                  <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#2563eb] to-[#7c3aed] flex items-center justify-center text-white font-bold text-xs overflow-hidden">
                    {user?.photoURL
                      ? <img src={user.photoURL} alt="" className="w-7 h-7 rounded-full object-cover" />
                      : (user?.displayName?.[0] || user?.email?.[0] || 'U').toUpperCase()
                    }
                  </div>
                  <span className="text-sm font-medium max-w-[90px] truncate">{user?.displayName || user?.email?.split('@')[0] || 'User'}</span>
                  <ChevronDown className={`w-4 h-4 transition-transform ${isUserMenuOpen ? 'rotate-180' : ''}`} />
                </motion.button>

                <AnimatePresence>
                  {isUserMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.95 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 mt-2 w-48 rounded-xl overflow-hidden z-50"
                      style={{
                        background: 'rgba(255,255,255,0.97)',
                        border: '1px solid rgba(0,0,0,0.09)',
                        backdropFilter: 'blur(20px)',
                        boxShadow: '0 8px 30px rgba(0,0,0,0.12)',
                      }}
                    >
                      {[
                        { icon: User, label: 'Profile', action: () => navigate('/profile') },
                        { icon: LogOut, label: 'Sign Out', action: handleSignOut, danger: true },
                      ].map(item => (
                        <button
                          key={item.label}
                          onClick={item.action}
                          className={`flex items-center gap-3 w-full px-4 py-3 text-sm transition-colors ${item.danger ? 'text-red-500 hover:bg-red-50' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'}`}
                        >
                          <item.icon className="w-4 h-4" />
                          {item.label}
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </>
          ) : (
            <>
              <motion.button whileHover={{ scale: 1.04 }}
                onClick={() => navigate('/login')}
                className="px-4 py-2 text-sm font-medium transition-colors"
                style={{ color: '#64748b' }}>
                Sign In
              </motion.button>
              <motion.button whileHover={{ scale: 1.04, y: -1 }} whileTap={{ scale: 0.96 }}
                onClick={() => navigate('/signup')}
                className="btn btn-primary py-2 px-5 text-sm">
                Get Started
              </motion.button>
            </>
          )}
        </div>

        {/* Mobile toggle */}
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          className="md:hidden w-9 h-9 rounded-xl flex items-center justify-center transition-all"
          style={{ color: '#64748b' }}
        >
          {isMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </motion.button>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2 }}
            className="md:hidden mx-4 mt-2 rounded-2xl overflow-hidden"
            style={{
              background: 'rgba(255,255,255,0.97)',
              border: '1px solid rgba(0,0,0,0.08)',
              backdropFilter: 'blur(20px)',
              boxShadow: '0 8px 24px rgba(0,0,0,0.1)',
            }}
          >
            {[['/', 'Home'], ['/about', 'About'], ['/contact', 'Contact']].map(([path, label], i) => (
              <motion.button
                key={path}
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                onClick={() => navigate(path)}
                className="flex w-full px-6 py-4 text-sm font-medium text-left transition-colors"
                style={{ color: '#64748b', borderBottom: '1px solid rgba(0,0,0,0.06)' }}
              >
                {label}
              </motion.button>
            ))}
            {user ? (
              <>
                <button onClick={() => navigate('/create')} className="flex w-full px-6 py-4 text-sm font-semibold transition-colors" style={{ color: '#2563eb', borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
                  <Video className="w-4 h-4 mr-3" /> New Meeting
                </button>
                <button onClick={() => navigate('/join')} className="flex w-full px-6 py-4 text-sm transition-colors" style={{ color: '#64748b', borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
                  <Users className="w-4 h-4 mr-3" /> Join Meeting
                </button>
                <button onClick={() => navigate('/profile')} className="flex w-full px-6 py-4 text-sm transition-colors" style={{ color: '#64748b', borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
                  <User className="w-4 h-4 mr-3" /> Profile
                </button>
                <button onClick={handleSignOut} className="flex w-full px-6 py-4 text-sm transition-colors" style={{ color: '#dc2626' }}>
                  <LogOut className="w-4 h-4 mr-3" /> Sign Out
                </button>
              </>
            ) : (
              <>
                <button onClick={() => navigate('/login')} className="flex w-full px-6 py-4 text-sm transition-colors" style={{ color: '#64748b', borderBottom: '1px solid rgba(0,0,0,0.06)' }}>Sign In</button>
                <button onClick={() => navigate('/signup')} className="flex w-full px-6 py-4 text-sm font-semibold transition-colors" style={{ color: '#2563eb' }}>Create Account</button>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
