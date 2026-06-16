// =============================================================
// app/historique/page.tsx
// Chemin : MINFI-VERIFICATION/frontend/src/app/historique/page.tsx
// Rôle   : Page historique des vérifications de l'agent
// Auteur : STEVE ULRICH FOTSEU — GI 2026
// =============================================================

'use client'

import { useEffect, useState } from 'react'
import Layout from '@/components/Layout'
import { getHistorique } from '@/lib/api'
import type { HistoriqueItem } from '@/types'
import { CheckCircle, AlertTriangle, XCircle, History, Search, ChevronDown, ChevronUp } from 'lucide-react'
import toast, { Toaster } from 'react-hot-toast'

export default function HistoriquePage() {
  const [items,   setItems]   = useState<HistoriqueItem[]>([])
  const [total,   setTotal]   = useState(0)
  const [loading, setLoading] = useState(true)
  const [expanded, setExpanded] = useState<string | null>(null)
  const [search,  setSearch]  = useState('')

  useEffect(() => {
    loadHistorique()
  }, [])

  const loadHistorique = async () => {
    setLoading(true)
    try {
      const data = await getHistorique(50)
      setItems(data.items)
      setTotal(data.total)
    } catch {
      toast.error('Impossible de charger l\'historique.')
    } finally {
      setLoading(false)
    }
  }

  const getDecisionBadge = (decision: string) => {
    switch (decision) {
      case 'CONFORME':
        return { icon: <CheckCircle size={14} />, color: '#16A34A', bg: '#F0FDF4', label: 'CONFORME' }
      case 'INCERTAIN':
        return { icon: <AlertTriangle size={14} />, color: '#D97706', bg: '#FFFBEB', label: 'INCERTAIN' }
      case 'NON CONFORME':
        return { icon: <XCircle size={14} />, color: '#DC2626', bg: '#FEF2F2', label: 'NON CONFORME' }
      default:
        return { icon: <Search size={14} />, color: '#0056A8', bg: '#EBF3FF', label: 'SUGGESTION' }
    }
  }

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr)
    return d.toLocaleDateString('fr-FR', {
      day: '2-digit', month: '2-digit', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    })
  }

  const filtered = items.filter(item =>
    item.matiere.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <Layout>
      <Toaster position="top-center" />

      {/* En-tête */}
      <div style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: '700', color: '#1E293B', marginBottom: '0.25rem' }}>
            Mon historique
          </h1>
          <p style={{ color: '#64748B', fontSize: '0.9rem' }}>
            {total} vérification{total > 1 ? 's' : ''} enregistrée{total > 1 ? 's' : ''}
          </p>
        </div>

        {/* Recherche */}
        <div style={{ position: 'relative' }}>
          <Search size={16} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: '#94A3B8' }} />
          <input
            type="text"
            placeholder="Rechercher une matière..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              padding: '0.6rem 1rem 0.6rem 2.25rem',
              border: '1.5px solid #E2E8F0', borderRadius: '10px',
              fontSize: '0.875rem', color: '#1E293B',
              background: '#fff', outline: 'none', width: '240px',
            }}
          />
        </div>
      </div>

      {/* Liste */}
      <div style={{ background: '#fff', borderRadius: '14px', border: '1px solid #E2E8F0', overflow: 'hidden' }}>

        {loading && (
          <div style={{ padding: '3rem', textAlign: 'center' }}>
            <div style={{
              width: '36px', height: '36px',
              border: '3px solid #EBF3FF', borderTopColor: '#003F7D',
              borderRadius: '50%', animation: 'spin 0.8s linear infinite',
              margin: '0 auto 0.75rem',
            }} />
            <p style={{ color: '#64748B', fontSize: '0.875rem' }}>Chargement...</p>
          </div>
        )}

        {!loading && filtered.length === 0 && (
          <div style={{ padding: '3rem', textAlign: 'center' }}>
            <div style={{
              width: '56px', height: '56px',
              background: '#F1F5F9', borderRadius: '14px',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              margin: '0 auto 1rem',
            }}>
              <History size={26} color="#94A3B8" />
            </div>
            <h3 style={{ color: '#1E293B', marginBottom: '0.375rem' }}>Aucune vérification</h3>
            <p style={{ color: '#94A3B8', fontSize: '0.875rem' }}>
              {search ? 'Aucun résultat pour cette recherche.' : 'Votre historique apparaîtra ici après la première vérification.'}
            </p>
          </div>
        )}

        {!loading && filtered.map((item, i) => {
          const badge = getDecisionBadge(item.decision)
          const isOpen = expanded === item.id
          return (
            <div
              key={item.id}
              style={{ borderBottom: i < filtered.length - 1 ? '1px solid #F1F5F9' : 'none' }}
            >
              {/* Ligne principale */}
              <div
                onClick={() => setExpanded(isOpen ? null : item.id)}
                style={{
                  padding: '1rem 1.25rem',
                  display: 'flex', alignItems: 'center', gap: '1rem',
                  cursor: 'pointer', transition: 'background 0.15s ease',
                }}
                onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = '#F8FAFC' }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = 'transparent' }}
              >
                {/* Badge décision */}
                <div style={{
                  display: 'flex', alignItems: 'center', gap: '0.4rem',
                  padding: '0.3rem 0.7rem',
                  background: badge.bg, color: badge.color,
                  borderRadius: '99px', fontSize: '0.75rem', fontWeight: '600',
                  whiteSpace: 'nowrap', flexShrink: 0,
                }}>
                  {badge.icon} {badge.label}
                </div>

                {/* Matière */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{
                    fontSize: '0.875rem', fontWeight: '500', color: '#1E293B',
                    whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                  }}>
                    {item.matiere}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#94A3B8', marginTop: '0.15rem' }}>
                    {formatDate(item.created_at)} · {item.type_operation === 'suggestion' ? 'Suggestion' : 'Vérification'}
                  </div>
                </div>

                {/* Score */}
                {item.score !== undefined && item.score !== null && (
                  <div style={{
                    fontSize: '0.875rem', fontWeight: '600',
                    color: badge.color, flexShrink: 0,
                  }}>
                    {(item.score * 100).toFixed(1)}%
                  </div>
                )}

                {/* Chevron */}
                <div style={{ color: '#CBD5E1', flexShrink: 0 }}>
                  {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </div>
              </div>

              {/* Détail expandable */}
              {isOpen && (
                <div style={{
                  padding: '0 1.25rem 1.25rem',
                  background: '#FAFBFC',
                  borderTop: '1px solid #F1F5F9',
                  animation: 'fadeIn 0.2s ease forwards',
                }}>
                  {item.nature_economique_choisie && (
                    <div style={{ marginBottom: '0.75rem', paddingTop: '0.75rem' }}>
                      <span style={{ fontSize: '0.75rem', color: '#94A3B8', fontWeight: '500' }}>
                        Nature économique vérifiée :
                      </span>
                      <p style={{ fontSize: '0.875rem', color: '#374151', fontWeight: '500', marginTop: '0.2rem' }}>
                        {item.nature_economique_choisie}
                      </p>
                    </div>
                  )}

                  {item.top3 && item.top3.length > 0 && (
                    <div>
                      <p style={{ fontSize: '0.75rem', color: '#94A3B8', fontWeight: '500', marginBottom: '0.5rem', paddingTop: '0.5rem' }}>
                        Suggestions :
                      </p>
                      {item.top3.map((ne, idx) => (
                        <div key={idx} style={{
                          display: 'flex', alignItems: 'center', gap: '0.75rem',
                          padding: '0.4rem 0',
                          borderBottom: idx < item.top3!.length - 1 ? '1px dashed #E2E8F0' : 'none',
                        }}>
                          <span style={{
                            width: '20px', height: '20px',
                            background: idx === 0 ? '#003F7D' : '#F1F5F9',
                            color: idx === 0 ? '#fff' : '#64748B',
                            borderRadius: '5px', display: 'flex',
                            alignItems: 'center', justifyContent: 'center',
                            fontSize: '0.7rem', fontWeight: '700', flexShrink: 0,
                          }}>
                            {ne.rang}
                          </span>
                          <span style={{ flex: 1, fontSize: '0.8rem', color: '#374151' }}>{ne.libelle}</span>
                          <span style={{ fontSize: '0.8rem', fontWeight: '600', color: '#64748B' }}>{ne.pourcentage}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </Layout>
  )
}