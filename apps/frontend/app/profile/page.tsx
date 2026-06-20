'use client'

import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { useAuth } from '@/lib/auth-context'
import { useRouter } from 'next/navigation'
import { ArrowLeft, User, Camera, Save, LogOut, Shield, Clock } from 'lucide-react'
import toast from 'react-hot-toast'

function PageBg() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none" style={{
      background: 'linear-gradient(135deg, #eef2ff 0%, #f5f0ff 40%, #fff0f8 70%, #f0f9ff 100%)'
    }}>
      <motion.div className="absolute rounded-full -top-40 -left-32 w-[600px] h-[600px]"
        style={{ background: 'radial-gradient(circle, rgba(37,99,235,0.1) 0%, transparent 70%)', filter: 'blur(60px)' }}
        animate={{ scale: [1, 1.1, 1], x: [0, 20, 0] }} transition={{ duration: 18, repeat: Infinity }} />
      <motion.div className="absolute rounded-full -bottom-32 -right-20 w-[500px] h-[500px]"
        style={{ background: 'radial-gradient(circle, rgba(124,58,237,0.1) 0%, transparent 70%)', filter: 'blur(60px)' }}
        animate={{ scale: [1, 1.15, 1] }} transition={{ duration: 22, repeat: Infinity, delay: 4 }} />
      <div className="absolute inset-0 grid-overlay" style={{ opacity: 0.4 }} />
    </div>
  )
}

function InputField({ id, label, value, onChange, disabled = false, type = 'text', note }: {
  id: string; label: string; value: string
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void
  disabled?: boolean; type?: string; note?: string
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-xs font-bold uppercase tracking-wider mb-2"
        style={{ color: '#2563eb', fontFamily: 'JetBrains Mono, monospace' }}>
        {label}
      </label>
      <input id={id} name={id} type={type} value={value} onChange={onChange} disabled={disabled}
        className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all"
        style={{
          background: disabled ? 'rgba(0,0,0,0.03)' : '#ffffff',
          border: '1.5px solid rgba(0,0,0,0.1)',
          color: disabled ? '#94a3b8' : '#0f172a',
          cursor: disabled ? 'not-allowed' : 'text',
        }}
        onFocus={e => { if (!disabled) { e.target.style.borderColor = '#2563eb'; e.target.style.boxShadow = '0 0 0 3px rgba(37,99,235,0.08)' } }}
        onBlur={e => { e.target.style.borderColor = 'rgba(0,0,0,0.1)'; e.target.style.boxShadow = 'none' }}
      />
      {note && <p className="text-xs mt-1" style={{ color: '#94a3b8' }}>{note}</p>}
    </div>
  )
}

export default function ProfilePage() {
  const { user, signOut, loading } = useAuth()
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [profileData, setProfileData] = useState({ name: '', email: '', avatar: '', allowLowConfidenceSaves: false })
  const [isEditing, setIsEditing] = useState(false)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!loading && !user) { router.push('/login'); return }
    if (user) {
      setProfileData({
        name: user.displayName || '',
        email: user.email || '',
        avatar: user.photoURL || '',
        allowLowConfidenceSaves: (typeof window !== 'undefined' && localStorage.getItem('allowLowConfidenceSaves') === 'true') || false
      })
    }
  }, [user, loading, router])

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 5 * 1024 * 1024) { toast.error('File size must be less than 5MB'); return }
    if (!file.type.startsWith('image/')) { toast.error('Please select an image file'); return }
    const reader = new FileReader()
    reader.onload = ev => setProfileData(prev => ({ ...prev, avatar: ev.target?.result as string }))
    reader.readAsDataURL(file)
  }

  const handleSave = async () => {
    if (!user) return
    setSaving(true)
    try {
      const { updateProfile } = await import('firebase/auth')
      if (profileData.name && profileData.name !== user.displayName) {
        await updateProfile(user, { displayName: profileData.name })
      }
      if (typeof window !== 'undefined') {
        localStorage.setItem('allowLowConfidenceSaves', String(profileData.allowLowConfidenceSaves))
      }
      toast.success('Profile updated!')
      setIsEditing(false)
    } catch (error: any) {
      toast.error(error.message || 'Failed to update profile')
    } finally { setSaving(false) }
  }

  const handleSignOut = async () => {
    try { await signOut(); toast.success('Signed out'); router.push('/') }
    catch { toast.error('Failed to sign out') }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: '#eef2ff' }}>
        <div className="meet-spinner" style={{ borderTopColor: '#2563eb' }} />
      </div>
    )
  }

  return (
    <div className="min-h-screen relative" style={{ color: '#0f172a' }}>
      <PageBg />

      {/* Simple Light Nav */}
      <div className="relative z-10 px-6 py-4 flex items-center"
        style={{ background: 'rgba(255,255,255,0.88)', backdropFilter: 'blur(16px)', borderBottom: '1px solid rgba(0,0,0,0.07)' }}>
        <motion.button whileHover={{ x: -3 }} onClick={() => router.push('/')}
          className="flex items-center gap-2 text-sm font-medium transition-colors"
          style={{ color: '#64748b' }}>
          <ArrowLeft className="w-4 h-4" /> Back to Home
        </motion.button>
      </div>

      <div className="relative z-10 max-w-2xl mx-auto px-6 py-12">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <h1 className="text-3xl font-display font-extrabold mb-1" style={{ color: '#0f172a' }}>Profile Settings</h1>
          <p className="text-sm mb-8" style={{ color: '#94a3b8' }}>Manage your SignSync account</p>

          {/* Avatar + Name Card */}
          <div className="rounded-2xl p-8 mb-5 aurora-border"
            style={{ background: 'rgba(255,255,255,0.95)', boxShadow: '0 4px 20px rgba(0,0,0,0.06)' }}>
            {/* Avatar */}
            <div className="flex items-center gap-6 mb-8">
              <div className="relative flex-shrink-0">
                <div className="w-20 h-20 rounded-2xl overflow-hidden flex items-center justify-center"
                  style={{ background: 'linear-gradient(135deg, #2563eb, #7c3aed)' }}>
                  {profileData.avatar
                    ? <img src={profileData.avatar} alt="Avatar" className="w-full h-full object-cover" />
                    : <span className="text-white font-bold text-2xl">{profileData.name?.[0] || profileData.email?.[0] || 'U'}</span>}
                </div>
                <button onClick={() => fileInputRef.current?.click()}
                  className="absolute -bottom-2 -right-2 w-8 h-8 rounded-xl flex items-center justify-center text-white transition-all"
                  style={{ background: '#2563eb', boxShadow: '0 2px 8px rgba(37,99,235,0.4)' }}>
                  <Camera className="w-3.5 h-3.5" />
                </button>
                <input ref={fileInputRef} type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
              </div>
              <div>
                <div className="font-display font-bold text-xl" style={{ color: '#0f172a' }}>{profileData.name || 'Your Name'}</div>
                <div className="text-sm mt-0.5" style={{ color: '#94a3b8' }}>{profileData.email}</div>
                <div className="text-xs mt-1 flex items-center gap-1.5" style={{ color: '#2563eb' }}>
                  <Shield className="w-3 h-3" />
                  {user?.emailVerified ? 'Verified account' : 'Unverified account'}
                </div>
              </div>
            </div>

            {/* Fields */}
            <div className="space-y-5">
              <InputField id="name" label="Full Name" value={profileData.name}
                onChange={e => setProfileData(prev => ({ ...prev, name: e.target.value }))}
                disabled={!isEditing} />
              <InputField id="email" label="Email Address" value={profileData.email}
                disabled type="email" note="Email cannot be changed" />

              <div className="flex items-center gap-3 p-4 rounded-xl"
                style={{ background: isEditing ? 'rgba(37,99,235,0.04)' : 'rgba(0,0,0,0.02)', border: '1px solid rgba(0,0,0,0.07)' }}>
                <input id="allowLowConfidenceSaves" type="checkbox"
                  checked={profileData.allowLowConfidenceSaves}
                  onChange={e => setProfileData(prev => ({ ...prev, allowLowConfidenceSaves: e.target.checked }))}
                  disabled={!isEditing}
                  className="h-4 w-4 accent-blue-600"
                  style={{ cursor: isEditing ? 'pointer' : 'not-allowed' }} />
                <label htmlFor="allowLowConfidenceSaves" className="text-sm" style={{ color: '#334155' }}>
                  Allow saving low-confidence clips for model improvement
                </label>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap gap-3 mt-8">
              {!isEditing ? (
                <motion.button whileHover={{ scale: 1.02, y: -1 }} whileTap={{ scale: 0.98 }}
                  onClick={() => setIsEditing(true)}
                  className="btn btn-primary flex-1 py-3 text-sm">
                  <User className="w-4 h-4" /> Edit Profile
                </motion.button>
              ) : (
                <>
                  <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                    onClick={handleSave} disabled={saving}
                    className="flex-1 py-3 rounded-xl text-sm font-semibold text-white transition-all disabled:opacity-50"
                    style={{ background: 'linear-gradient(135deg, #059669, #0d9488)', boxShadow: '0 4px 14px rgba(5,150,105,0.3)' }}>
                    <Save className="w-4 h-4 inline mr-2" />
                    {saving ? 'Saving...' : 'Save Changes'}
                  </motion.button>
                  <button onClick={() => {
                    setIsEditing(false)
                    setProfileData({ name: user?.displayName || '', email: user?.email || '', avatar: user?.photoURL || '', allowLowConfidenceSaves: (typeof window !== 'undefined' && localStorage.getItem('allowLowConfidenceSaves') === 'true') || false })
                  }} className="btn btn-outline flex-1 py-3 text-sm">Cancel</button>
                </>
              )}
              <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                onClick={handleSignOut}
                className="py-3 px-5 rounded-xl text-sm font-semibold transition-all"
                style={{ background: 'rgba(220,38,38,0.07)', border: '1.5px solid rgba(220,38,38,0.2)', color: '#dc2626' }}>
                <LogOut className="w-4 h-4 inline mr-2" /> Sign Out
              </motion.button>
            </div>
          </div>

          {/* Account Info Card */}
          <div className="rounded-2xl p-6"
            style={{ background: 'rgba(255,255,255,0.9)', border: '1px solid rgba(0,0,0,0.07)', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
            <h3 className="font-display font-bold text-base mb-5 flex items-center gap-2" style={{ color: '#0f172a' }}>
              <Shield className="w-4 h-4" style={{ color: '#2563eb' }} /> Account Information
            </h3>
            <div className="grid md:grid-cols-2 gap-4">
              {[
                { label: 'User ID', value: user?.uid?.substring(0, 20) + '...', mono: true },
                { label: 'Sign-in Provider', value: user?.providerData[0]?.providerId || 'Email/Password', mono: false },
                { label: 'Email Verified', value: user?.emailVerified ? '✅ Verified' : '❌ Not verified', mono: false },
                { label: 'Account Created', value: user?.metadata?.creationTime ? new Date(user.metadata.creationTime).toLocaleDateString() : 'Unknown', mono: false },
              ].map(({ label, value, mono }) => (
                <div key={label} className="p-4 rounded-xl" style={{ background: 'rgba(0,0,0,0.025)', border: '1px solid rgba(0,0,0,0.05)' }}>
                  <div className="text-xs font-bold uppercase tracking-wider mb-1" style={{ color: '#94a3b8', fontFamily: 'JetBrains Mono, monospace' }}>{label}</div>
                  <div className={`text-sm font-medium break-all ${mono ? 'font-mono' : ''}`} style={{ color: '#334155' }}>{value}</div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}