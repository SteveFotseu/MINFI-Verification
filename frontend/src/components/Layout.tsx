// =============================================================
// components/Layout.tsx
// Chemin : MINFI-VERIFICATION/frontend/src/components/Layout.tsx
// Rôle   : Layout principal avec sidebar toujours visible
// Auteur : STEVE ULRICH FOTSEU — GI 2026
// =============================================================

'use client'

import { useEffect, useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import {
  CheckCircle, History, LayoutDashboard,
  LogOut, Shield, User, FileSearch,
  ClipboardCheck, Lightbulb,
} from 'lucide-react'
import { isAuthenticated, getUserNom, getUserRole, clearSession } from '@/lib/auth'

interface LayoutProps {
  children: React.ReactNode
}

const agentNav = [
  {
    href: '/dashboard',
    label: 'Vérification',
    icon: ClipboardCheck,
    desc: 'Suggestion & conformité',
  },
  {
    href: '/historique',
    label: 'Mon historique',
    icon: History,
    desc: 'Vérifications passées',
  },
]

const adminNav = [
  {
    href: '/admin',
    label: 'Tableau de bord',
    icon: LayoutDashboard,
    desc: 'Métriques du système',
  },
  {
    href: '/dashboard',
    label: 'Vérification',
    icon: ClipboardCheck,
    desc: 'Suggestion & conformité',
  },
  {
    href: '/admin/logs',
    label: 'Journaux',
    icon: FileSearch,
    desc: 'Logs d\'activité',
  },
]

export default function Layout({ children }: LayoutProps) {
  const router   = useRouter()
  const pathname = usePathname()
  const [nom,  setNom]  = useState('')
  const [role, setRole] = useState('')

  useEffect(() => {
    if (!isAuthenticated()) { router.push('/login'); return }
    setNom(getUserNom())
    setRole(getUserRole())
  }, [router])

  const handleLogout = () => {
    clearSession()
    router.push('/login')
  }

  const navItems = role === 'admin' ? adminNav : agentNav

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#F8FAFC' }}>

      {/* ══ SIDEBAR — toujours visible ══ */}
      <aside style={{
        width: '270px',
        minWidth: '270px',
        background: 'linear-gradient(180deg, #002D5C 0%, #003F7D 60%, #004A94 100%)',
        display: 'flex',
        flexDirection: 'column',
        position: 'fixed',
        top: 0, left: 0, bottom: 0,
        zIndex: 50,
        boxShadow: '4px 0 20px rgba(0,0,0,0.15)',
      }}>

        {/* Logo + Titre */}
        <div style={{
          padding: '1.5rem 1.25rem',
          borderBottom: '1px solid rgba(255,255,255,0.10)',
        }}>
          <div style={{
            display: 'flex', alignItems: 'center',
            gap: '0.75rem', marginBottom: '0.5rem',
          }}>
            <div style={{
              width: '42px', height: '42px',
              background: 'rgba(255,255,255,0.12)',
              borderRadius: '10px',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              overflow: 'hidden',
              border: '1px solid rgba(255,255,255,0.15)',
            }}>
              <Image
                src="/images/armoirie.png"
                alt="Armoirie"
                width={36}
                height={36}
                style={{ objectFit: 'contain' }}
              />
            </div>
            <div>
              <div style={{
                fontSize: '0.875rem', fontWeight: '700',
                color: '#fff', letterSpacing: '0.01em',
              }}>
                Vérification de conformité
              </div>
              <div style={{
                fontSize: '0.68rem',
                color: 'rgba(255,255,255,0.45)',
              }}>
                Direction Générale du Budget
              </div>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav style={{ flex: 1, padding: '1.25rem 0.875rem', overflowY: 'auto' }}>

          <p style={{
            fontSize: '0.65rem', fontWeight: '700',
            color: 'rgba(255,255,255,0.30)',
            textTransform: 'uppercase', letterSpacing: '0.10em',
            padding: '0 0.5rem', marginBottom: '0.625rem',
          }}>
            Menu principal
          </p>

          {navItems.map(({ href, label, icon: Icon, desc }) => {
            const active = pathname === href
            return (
              <Link
                key={href}
                href={href}
                style={{
                  display: 'flex', alignItems: 'center', gap: '0.75rem',
                  padding: '0.75rem 0.875rem',
                  borderRadius: '10px',
                  marginBottom: '0.25rem',
                  textDecoration: 'none',
                  background: active
                    ? 'rgba(255,255,255,0.15)'
                    : 'transparent',
                  borderLeft: active
                    ? '3px solid #60A5FA'
                    : '3px solid transparent',
                  transition: 'all 0.15s ease',
                }}
                onMouseEnter={(e) => {
                  if (!active) {
                    (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.08)'
                  }
                }}
                onMouseLeave={(e) => {
                  if (!active) {
                    (e.currentTarget as HTMLElement).style.background = 'transparent'
                  }
                }}
              >
                {/* Icône */}
                <div style={{
                  width: '34px', height: '34px', flexShrink: 0,
                  background: active
                    ? 'rgba(255,255,255,0.20)'
                    : 'rgba(255,255,255,0.07)',
                  borderRadius: '8px',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <Icon
                    size={17}
                    color={active ? '#fff' : 'rgba(255,255,255,0.55)'}
                  />
                </div>

                {/* Texte */}
                <div>
                  <div style={{
                    fontSize: '0.875rem',
                    fontWeight: active ? '600' : '400',
                    color: active ? '#fff' : 'rgba(255,255,255,0.65)',
                  }}>
                    {label}
                  </div>
                  <div style={{
                    fontSize: '0.68rem',
                    color: 'rgba(255,255,255,0.35)',
                    marginTop: '0.1rem',
                  }}>
                    {desc}
                  </div>
                </div>
              </Link>
            )
          })}
        </nav>

        {/* Profil + Déconnexion */}
        <div style={{
          padding: '1rem 0.875rem',
          borderTop: '1px solid rgba(255,255,255,0.10)',
        }}>
          {/* Profil */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: '0.625rem',
            padding: '0.75rem 0.875rem',
            background: 'rgba(255,255,255,0.08)',
            borderRadius: '10px', marginBottom: '0.625rem',
          }}>
            <div style={{
              width: '36px', height: '36px', flexShrink: 0,
              background: 'rgba(255,255,255,0.18)',
              borderRadius: '50%',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <User size={17} color="#fff" />
            </div>
            <div style={{ overflow: 'hidden', flex: 1 }}>
              <div style={{
                fontSize: '0.825rem', fontWeight: '600', color: '#fff',
                whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
              }}>
                {nom}
              </div>
              <div style={{
                fontSize: '0.68rem', color: 'rgba(255,255,255,0.45)',
              }}>
                {role === 'admin' ? 'Administrateur' : 'Agent budgétaire'}
              </div>
            </div>
          </div>

          {/* Déconnexion */}
          <button
            onClick={handleLogout}
            style={{
              width: '100%', padding: '0.625rem 0.875rem',
              display: 'flex', alignItems: 'center', gap: '0.625rem',
              background: 'rgba(239,68,68,0.10)',
              border: '1px solid rgba(239,68,68,0.20)',
              borderRadius: '8px', color: '#FCA5A5',
              fontSize: '0.85rem', cursor: 'pointer',
              transition: 'all 0.15s ease',
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLElement).style.background = 'rgba(239,68,68,0.20)'
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLElement).style.background = 'rgba(239,68,68,0.10)'
            }}
          >
            <LogOut size={15} />
            Se déconnecter
          </button>
        </div>
      </aside>

      {/* ══ CONTENU PRINCIPAL ══ */}
      <div style={{
        flex: 1,
        marginLeft: '270px',
        display: 'flex',
        flexDirection: 'column',
        minHeight: '100vh',
      }}>
        {/* Barre supérieure */}
        <header style={{
          height: '56px',
          background: '#fff',
          borderBottom: '1px solid #E2E8F0',
          display: 'flex', alignItems: 'center',
          padding: '0 1.5rem',
          position: 'sticky', top: 0, zIndex: 30,
          boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
        }}>
          <div style={{
            display: 'flex', alignItems: 'center', gap: '0.5rem',
          }}>
            <Shield size={16} color="#003F7D" />
            <span style={{
              fontSize: '0.875rem', fontWeight: '600', color: '#003F7D',
            }}>
              Système de Vérification MINFI
            </span>
          </div>
          <div style={{
            marginLeft: 'auto',
            fontSize: '0.78rem', color: '#94A3B8',
          }}>
            République du Cameroun — DGB
          </div>
        </header>

        {/* Contenu de la page */}
        <main style={{
          flex: 1,
          padding: '1.75rem 2rem',
          maxWidth: '900px',
          width: '100%',
        }}>
          {children}
        </main>
      </div>
    </div>
  )
}