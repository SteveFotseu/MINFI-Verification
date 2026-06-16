// =============================================================
// lib/auth.ts
// Chemin : MINFI-VERIFICATION/frontend/src/lib/auth.ts
// Rôle   : Gestion de la session utilisateur côté client
//          Stockage/lecture du token JWT dans localStorage
// Auteur : STEVE ULRICH FOTSEU — GI 2026
// =============================================================

export function saveSession(token: string, nom: string, role: string) {
  localStorage.setItem('access_token', token)
  localStorage.setItem('user_nom', nom)
  localStorage.setItem('user_role', role)
}

export function clearSession() {
  localStorage.removeItem('access_token')
  localStorage.removeItem('user_nom')
  localStorage.removeItem('user_role')
}

export function getToken(): string | null {
  return localStorage.getItem('access_token')
}

export function getUserNom(): string {
  return localStorage.getItem('user_nom') || 'Utilisateur'
}

export function getUserRole(): string {
  return localStorage.getItem('user_role') || 'agent'
}

export function isAuthenticated(): boolean {
  return !!localStorage.getItem('access_token')
}