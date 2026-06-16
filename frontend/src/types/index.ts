// =============================================================
// types/index.ts
// Chemin : MINFI-VERIFICATION/frontend/src/types/index.ts
// Rôle   : Types TypeScript partagés dans toute l'application
// Auteur : STEVE ULRICH FOTSEU — GI 2026
// =============================================================

export interface User {
  id: string
  nom: string
  login: string
  role: 'agent' | 'admin'
  service?: string
  matricule?: string
  is_active: boolean
  created_at: string
}

export interface TokenResponse {
  access_token: string
  token_type: string
  role: string
  nom: string
  expires_in: number
}

export interface NatureEconomique {
  rang: number
  code: string
  libelle: string
  score: number
  pourcentage: string
}

export interface SuggestionResponse {
  matiere: string
  top3: NatureEconomique[]
  message: string
}

export interface VerificationResponse {
  matiere: string
  nature_economique_choisie: string
  decision: 'CONFORME' | 'INCERTAIN' | 'NON CONFORME'
  score: number
  pourcentage: string
  message: string
  top3: NatureEconomique[] | null
}

export interface HistoriqueItem {
  id: string
  type_operation: 'suggestion' | 'verification'
  matiere: string
  nature_economique_choisie?: string
  decision: string
  score?: number
  top3?: NatureEconomique[]
  created_at: string
}

export interface HistoriqueResponse {
  total: number
  items: HistoriqueItem[]
}

export interface Metriques {
  total_verifications: number
  repartition: {
    CONFORME: number
    INCERTAIN: number
    'NON CONFORME': number
  }
  total_suggestions: number
  total_agents: number
}