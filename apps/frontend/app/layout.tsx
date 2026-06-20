import type { Metadata } from 'next'
import { Space_Grotesk, Inter, JetBrains_Mono } from 'next/font/google'
import './globals.css'
import { AuthProvider } from '@/lib/auth-context'
import { ThemeProvider } from '@/lib/theme-context'
import { Toaster } from 'react-hot-toast'

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-space-grotesk',
  weight: ['300', '400', '500', '600', '700'],
  display: 'swap',
})

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  weight: ['300', '400', '500', '600', '700', '800', '900'],
  display: 'swap',
})

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains-mono',
  weight: ['400', '500', '600', '700'],
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'SignSync Meet — AI-Powered Sign Language & Voice Video Conferencing',
  description: 'Next-generation inclusive video conferencing with real-time AI sign language recognition, voice-to-text transcription, and bidirectional translation for the deaf and hard-of-hearing community.',
  keywords: ['sign language', 'video conferencing', 'AI', 'accessibility', 'ASL translation', 'speech to text', 'deaf', 'inclusive communication', 'MediaPipe', 'real-time captioning'],
  authors: [{ name: 'SignSync Team' }],
  openGraph: {
    title: 'SignSync Meet — Break the Silence Barrier',
    description: 'AI-Powered Sign Language & Voice Video Conferencing for everyone',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'SignSync Meet',
    description: 'AI-Powered Sign Language Video Conferencing',
  },
}

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#00d4ff',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html
      lang="en"
      className={`h-full ${spaceGrotesk.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <body className="font-body h-full bg-[#030712] text-white antialiased">
        <ThemeProvider>
          <AuthProvider>
            {children}
            <Toaster
              position="top-right"
              toastOptions={{
                duration: 4000,
                style: {
                  background: 'rgba(8, 16, 40, 0.97)',
                  color: '#e2e8f0',
                  border: '1px solid rgba(0, 212, 255, 0.2)',
                  backdropFilter: 'blur(20px)',
                  borderRadius: '14px',
                  boxShadow: '0 0 25px rgba(0, 212, 255, 0.1), 0 8px 32px rgba(0,0,0,0.6)',
                  fontFamily: 'var(--font-inter)',
                  fontSize: '0.9rem',
                },
                success: {
                  iconTheme: {
                    primary: '#00d4ff',
                    secondary: '#030712',
                  },
                },
                error: {
                  iconTheme: {
                    primary: '#ec4899',
                    secondary: '#030712',
                  },
                },
              }}
            />
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
