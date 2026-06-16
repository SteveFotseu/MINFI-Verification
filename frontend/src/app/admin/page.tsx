// =============================================================
// app/admin/page.tsx
// Chemin : MINFI-VERIFICATION/frontend/src/app/admin/page.tsx
// Rôle   : Tableau de bord administrateur avec métriques
// Auteur : STEVE ULRICH FOTSEU — GI 2026
// =============================================================

'use client'

import { useEffect, useState } from 'react'
import Layout from '@/components/Layout'
import { getMetriques } from '@/lib/api'
import type { Metriques } from '@/types'
import { CheckCircle, AlertTriangle, XCircle, Users, BarChart3, TrendingUp, Search } from 'lucide-react'
import toast, { Toaster } from 'react-hot-toast'

export default function AdminPage() {
  const [metriques, setMetriques] = useState<Metriques | null>(null)
  const [loading,   setLoading]   = useState(true)

  useEffect(() => {
    loadMetriques()
  }, [])

  const loadMetriques = async () => {
    setLoading(true)
    try {
      const data = await getMetriques()
      setMetriques(data)
    } catch {
      toast.error('Impossible de charger les métriques.')
    } finally {
      setLoading(false)
    }
  }

  const total = metriques?.total_verifications || 0
  const conforme    = metriques?.repartition?.CONFORME || 0
  const incertain   = metriques?.repartition?.INCERTAIN || 0
  const nonConforme = metriques?.repartition?.['NON CONFORME'] || 0

  const pct = (n: number) => total > 0 ? ((n / total) * 100).toFixed(1) : '0.0'

  const cards = [
    {
      label: 'Total vérifications',
      value: metriques?.total_verifications ?? '—',
      icon: <BarChart3 size={22} color="#003F7D" />,
      bg: '#EBF3FF', color: '#003F7D',
    },
    {
      label: 'Suggestions effectuées',
      value: metriques?.total_suggestions ?? '—',
      icon: <Search size={22} color="#0056A8" />,
      bg: '#EBF3FF', color: '#0056A8',
    },
    {
      label: 'Agents actifs',
      value: metriques?.total_agents ?? '—',
      icon: <Users size={22} color="#7C3AED" />,
      bg: '#F5F3FF', color: '#7C3AED',
    },
    {
      label: 'Taux de conformité',
      value: total > 0 ? `${pct(conforme)}%` : '—',
      icon: <TrendingUp size={22} color="#16A34A" />,
      bg: '#F0FDF4', color: '#16A34A',
    },
  ]

  return (
    <Layout>
      <Toaster position="top-center" />

      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: '700', color: '#1E293B', marginBottom: '0.25rem' }}>
          Tableau de bord
        </h1>
        <p style={{ color: '#64748B', fontSize: '0.9rem' }}>
          Supervision des performances du système de vérification MINFI.
        </p>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '4rem' }}>
          <div style={{
            width: '40px', height: '40px',
            border: '4px solid #EBF3FF', borderTopColor: '#003F7D',
            borderRadius: '50%', animation: 'spin 0.8s linear infinite',
            margin: '0 auto 0.75rem',
          }} />
          <p style={{ color: '#64748B' }}>Chargement des métriques...</p>
        </div>
      ) : (
        <>
          {/* Cartes métriques */}
          <div style={{
            display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)',
            gap: '1rem', marginBottom: '1.5rem',
          }}>
            {cards.map((card, i) => (
              <div key={i} style={{
                background: '#fff', borderRadius: '14px',
                padding: '1.25rem', border: '1px solid #E2E8F0',
                boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
                transition: 'transform 0.2s ease, box-shadow 0.2s ease',
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLElement).style.transform = 'translateY(-2px)'
                ;(e.currentTarget as HTMLElement).style.boxShadow = '0 6px 20px rgba(0,0,0,0.10)'
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.transform = 'translateY(0)'
                ;(e.currentTarget as HTMLElement).style.boxShadow = '0 1px 4px rgba(0,0,0,0.06)'
              }}
              >
                <div style={{
                  width: '44px', height: '44px',
                  background: card.bg, borderRadius: '10px',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  marginBottom: '0.875rem',
                }}>
                  {card.icon}
                </div>
                <div style={{ fontSize: '1.625rem', fontWeight: '700', color: '#1E293B', marginBottom: '0.25rem' }}>
                  {card.value}
                </div>
                <div style={{ fontSize: '0.8rem', color: '#64748B' }}>{card.label}</div>
              </div>
            ))}
          </div>

          {/* Répartition des décisions */}
          <div style={{
            background: '#fff', borderRadius: '14px',
            padding: '1.5rem', border: '1px solid #E2E8F0',
            boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
          }}>
            <h2 style={{ fontSize: '1rem', fontWeight: '600', color: '#1E293B', marginBottom: '1.25rem' }}>
              Répartition des décisions
            </h2>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem' }}>
              {[
                { label: 'CONFORME',     value: conforme,    pct: pct(conforme),    color: '#16A34A', bg: '#F0FDF4', icon: <CheckCircle size={18} /> },
                { label: 'INCERTAIN',    value: incertain,   pct: pct(incertain),   color: '#D97706', bg: '#FFFBEB', icon: <AlertTriangle size={18} /> },
                { label: 'NON CONFORME', value: nonConforme, pct: pct(nonConforme), color: '#DC2626', bg: '#FEF2F2', icon: <XCircle size={18} /> },
              ].map((item, i) => (
                <div key={i} style={{
                  background: item.bg,
                  borderRadius: '12px', padding: '1.25rem',
                  border: `1px solid ${item.color}22`,
                }}>
                  <div style={{
                    display: 'flex', alignItems: 'center', gap: '0.5rem',
                    color: item.color, marginBottom: '0.75rem',
                  }}>
                    {item.icon}
                    <span style={{ fontSize: '0.8rem', fontWeight: '600' }}>{item.label}</span>
                  </div>
                  <div style={{ fontSize: '2rem', fontWeight: '700', color: '#1E293B', marginBottom: '0.25rem' }}>
                    {item.value}
                  </div>
                  <div style={{ fontSize: '0.8rem', color: '#64748B', marginBottom: '0.75rem' }}>
                    {item.pct}% du total
                  </div>
                  {/* Barre */}
                  <div style={{ height: '6px', background: '#fff', borderRadius: '99px', overflow: 'hidden' }}>
                    <div style={{
                      height: '100%',
                      width: `${item.pct}%`,
                      background: item.color,
                      borderRadius: '99px',
                      transition: 'width 0.8s ease',
                    }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </Layout>
  )
}