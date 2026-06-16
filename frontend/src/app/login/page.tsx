// =============================================================
// app/login/page.tsx
// Chemin : MINFI-VERIFICATION/frontend/src/app/login/page.tsx
// Rôle   : Page de connexion — première page vue par l'agent
// Auteur : STEVE ULRICH FOTSEU — GI 2026
// =============================================================

'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Eye, EyeOff, LogIn } from 'lucide-react'
import { login } from '@/lib/api'
import { saveSession } from '@/lib/auth'
import toast, { Toaster } from 'react-hot-toast'
import Image from 'next/image'

export default function LoginPage() {
  const router = useRouter()
  const [loginStr, setLoginStr] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!loginStr.trim() || !password.trim()) {
      toast.error('Veuillez remplir tous les champs.')
      return
    }
    setLoading(true)
    try {
      const data = await login(loginStr, password)
      saveSession(data.access_token, data.nom, data.role)
      toast.success(`Bienvenue, ${data.nom} !`)
      setTimeout(() => {
        router.push(data.role === 'admin' ? '/admin' : '/dashboard')
      }, 800)
    } catch {
      toast.error('Login ou mot de passe incorrect.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #003F7D 0%, #0056A8 50%, #1E40AF 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '1rem',
      position: 'relative',
      overflow: 'hidden',
    }}>
      <Toaster position="top-center" />

      {/* Cercles décoratifs */}
      <div style={{
        position: 'absolute', top: '-100px', right: '-100px',
        width: '400px', height: '400px', borderRadius: '50%',
        background: 'rgba(255,255,255,0.05)',
      }} />
      <div style={{
        position: 'absolute', bottom: '-150px', left: '-100px',
        width: '500px', height: '500px', borderRadius: '50%',
        background: 'rgba(255,255,255,0.04)',
      }} />

      {/* Carte de connexion */}
      <div style={{
        background: '#fff',
        borderRadius: '20px',
        padding: '2.5rem',
        width: '100%',
        maxWidth: '420px',
        boxShadow: '0 24px 64px rgba(0,0,0,0.20)',
        position: 'relative',
        animation: 'fadeIn 0.4s ease forwards',
      }}>

        {/* En-tête */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>

          {/* Armoirie du Cameroun */}
          <div style={{
            width: '90px', height: '90px',
            margin: '0 auto 1.25rem',
            borderRadius: '50%',
            overflow: 'hidden',
            boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
            background: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: '3px solid #E2E8F0',
          }}>
            <Image
              src="/images/armoirie.png"
              alt="Armoirie du Cameroun"
              width={84}
              height={84}
              style={{ objectFit: 'contain' }}
            />
          </div>

          {/* 1. Texte institutionnel EN PREMIER */}
          <div style={{ lineHeight: '1.8', marginBottom: '0.875rem' }}>
            <p style={{
              fontWeight: '700',
              color: '#1E293B',
              fontSize: '0.9rem',
              margin: 0,
            }}>
              République du Cameroun
            </p>
            <p style={{ color: '#475569', fontSize: '0.82rem', margin: 0 }}>
              Ministère des Finances
            </p>
            <p style={{ color: '#475569', fontSize: '0.82rem', margin: 0 }}>
              Direction Générale du Budget
            </p>
          </div>

          {/* Barre de séparation horizontale */}
          <div style={{
            width: '60px',
            height: '3px',
            background: 'linear-gradient(90deg, #003F7D, #0056A8)',
            borderRadius: '99px',
            margin: '0 auto 0.875rem',
          }} />

          {/* 2. Titre APRÈS la barre */}
          <h1 style={{
            fontSize: '1.375rem',
            fontWeight: '700',
            color: '#1E293B',
            margin: 0,
          }}>
            Système de Vérification
          </h1>

        </div>

        {/* Formulaire */}
        <form onSubmit={handleSubmit}>

          {/* Champ Login */}
          <div style={{ marginBottom: '1.25rem' }}>
            <label style={{
              display: 'block', fontSize: '0.875rem',
              fontWeight: '500', color: '#374151', marginBottom: '0.5rem',
            }}>
              Identifiant
            </label>
            <input
              type="text"
              value={loginStr}
              onChange={(e) => setLoginStr(e.target.value)}
              placeholder="Votre identifiant de connexion"
              disabled={loading}
              autoComplete="username"
              style={{
                width: '100%', padding: '0.75rem 1rem',
                border: '1.5px solid #E2E8F0', borderRadius: '10px',
                fontSize: '0.95rem', color: '#1E293B', background: '#F8FAFC',
                outline: 'none', transition: 'all 0.2s ease', boxSizing: 'border-box',
              }}
              onFocus={(e) => {
                e.target.style.borderColor = '#0056A8'
                e.target.style.background = '#fff'
                e.target.style.boxShadow = '0 0 0 3px rgba(0,86,168,0.12)'
              }}
              onBlur={(e) => {
                e.target.style.borderColor = '#E2E8F0'
                e.target.style.background = '#F8FAFC'
                e.target.style.boxShadow = 'none'
              }}
            />
          </div>

          {/* Champ Mot de passe */}
          <div style={{ marginBottom: '1.75rem' }}>
            <label style={{
              display: 'block', fontSize: '0.875rem',
              fontWeight: '500', color: '#374151', marginBottom: '0.5rem',
            }}>
              Mot de passe
            </label>
            <div style={{ position: 'relative' }}>
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Votre mot de passe"
                disabled={loading}
                autoComplete="current-password"
                style={{
                  width: '100%', padding: '0.75rem 3rem 0.75rem 1rem',
                  border: '1.5px solid #E2E8F0', borderRadius: '10px',
                  fontSize: '0.95rem', color: '#1E293B', background: '#F8FAFC',
                  outline: 'none', transition: 'all 0.2s ease', boxSizing: 'border-box',
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = '#0056A8'
                  e.target.style.background = '#fff'
                  e.target.style.boxShadow = '0 0 0 3px rgba(0,86,168,0.12)'
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = '#E2E8F0'
                  e.target.style.background = '#F8FAFC'
                  e.target.style.boxShadow = 'none'
                }}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: 'absolute', right: '0.875rem', top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none', border: 'none',
                  cursor: 'pointer', color: '#94A3B8',
                  display: 'flex', alignItems: 'center',
                }}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {/* Bouton connexion */}
          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%', padding: '0.875rem',
              background: loading ? '#94A3B8' : 'linear-gradient(135deg, #003F7D, #0056A8)',
              color: '#fff', border: 'none', borderRadius: '10px',
              fontSize: '1rem', fontWeight: '600',
              cursor: loading ? 'not-allowed' : 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              gap: '0.5rem', transition: 'all 0.2s ease',
              boxShadow: loading ? 'none' : '0 4px 16px rgba(0,63,125,0.35)',
            }}
            onMouseEnter={(e) => {
              if (!loading) {
                const btn = e.currentTarget
                btn.style.transform = 'translateY(-1px)'
                btn.style.boxShadow = '0 6px 20px rgba(0,63,125,0.45)'
              }
            }}
            onMouseLeave={(e) => {
              const btn = e.currentTarget
              btn.style.transform = 'translateY(0)'
              btn.style.boxShadow = '0 4px 16px rgba(0,63,125,0.35)'
            }}
          >
            {loading ? (
              <>
                <div style={{
                  width: '18px', height: '18px',
                  border: '2px solid rgba(255,255,255,0.3)',
                  borderTopColor: '#fff', borderRadius: '50%',
                  animation: 'spin 0.8s linear infinite',
                }} />
                Connexion en cours...
              </>
            ) : (
              <>
                <LogIn size={18} />
                Se connecter
              </>
            )}
          </button>
        </form>

        {/* Footer */}
        <p style={{
          textAlign: 'center', marginTop: '1.5rem',
          fontSize: '0.75rem', color: '#94A3B8',
        }}>
          © 2026 MINFI — DGB
        </p>
      </div>
    </div>
  )
}