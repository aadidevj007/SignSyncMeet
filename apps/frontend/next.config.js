/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  compress: true,


  // Security headers
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-DNS-Prefetch-Control', value: 'on' },
          { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-XSS-Protection', value: '1; mode=block' },
          { key: 'Referrer-Policy', value: 'origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'microphone=(self), camera=(self), geolocation=()' },
        ],
      },
    ]
  },

  webpack: (config, { isServer, dev }) => {
    // Fix native bindings
    config.externals = config.externals || []
    config.externals.push({
      'utf-8-validate': 'commonjs utf-8-validate',
      'bufferutil': 'commonjs bufferutil',
    })

    // Client-side polyfill exclusions
    if (!isServer) {
      config.resolve = config.resolve || {}
      config.resolve.fallback = {
        ...config.resolve.fallback,
        undici: false,
        stream: false,
        util: false,
      }
      config.externals.push('undici')
    }

    return config
  },

  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'firebasestorage.googleapis.com' },
      { protocol: 'https', hostname: 'lh3.googleusercontent.com' },
    ],
    formats: ['image/avif', 'image/webp'],
  },

  // Removed deprecated esmExternals
  transpilePackages: ['firebase'],

  env: {
    NEXT_PUBLIC_ASR_ENGINE: process.env.NEXT_PUBLIC_ASR_ENGINE || 'openai',
    NEXT_PUBLIC_ASR_HOST: process.env.NEXT_PUBLIC_ASR_HOST || '127.0.0.1',
    NEXT_PUBLIC_ASR_PORT: process.env.NEXT_PUBLIC_ASR_PORT || '8089',
  },
}

module.exports = nextConfig
