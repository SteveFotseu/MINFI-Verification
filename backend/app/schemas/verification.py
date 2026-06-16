# =============================================================
# schemas/verification.py
# Chemin : MINFI-VERIFICATION/backend/app/schemas/verification.py
# Rôle   : Schémas Pydantic pour valider les données
#          entrantes et sortantes des endpoints de vérification
# Auteur : STEVE ULRICH FOTSEU — GI 2026
# =============================================================

from pydantic import BaseModel, Field
from typing import Optional, List


# ─── REQUÊTES (ce que l'agent envoie) ───────────────────────

class SuggestionRequest(BaseModel):
    """
    Cas 1 — L'agent entre seulement la matière.
    Le système suggère le Top 3.
    """
    matiere: str = Field(
        ...,
        min_length=3,
        max_length=500,
        description="Libellé de la matière budgétaire",
        example="Achat de rames de papier A4 80g"
    )


class VerificationRequest(BaseModel):
    """
    Cas 2 — L'agent entre la matière ET la nature économique choisie.
    Le système vérifie la conformité.
    """
    matiere: str = Field(
        ...,
        min_length=3,
        max_length=500,
        description="Libellé de la matière budgétaire",
        example="Achat de rames de papier A4 80g"
    )
    nature_economique: str = Field(
        ...,
        description="Nature économique choisie par l'agent",
        example="Carburants et lubrifiants (612110)"
    )


# ─── RÉPONSES (ce que le système retourne) ──────────────────

class NatureEconomiqueItem(BaseModel):
    """
    Un élément du Top 3 — une nature économique avec son score.
    """
    rang: int = Field(description="Position dans le classement (1, 2, 3)")
    code: str = Field(description="Code NBE à 6 chiffres", example="360140")
    libelle: str = Field(
        description="Libellé officiel NBE",
        example="Achats de fournitures et petit entretien de bureau"
    )
    score: float = Field(description="Probabilité entre 0 et 1", example=0.87)
    pourcentage: str = Field(description="Probabilité en %", example="87.00%")


class SuggestionResponse(BaseModel):
    """
    Réponse du Cas 1 — Top 3 des natures économiques suggérées.
    """
    matiere: str
    top3: List[NatureEconomiqueItem]
    message: str = "Voici les 3 natures économiques les plus probables"


class VerificationResponse(BaseModel):
    """
    Réponse du Cas 2 — Décision de conformité.
    """
    matiere: str
    nature_economique_choisie: str
    decision: str = Field(
        description="CONFORME, INCERTAIN ou NON CONFORME"
    )
    score: float = Field(description="Score de la nature choisie")
    pourcentage: str
    message: str
    # Top 3 uniquement si INCERTAIN ou NON CONFORME
    top3: Optional[List[NatureEconomiqueItem]] = None