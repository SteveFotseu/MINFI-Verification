// =============================================================
// lib/api.ts
// Chemin : MINFI-VERIFICATION/frontend/src/lib/api.ts
// Rôle   : Client HTTP — toutes les fonctions d'appel à l'API
//          FastAPI. Gère les tokens JWT automatiquement.
// Auteur : STEVE ULRICH FOTSEU — GI 2026
// =============================================================

import axios from 'axios'
import type {
  TokenResponse,
  SuggestionResponse,
  VerificationResponse,
  HistoriqueResponse,
  Metriques,
} from '@/types'

// URL de base de l'API FastAPI
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

// Instance axios configurée
const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
})

// Intercepteur — ajoute automatiquement le token JWT à chaque requête
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Intercepteur — redirige vers login si token expiré (401)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('access_token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// ─── AUTHENTIFICATION ─────────────────────────────────────────

export async function login(
  loginStr: string,
  password: string
): Promise<TokenResponse> {
  // OAuth2PasswordRequestForm attend du form-data
  const formData = new URLSearchParams()
  formData.append('username', loginStr)
  formData.append('password', password)

  const response = await axios.post<TokenResponse>(
    `${API_URL}/auth/login`,
    formData,
    { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
  )
  return response.data
}

// ─── VÉRIFICATION ─────────────────────────────────────────────

export async function suggest(
  matiere: string
): Promise<SuggestionResponse> {
  const response = await api.post<SuggestionResponse>(
    '/verification/suggest',
    { matiere }
  )
  return response.data
}

export async function verify(
  matiere: string,
  nature_economique: string
): Promise<VerificationResponse> {
  const response = await api.post<VerificationResponse>(
    '/verification/verify',
    { matiere, nature_economique }
  )
  return response.data
}

// ─── HISTORIQUE ───────────────────────────────────────────────

export async function getHistorique(
  limit = 20,
  offset = 0
): Promise<HistoriqueResponse> {
  const response = await api.get<HistoriqueResponse>(
    `/historique/?limit=${limit}&offset=${offset}`
  )
  return response.data
}

// ─── ADMIN ────────────────────────────────────────────────────

export async function getMetriques(): Promise<Metriques> {
  const response = await api.get<Metriques>('/admin/metriques')
  return response.data
}

export async function getLogs(limit = 50) {
  const response = await api.get(`/admin/logs?limit=${limit}`)
  return response.data
}

export default api