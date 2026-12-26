import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

/** @type {import('next').NextConfig} */
export default {
  reactStrictMode: true,
  poweredByHeader: false,
  // 言語ごとに外枠（html lang）を分けているため、404ページは global-not-found.tsx で出す
  experimental: { globalNotFound: true },
  // 親フォルダに別プロジェクトのlockfileがあるため、ルートを明示する
  turbopack: { root: dirname(fileURLToPath(import.meta.url)) },
  images: { formats: ['image/avif', 'image/webp'], qualities: [75, 82] },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
      {
        source: '/video/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=604800' }],
      },
    ]
  },
}
