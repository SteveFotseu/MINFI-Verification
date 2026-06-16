// =============================================================
// app/layout.tsx
// Chemin : MINFI-VERIFICATION/frontend/src/app/layout.tsx
// Rôle   : Layout racine — définit le titre, favicon et langue
// Auteur : STEVE ULRICH FOTSEU — GI 2026
// =============================================================

import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'MINFI — Vérification Budgétaire',
  description: 'Système de vérification automatique de la conformité des imputations budgétaires — Direction Générale du Budget',
  icons: {
    icon: [
      { url: '/images/logo_minfi.jpg', type: 'image/jpeg' },
      { url: '/images/logo_minfi.png', type: 'image/png' },
    ],
    apple: '/images/logo_minfi.jpg',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="fr">
      <head>
        <link rel="icon" href="/images/logo_minfi.jpg" type="image/jpeg" />
        <link rel="shortcut icon" href="/images/logo_minfi.jpg" />
      </head>
      <body>{children}</body>
    </html>
  )
}