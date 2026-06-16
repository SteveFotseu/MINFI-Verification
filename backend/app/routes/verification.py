# =============================================================
# routes/verification.py
# Chemin : MINFI-VERIFICATION/backend/app/routes/verification.py
# Rôle   : Endpoints de vérification budgétaire
#          POST /verification/suggest  → Cas 1 : Top 3
#          POST /verification/verify   → Cas 2 : Conformité
# Auteur : STEVE ULRICH FOTSEU — GI 2026
# =============================================================

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.middleware.jwt_middleware import get_current_user
from app.models.user import User
from app.models.historique import Historique
from app.schemas.verification import (
    SuggestionRequest, SuggestionResponse,
    VerificationRequest, VerificationResponse
)
from app.services.decision_engine import decision_engine

router = APIRouter(prefix="/verification", tags=["Vérification"])


@router.post("/suggest", response_model=SuggestionResponse)
def suggest(
    request: SuggestionRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    CAS 1 — Suggestion de natures économiques.
    L'agent entre seulement la matière budgétaire.
    Le système retourne le Top 3 des natures économiques les plus probables.

    Corps de la requête :
        {"matiere": "Achat de rames de papier A4 80g"}

    Réponse :
        {
            "matiere": "Achat de rames de papier A4 80g",
            "top3": [
                {"rang": 1, "code": "360140",
                 "libelle": "Achats de fournitures...",
                 "score": 0.87, "pourcentage": "87.00%"},
                {"rang": 2, ...},
                {"rang": 3, ...}
            ],
            "message": "Voici les 3 natures économiques..."
        }
    """
    # Obtenir le résultat du DecisionEngine
    result = decision_engine.suggerer(request.matiere)

    # Sauvegarder dans l'historique
    historique = Historique(
        agent_id=current_user.id,
        type_operation="suggestion",
        matiere=request.matiere,
        decision="SUGGESTION",
        score=result["top3"][0]["score"] if result["top3"] else None,
        top3=result["top3"]
    )
    db.add(historique)
    db.commit()

    return SuggestionResponse(**result)


@router.post("/verify", response_model=VerificationResponse)
def verify(
    request: VerificationRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    CAS 2 — Vérification de conformité.
    L'agent entre la matière ET la nature économique qu'il a imputée.
    Le système vérifie si l'imputation est correcte.

    Corps de la requête :
        {
            "matiere": "Achat de rames de papier A4 80g",
            "nature_economique": "Carburants et lubrifiants (612110)"
        }

    Réponse si NON CONFORME :
        {
            "matiere": "...",
            "nature_economique_choisie": "Carburants (612110)",
            "decision": "NON CONFORME",
            "score": 0.08,
            "pourcentage": "8.00%",
            "message": "La matière ne correspond pas...",
            "top3": [...]  ← suggestions de correction
        }
    """
    # Obtenir le résultat du DecisionEngine
    result = decision_engine.verifier(
        request.matiere,
        request.nature_economique
    )

    # Sauvegarder dans l'historique
    historique = Historique(
        agent_id=current_user.id,
        type_operation="verification",
        matiere=request.matiere,
        nature_economique_choisie=request.nature_economique,
        decision=result["decision"],
        score=result["score"],
        top3=result.get("top3")
    )
    db.add(historique)
    db.commit()

    return VerificationResponse(**result)