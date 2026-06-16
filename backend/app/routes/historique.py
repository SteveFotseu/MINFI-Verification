# =============================================================
# routes/historique.py
# Chemin : MINFI-VERIFICATION/backend/app/routes/historique.py
# Rôle   : Endpoints de consultation de l'historique
# Auteur : STEVE ULRICH FOTSEU — GI 2026
# =============================================================

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from app.core.database import get_db
from app.middleware.jwt_middleware import get_current_user, get_current_admin
from app.models.user import User
from app.models.historique import Historique
from datetime import datetime

router = APIRouter(prefix="/historique", tags=["Historique"])


@router.get("/")
def get_my_historique(
    limit: int = Query(default=20, le=100),
    offset: int = Query(default=0),
    type_operation: Optional[str] = Query(default=None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Retourne l'historique des vérifications de l'agent connecté.

    Paramètres optionnels :
        limit          : nombre de résultats (max 100, défaut 20)
        offset         : pagination
        type_operation : "suggestion" ou "verification"

    Réponse :
        [
            {
                "id": "uuid",
                "type_operation": "verification",
                "matiere": "Achat papier A4",
                "decision": "CONFORME",
                "score": 0.87,
                "created_at": "2026-06-01T10:30:00"
            },
            ...
        ]
    """
    query = db.query(Historique).filter(
        Historique.agent_id == current_user.id
    )

    if type_operation:
        query = query.filter(Historique.type_operation == type_operation)

    total = query.count()
    items = (
        query
        .order_by(Historique.created_at.desc())
        .offset(offset)
        .limit(limit)
        .all()
    )

    return {
        "total": total,
        "items": [
            {
                "id": str(item.id),
                "type_operation": item.type_operation,
                "matiere": item.matiere,
                "nature_economique_choisie": item.nature_economique_choisie,
                "decision": item.decision,
                "score": item.score,
                "top3": item.top3,
                "created_at": item.created_at.isoformat()
            }
            for item in items
        ]
    }


# =============================================================
# routes/admin.py
# Chemin : MINFI-VERIFICATION/backend/app/routes/admin.py
# Rôle   : Endpoints réservés à l'administrateur
# =============================================================

from fastapi import APIRouter as AdminRouter
from sqlalchemy import func

admin_router = AdminRouter(prefix="/admin", tags=["Administration"])


@admin_router.get("/metriques")
def get_metriques(
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin)
):
    """
    Retourne les métriques globales du système.
    Réservé à l'administrateur.

    Réponse :
        {
            "total_verifications": 1250,
            "repartition": {
                "CONFORME": 850,
                "INCERTAIN": 280,
                "NON CONFORME": 120
            },
            "total_suggestions": 430,
            "total_agents": 15
        }
    """
    # Total des vérifications (Cas 2 seulement)
    total_verif = db.query(Historique).filter(
        Historique.type_operation == "verification"
    ).count()

    # Répartition par décision
    repartition = {}
    for decision in ["CONFORME", "INCERTAIN", "NON CONFORME"]:
        count = db.query(Historique).filter(
            Historique.decision == decision
        ).count()
        repartition[decision] = count

    # Total des suggestions (Cas 1)
    total_suggestions = db.query(Historique).filter(
        Historique.type_operation == "suggestion"
    ).count()

    # Nombre d'agents actifs
    total_agents = db.query(User).filter(
        User.role == "agent",
        User.is_active == True
    ).count()

    return {
        "total_verifications": total_verif,
        "repartition": repartition,
        "total_suggestions": total_suggestions,
        "total_agents": total_agents
    }


@admin_router.get("/logs")
def get_logs(
    limit: int = Query(default=50, le=200),
    offset: int = Query(default=0),
    decision: Optional[str] = Query(default=None),
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin)
):
    """
    Retourne tous les journaux d'activité du système.
    Réservé à l'administrateur.
    """
    query = db.query(Historique)

    if decision:
        query = query.filter(Historique.decision == decision)

    total = query.count()
    items = (
        query
        .order_by(Historique.created_at.desc())
        .offset(offset)
        .limit(limit)
        .all()
    )

    return {
        "total": total,
        "items": [
            {
                "id": str(item.id),
                "agent_id": str(item.agent_id),
                "type_operation": item.type_operation,
                "matiere": item.matiere,
                "decision": item.decision,
                "score": item.score,
                "created_at": item.created_at.isoformat()
            }
            for item in items
        ]
    }