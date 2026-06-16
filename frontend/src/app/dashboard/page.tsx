// =============================================================
// app/dashboard/page.tsx
// Chemin : MINFI-VERIFICATION/frontend/src/app/dashboard/page.tsx
// Rôle   : Page principale de vérification — Cas 1 et Cas 2
// Auteur : STEVE ULRICH FOTSEU — GI 2026
// =============================================================

'use client'

import { useState } from 'react'
import Layout from '@/components/Layout'
import { suggest, verify } from '@/lib/api'
import type { SuggestionResponse, VerificationResponse, NatureEconomique } from '@/types'
import toast, { Toaster } from 'react-hot-toast'
import {
  Search, CheckCircle, AlertTriangle,
  XCircle, Loader2, RotateCcw, Lightbulb, ClipboardCheck
} from 'lucide-react'

type Mode = 'suggestion' | 'verification'
type Result = SuggestionResponse | VerificationResponse | null

export default function DashboardPage() {
  const [mode, setMode] = useState<Mode>('suggestion')
  const [matiere, setMatiere] = useState('')
  const [natureChoisie, setNatureChoisie] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<Result>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!matiere.trim()) {
      toast.error('Veuillez saisir une matière budgétaire.')
      return
    }
    if (mode === 'verification' && !natureChoisie.trim()) {
      toast.error('Veuillez saisir la nature économique à vérifier.')
      return
    }
    setLoading(true)
    setResult(null)
    try {
      if (mode === 'suggestion') {
        const data = await suggest(matiere)
        setResult(data)
      } else {
        const data = await verify(matiere, natureChoisie)
        setResult(data)
      }
    } catch {
      toast.error('Erreur lors de la vérification. Réessayez.')
    } finally {
      setLoading(false)
    }
  }

  const handleReset = () => {
    setMatiere('')
    setNatureChoisie('')
    setResult(null)
  }

  const getDecisionStyle = (decision: string) => {
    switch (decision) {
      case 'CONFORME':
        return { bg: '#F0FDF4', border: '#16A34A', color: '#16A34A', icon: <CheckCircle size={28} />, label: 'CONFORME' }
      case 'INCERTAIN':
        return { bg: '#FFFBEB', border: '#D97706', color: '#D97706', icon: <AlertTriangle size={28} />, label: 'INCERTAIN' }
      case 'NON CONFORME':
        return { bg: '#FEF2F2', border: '#DC2626', color: '#DC2626', icon: <XCircle size={28} />, label: 'NON CONFORME' }
      default:
        return { bg: '#F8FAFC', border: '#94A3B8', color: '#64748B', icon: <Search size={28} />, label: '' }
    }
  }

  const isVerification = (r: Result): r is VerificationResponse =>
    r !== null && 'decision' in r

  return (
    <Layout>
      <Toaster position="top-center" />

      {/* En-tête page */}
      <div style={{
        marginBottom: '1.75rem',
        paddingBottom: '1.25rem',
        borderBottom: '1px solid #E2E8F0',
      }}>
        <h1 style={{
          fontSize: '1.5rem', fontWeight: '700',
          color: '#1E293B', marginBottom: '0.375rem',
        }}>
          Vérification budgétaire
        </h1>
        <p style={{ color: '#64748B', fontSize: '0.9rem', maxWidth: '600px' }}>
          Utilisez cet outil pour obtenir des suggestions de natures économiques
          ou vérifier si votre imputation budgétaire est conforme.
        </p>
      </div>

      {/* Sélecteur de mode — deux grandes cartes cliquables */}
      <div style={{
        display: 'grid', gridTemplateColumns: '1fr 1fr',
        gap: '1rem', marginBottom: '1.75rem',
      }}>

        {/* Cas 1 */}
        <div
          onClick={() => { setMode('suggestion'); setResult(null) }}
          style={{
            padding: '1.25rem',
            borderRadius: '14px',
            border: `2px solid ${mode === 'suggestion' ? '#003F7D' : '#E2E8F0'}`,
            background: mode === 'suggestion' ? '#EBF3FF' : '#fff',
            cursor: 'pointer',
            transition: 'all 0.2s ease',
            boxShadow: mode === 'suggestion' ? '0 4px 16px rgba(0,63,125,0.12)' : 'none',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.875rem' }}>
            <div style={{
              width: '44px', height: '44px', flexShrink: 0,
              background: mode === 'suggestion' ? '#003F7D' : '#F1F5F9',
              borderRadius: '10px',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <Lightbulb size={22} color={mode === 'suggestion' ? '#fff' : '#94A3B8'} />
            </div>
            <div>
              <div style={{
                fontWeight: '700', fontSize: '0.95rem',
                color: mode === 'suggestion' ? '#003F7D' : '#1E293B',
                marginBottom: '0.25rem',
              }}>
                Cas 1 — Suggestion
              </div>
              <div style={{ fontSize: '0.8rem', color: '#64748B', lineHeight: '1.5' }}>
                Je saisis une matière et le système me propose les <strong>3 natures économiques</strong> les plus adaptées.
              </div>
            </div>
          </div>
        </div>

        {/* Cas 2 */}
        <div
          onClick={() => { setMode('verification'); setResult(null) }}
          style={{
            padding: '1.25rem',
            borderRadius: '14px',
            border: `2px solid ${mode === 'verification' ? '#003F7D' : '#E2E8F0'}`,
            background: mode === 'verification' ? '#EBF3FF' : '#fff',
            cursor: 'pointer',
            transition: 'all 0.2s ease',
            boxShadow: mode === 'verification' ? '0 4px 16px rgba(0,63,125,0.12)' : 'none',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.875rem' }}>
            <div style={{
              width: '44px', height: '44px', flexShrink: 0,
              background: mode === 'verification' ? '#003F7D' : '#F1F5F9',
              borderRadius: '10px',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <ClipboardCheck size={22} color={mode === 'verification' ? '#fff' : '#94A3B8'} />
            </div>
            <div>
              <div style={{
                fontWeight: '700', fontSize: '0.95rem',
                color: mode === 'verification' ? '#003F7D' : '#1E293B',
                marginBottom: '0.25rem',
              }}>
                Cas 2 — Vérification de conformité
              </div>
              <div style={{ fontSize: '0.8rem', color: '#64748B', lineHeight: '1.5' }}>
                Je saisis une matière <strong>et</strong> la nature économique que j'ai imputée — le système vérifie si c'est correct.
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Formulaire */}
      <div style={{
        background: '#fff', borderRadius: '14px',
        padding: '1.75rem', border: '1px solid #E2E8F0',
        boxShadow: '0 1px 6px rgba(0,0,0,0.06)',
        marginBottom: '1.25rem',
      }}>

        {/* Indicateur de mode actif */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: '0.5rem',
          marginBottom: '1.25rem', paddingBottom: '1rem',
          borderBottom: '1px solid #F1F5F9',
        }}>
          <div style={{
            width: '8px', height: '8px', borderRadius: '50%',
            background: '#003F7D',
          }} />
          <span style={{ fontSize: '0.875rem', fontWeight: '600', color: '#003F7D' }}>
            {mode === 'suggestion'
              ? 'Mode Suggestion — Saisissez votre matière budgétaire'
              : 'Mode Vérification — Saisissez votre matière et la nature économique imputée'}
          </span>
        </div>

        <form onSubmit={handleSubmit}>

          {/* Champ Matière */}
          <div style={{ marginBottom: '1.25rem' }}>
            <label style={{
              display: 'block', fontSize: '0.875rem',
              fontWeight: '600', color: '#374151', marginBottom: '0.5rem',
            }}>
              Matière budgétaire
              <span style={{ color: '#DC2626', marginLeft: '3px' }}>*</span>
            </label>
            <p style={{
              fontSize: '0.78rem', color: '#94A3B8',
              marginBottom: '0.5rem', marginTop: 0,
            }}>
              Décrivez la dépense telle qu'elle figure dans votre dossier budgétaire.
            </p>
            <textarea
              value={matiere}
              onChange={(e) => setMatiere(e.target.value)}
              placeholder="Ex : Achat de rames de papier A4 80g Navigator pour les services administratifs de la DGB"
              rows={3}
              disabled={loading}
              style={{
                width: '100%', padding: '0.875rem 1rem',
                border: '1.5px solid #E2E8F0', borderRadius: '10px',
                fontSize: '0.9rem', color: '#1E293B',
                background: '#F8FAFC', outline: 'none',
                resize: 'vertical', fontFamily: 'inherit',
                transition: 'all 0.2s ease', boxSizing: 'border-box',
                lineHeight: '1.5',
              }}
              onFocus={(e) => {
                e.target.style.borderColor = '#0056A8'
                e.target.style.background = '#fff'
                e.target.style.boxShadow = '0 0 0 3px rgba(0,86,168,0.10)'
              }}
              onBlur={(e) => {
                e.target.style.borderColor = '#E2E8F0'
                e.target.style.background = '#F8FAFC'
                e.target.style.boxShadow = 'none'
              }}
            />
          </div>

          {/* Champ Nature économique — Cas 2 seulement */}
          {mode === 'verification' && (
            <div style={{ marginBottom: '1.25rem' }}>
              <label style={{
                display: 'block', fontSize: '0.875rem',
                fontWeight: '600', color: '#374151', marginBottom: '0.5rem',
              }}>
                Nature économique imputée
                <span style={{ color: '#DC2626', marginLeft: '3px' }}>*</span>
              </label>
              <p style={{
                fontSize: '0.78rem', color: '#94A3B8',
                marginBottom: '0.5rem', marginTop: 0,
              }}>
                Saisissez la nature économique que vous avez choisie pour cette dépense.
              </p>
              <input
                type="text"
                value={natureChoisie}
                onChange={(e) => setNatureChoisie(e.target.value)}
                placeholder="Ex : Carburants et lubrifiants (612110)"
                disabled={loading}
                style={{
                  width: '100%', padding: '0.875rem 1rem',
                  border: '1.5px solid #E2E8F0', borderRadius: '10px',
                  fontSize: '0.9rem', color: '#1E293B',
                  background: '#F8FAFC', outline: 'none',
                  transition: 'all 0.2s ease', boxSizing: 'border-box',
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = '#0056A8'
                  e.target.style.background = '#fff'
                  e.target.style.boxShadow = '0 0 0 3px rgba(0,86,168,0.10)'
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = '#E2E8F0'
                  e.target.style.background = '#F8FAFC'
                  e.target.style.boxShadow = 'none'
                }}
              />
            </div>
          )}

          {/* Boutons */}
          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
            <button
              type="submit"
              disabled={loading}
              style={{
                padding: '0.875rem 2rem',
                background: loading ? '#94A3B8' : 'linear-gradient(135deg, #003F7D, #0056A8)',
                color: '#fff', border: 'none', borderRadius: '10px',
                fontSize: '0.95rem', fontWeight: '600',
                cursor: loading ? 'not-allowed' : 'pointer',
                display: 'flex', alignItems: 'center', gap: '0.5rem',
                transition: 'all 0.2s ease',
                boxShadow: loading ? 'none' : '0 4px 12px rgba(0,63,125,0.25)',
              }}
              onMouseEnter={(e) => {
                if (!loading) {
                  const b = e.currentTarget
                  b.style.transform = 'translateY(-1px)'
                  b.style.boxShadow = '0 6px 18px rgba(0,63,125,0.35)'
                }
              }}
              onMouseLeave={(e) => {
                const b = e.currentTarget
                b.style.transform = 'translateY(0)'
                b.style.boxShadow = '0 4px 12px rgba(0,63,125,0.25)'
              }}
            >
              {loading ? (
                <><Loader2 size={16} style={{ animation: 'spin 0.8s linear infinite' }} /> Analyse en cours...</>
              ) : mode === 'suggestion' ? (
                <><Search size={16} /> Obtenir les suggestions</>
              ) : (
                <><ClipboardCheck size={16} /> Vérifier la conformité</>
              )}
            </button>

            {result && (
              <button
                type="button"
                onClick={handleReset}
                style={{
                  padding: '0.875rem 1.25rem',
                  background: '#F8FAFC', color: '#64748B',
                  border: '1.5px solid #E2E8F0', borderRadius: '10px',
                  fontSize: '0.9rem', cursor: 'pointer',
                  display: 'flex', alignItems: 'center', gap: '0.4rem',
                  transition: 'all 0.2s ease',
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLElement).style.background = '#F1F5F9'
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLElement).style.background = '#F8FAFC'
                }}
              >
                <RotateCcw size={15} /> Nouvelle vérification
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Spinner pendant le chargement */}
      {loading && (
        <div style={{
          background: '#fff', borderRadius: '14px',
          padding: '2rem', textAlign: 'center',
          border: '1px solid #E2E8F0',
        }}>
          <div style={{
            width: '44px', height: '44px',
            border: '4px solid #EBF3FF', borderTopColor: '#003F7D',
            borderRadius: '50%', animation: 'spin 0.8s linear infinite',
            margin: '0 auto 0.875rem',
          }} />
          <p style={{ color: '#003F7D', fontWeight: '600', fontSize: '0.95rem', margin: 0 }}>
            Analyse par le modèle XLM-RoBERTa...
          </p>
          <p style={{ color: '#94A3B8', fontSize: '0.8rem', marginTop: '0.25rem' }}>
            Patientez quelques secondes
          </p>
        </div>
      )}

      {/* ── Résultat Cas 2 : Vérification ── */}
      {result && !loading && isVerification(result) && (() => {
        const s = getDecisionStyle(result.decision)
        return (
          <div style={{ animation: 'fadeIn 0.3s ease forwards' }}>

            {/* Carte décision */}
            <div style={{
              background: s.bg, border: `2px solid ${s.border}`,
              borderRadius: '14px', padding: '1.5rem',
              marginBottom: '1rem',
            }}>
              <div style={{
                display: 'flex', alignItems: 'center',
                gap: '1rem', marginBottom: '0.875rem',
              }}>
                <span style={{ color: s.color }}>{s.icon}</span>
                <div>
                  <div style={{
                    fontSize: '1.375rem', fontWeight: '800',
                    color: s.color, letterSpacing: '0.02em',
                  }}>
                    {s.label}
                  </div>
                  <div style={{ fontSize: '0.85rem', color: '#374151', marginTop: '0.2rem' }}>
                    Score de correspondance : <strong>{result.pourcentage}</strong>
                  </div>
                </div>
                <div style={{
                  marginLeft: 'auto',
                  background: s.color, color: '#fff',
                  padding: '0.35rem 1rem', borderRadius: '99px',
                  fontSize: '1rem', fontWeight: '700',
                }}>
                  {result.pourcentage}
                </div>
              </div>

              <div style={{
                padding: '0.875rem',
                background: 'rgba(255,255,255,0.7)',
                borderRadius: '8px',
                fontSize: '0.875rem', color: '#374151',
                lineHeight: '1.5', marginBottom: '0.75rem',
              }}>
                {result.message}
              </div>

              <div style={{ fontSize: '0.8rem', color: '#64748B' }}>
                <span style={{ fontWeight: '500' }}>Nature imputée :</span>{' '}
                {result.nature_economique_choisie}
              </div>
            </div>

            {/* Top 3 si non conforme ou incertain */}
            {result.top3 && (
              <Top3Card
                top3={result.top3}
                title="Natures économiques recommandées"
                subtitle="Ces natures correspondent mieux à votre matière budgétaire"
              />
            )}
          </div>
        )
      })()}

      {/* ── Résultat Cas 1 : Suggestion ── */}
      {result && !loading && !isVerification(result) && (
        <div style={{ animation: 'fadeIn 0.3s ease forwards' }}>
          <Top3Card
            top3={(result as SuggestionResponse).top3}
            title="Natures économiques suggérées"
            subtitle="Voici les 3 natures économiques qui correspondent le mieux à votre matière"
          />
        </div>
      )}
    </Layout>
  )
}

// ── Composant Top 3 ──────────────────────────────────────────
function Top3Card({
  top3,
  title,
  subtitle,
}: {
  top3: NatureEconomique[]
  title: string
  subtitle: string
}) {
  return (
    <div style={{
      background: '#fff', borderRadius: '14px',
      border: '1px solid #E2E8F0',
      overflow: 'hidden',
    }}>
      {/* En-tête */}
      <div style={{
        padding: '1.125rem 1.5rem',
        borderBottom: '1px solid #F1F5F9',
        background: '#F8FAFC',
      }}>
        <h3 style={{
          fontSize: '0.95rem', fontWeight: '700',
          color: '#1E293B', margin: 0,
        }}>
          {title}
        </h3>
        <p style={{
          fontSize: '0.78rem', color: '#94A3B8',
          margin: '0.2rem 0 0',
        }}>
          {subtitle}
        </p>
      </div>

      {/* Lignes */}
      {top3.map((item, i) => (
        <div
          key={i}
          style={{
            padding: '1.125rem 1.5rem',
            borderBottom: i < top3.length - 1 ? '1px solid #F8FAFC' : 'none',
            display: 'flex', alignItems: 'center', gap: '1rem',
            transition: 'background 0.15s ease',
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLElement).style.background = '#F8FAFC'
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLElement).style.background = 'transparent'
          }}
        >
          {/* Médaille rang */}
          <div style={{
            width: '36px', height: '36px', flexShrink: 0,
            background: i === 0
              ? 'linear-gradient(135deg, #003F7D, #0056A8)'
              : i === 1 ? '#F1F5F9' : '#F8FAFC',
            color: i === 0 ? '#fff' : '#64748B',
            borderRadius: '10px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '0.9rem', fontWeight: '800',
            boxShadow: i === 0 ? '0 4px 10px rgba(0,63,125,0.25)' : 'none',
          }}>
            {item.rang}
          </div>

          {/* Libellé + Code */}
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{
              fontSize: '0.9rem', fontWeight: '600',
              color: '#1E293B',
              whiteSpace: 'nowrap', overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}>
              {item.libelle}
            </div>
            <div style={{
              fontSize: '0.75rem', color: '#94A3B8',
              marginTop: '0.15rem',
            }}>
              Code NBE : <strong style={{ color: '#475569' }}>{item.code}</strong>
            </div>
          </div>

          {/* Score + barre */}
          <div style={{ textAlign: 'right', flexShrink: 0, minWidth: '90px' }}>
            <div style={{
              fontSize: '1rem', fontWeight: '700',
              color: i === 0 ? '#003F7D' : '#64748B',
            }}>
              {item.pourcentage}
            </div>
            <div style={{
              width: '90px', height: '5px',
              background: '#F1F5F9', borderRadius: '99px',
              marginTop: '5px', overflow: 'hidden',
            }}>
              <div style={{
                height: '100%',
                width: `${Math.min(item.score * 500, 100)}%`,
                background: i === 0
                  ? 'linear-gradient(90deg, #003F7D, #0056A8)'
                  : '#CBD5E1',
                borderRadius: '99px',
                transition: 'width 0.8s ease',
              }} />
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}