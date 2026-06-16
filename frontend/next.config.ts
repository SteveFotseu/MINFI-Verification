// =============================================================
// next.config.ts
// Chemin : MINFI-VERIFICATION/frontend/next.config.ts
// Rôle   : Configuration Next.js
// =============================================================
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // Permet les appels vers l'API FastAPI locale
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: 'http://localhost:8000/:path*',
      },
    ]
  },
}

export default nextConfig