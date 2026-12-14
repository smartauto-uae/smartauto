import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  skipTrailingSlashRedirect: true,

  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'smunvlziaxppavmrhtcl.supabase.co',
        pathname: '/storage/v1/object/public/**',
      },
      {
        protocol: 'https',
        hostname: 'smunvlziaxppavmrhtcl.supabase.co',
        pathname: '/storage/v1/render/image/public/**',
      },
    ],
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [375, 640, 750, 828, 1080, 1200, 1920],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
  },

  async headers() {
    const isDev = process.env.NODE_ENV === 'development'

    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Frame-Options',       value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy',        value: 'strict-origin-when-cross-origin' },
          { key: 'X-DNS-Prefetch-Control', value: 'on' },
          { key: 'Permissions-Policy',     value: 'camera=(), microphone=(), geolocation=()' },
          // Allow requests from local network IP in dev
          ...(isDev
            ? [
                {
                  key: 'Access-Control-Allow-Origin',
                  value: 'http://192.168.0.139:3000',
                },
                {
                  key: 'Access-Control-Allow-Methods',
                  value: 'GET, POST, PUT, DELETE, OPTIONS',
                },
                {
                  key: 'Access-Control-Allow-Headers',
                  value: 'Content-Type, Authorization',
                },
                {
                  key: 'Access-Control-Allow-Credentials',
                  value: 'true',
                },
              ]
            : []),
        ],
      },
      {
        source: '/(.*)\\.(ico|png|jpg|jpeg|webp|avif|svg|woff2)',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
        ],
      },
    ]
  },

  async redirects() {
    const AE = 'https://www.smartautouae.ae'

    // [source path on .com, destination path on .ae]
    const pageRedirects: [string, string][] = [
      ['/', '/'],
      ['/about', '/why-us'],
      ['/faq', '/'],
      ['/contact-us', '/contact'],
      ['/contact', '/contact'],
      ['/services', '/services'],
      ['/services/window-tinting', '/services/car-window-tinting-dubai-sharjah'],
      ['/services/paint-protection-films', '/services/paint-protection-film-dubai-sharjah'],
      ['/services/nano-ceramic-coating', '/services/nano-ceramic-coating-dubai-sharjah'],
      ['/services/car-detailing', '/services/car-detailing-polishing-dubai-sharjah'],
      ['/services/car-wrapping', '/services/car-wrapping-dubai-sharjah'],
      ['/services/residential-window-tinting', '/services/villa-window-tinting-dubai-sharjah'],
      ['/services/commercial-window-tinting', '/services/commercial-window-tinting-dubai-sharjah'],
      ['/services/marine-window-tinting', '/services'],
      ['/services/smart-film', '/services/switchable-smart-glass-film-dubai-sharjah'],
      ['/landing/ppf', '/landing/ppf'],
      ['/landing/doorstep-car-tinting', '/landing/window-tinting-home'],
      ['/blog', '/blog'],
      ['/ceramic-coating', '/services/nano-ceramic-coating-dubai-sharjah'],
      ['/ppf', '/services/paint-protection-film-dubai-sharjah'],
      ['/window-tinting', '/services/car-window-tinting-dubai-sharjah'],
      ['/car-wrap', '/services/car-wrapping-dubai-sharjah'],
      // Old WordPress URLs
      ['/about-us', '/why-us'],
      ['/window-tinting-solutions-in-dubai', '/services/car-window-tinting-dubai-sharjah'],
      ['/bookings', '/contact'],
      ['/feed', '/blog'],
      ['/comments/feed', '/blog'],
      ['/car-window-tinting-dubai', '/services/car-window-tinting-dubai-sharjah'],
      ['/3m-window-tint-dubai', '/services/car-window-tinting-dubai-sharjah'],
      ['/home', '/'],
      // .ae pages that may be linked on .com with a trailing slash
      ['/why-us', '/why-us'],
      ['/branches', '/branches'],
      ['/gallery', '/gallery'],
      ['/testimonials', '/testimonials'],
      // SEO files
      ['/sitemap.xml', '/sitemap.xml'],
      ['/robots.txt', '/robots.txt'],
    ]

    // Each source gets a plain rule plus a trailing-slash variant (skipTrailingSlashRedirect
    // means Next won't normalize trailing slashes for us before redirects run).
    const pageRules = pageRedirects.flatMap(([source, destPath]) => {
      const destination = `${AE}${destPath}`
      const rules = [{ source, destination, statusCode: 301 }]
      if (source !== '/') {
        rules.push({ source: `${source}/`, destination, statusCode: 301 })
      }
      return rules
    })

    return [
      // /admin and /admin/* now go to the matching .ae admin page (301)
      {
        source: '/admin',
        destination: `${AE}/admin`,
        statusCode: 301,
      },
      {
        source: '/admin/',
        destination: `${AE}/admin`,
        statusCode: 301,
      },
      {
        source: '/admin/:path*',
        destination: `${AE}/admin/:path*`,
        statusCode: 301,
      },
      {
        source: '/admin/:path*/',
        destination: `${AE}/admin/:path*`,
        statusCode: 301,
      },
      ...pageRules,
      {
        source: '/blog/:slug*',
        destination: `${AE}/blog`,
        statusCode: 301,
      },
      {
        source: '/blog/:slug*/',
        destination: `${AE}/blog`,
        statusCode: 301,
      },
      // Final catch-all, excluding /api, /_next and static asset files
      {
        source:
          '/:path((?!api$|api/|_next/|.*\\.(?:ico|png|jpg|jpeg|webp|avif|svg|gif|css|js|map|txt|xml|json|woff|woff2|ttf|otf|pdf|mp4|webm|webmanifest)$).*)',
        destination: `${AE}/`,
        statusCode: 301,
      },
    ]
  },

  compiler: {
    removeConsole: process.env.NODE_ENV === 'production'
      ? { exclude: ['error', 'warn'] }
      : false,
  },

  experimental: {
    optimizePackageImports: ['lucide-react', '@supabase/ssr'],
  },

  env: {
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL ?? 'https://smartautouae.com',
  },

  // ✅ Allow Next.js dev server to accept requests from local network IP
  allowedDevOrigins: ['http://192.168.0.139:3000'],

  poweredByHeader: false,
}

export default nextConfig