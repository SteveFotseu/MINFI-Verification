# =============================================================
# schemas/user.py
# Chemin : MINFI-VERIFICATION/backend/app/schemas/user.py
# Rôle   : Schémas Pydantic pour les utilisateurs et
#          l'authentification (login, token)
# Auteur : STEVE ULRICH FOTSEU — GI 2026
# =============================================================

from pydantic import BaseModel, Field
from typing import Optional
from uuid import UUID
from datetime import datetime


# ─── AUTHENTIFICATION ────────────────────────────────────────

class LoginRequest(BaseModel):
    """Données envoyées par l'utilisateur pour se connecter."""
    login: str = Field(..., example="agent001")
    password: str = Field(..., example="monMotDePasse")


class TokenResponse(BaseModel):
    """Token JWT retourné après connexion réussie."""
    access_token: str
    token_type: str = "bearer"
    role: str = Field(description="agent ou admin")
    nom: str = Field(description="Nom complet de l'utilisateur")
    expires_in: int = Field(description="Durée de validité en secondes")


# ─── UTILISATEUR ─────────────────────────────────────────────

class UserCreate(BaseModel):
    """Données pour créer un nouvel utilisateur (admin seulement)."""
    nom: str = Field(..., min_length=2, example="Jean Dupont")
    login: str = Field(..., min_length=3, example="jdupont")
    password: str = Field(..., min_length=6)
    role: str = Field(default="agent", pattern="^(agent|admin)$")
    service: Optional[str] = Field(None, example="Division Contrôle")
    matricule: Optional[str] = Field(None, example="MAT123456")


class UserResponse(BaseModel):
    """Données d'un utilisateur retournées par l'API."""
    id: UUID
    nom: str
    login: str
    role: str
    service: Optional[str]
    matricule: Optional[str]
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True