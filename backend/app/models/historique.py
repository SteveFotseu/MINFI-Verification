# =============================================================
# historique.py (modèle SQLAlchemy)
# Chemin : MINFI-VERIFICATION/backend/app/models/historique.py
# Rôle   : Définit la table "historique" en base de données
#          Stocke chaque vérification effectuée pour traçabilité
# Auteur : STEVE ULRICH FOTSEU — GI 2026
# =============================================================

import uuid
from datetime import datetime
from sqlalchemy import Column, String, Float, DateTime, ForeignKey, Text
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.orm import relationship
from app.core.database import Base


class Historique(Base):
    """
    Table de l'historique des vérifications.
    Chaque vérification effectuée par un agent est enregistrée ici.
    Assure la traçabilité complète du contrôle budgétaire.
    """

    __tablename__ = "historique"

    # Identifiant unique de la vérification
    id = Column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
        index=True
    )

    # Référence vers l'agent qui a effectué la vérification
    agent_id = Column(
        UUID(as_uuid=True),
        ForeignKey("users.id"),
        nullable=False,
        index=True
    )

    # Type de vérification
    # "suggestion" (Cas 1) ou "verification" (Cas 2)
    type_operation = Column(String(20), nullable=False)

    # La matière budgétaire saisie par l'agent
    # Ex : "Achat de rames de papier A4 80g"
    matiere = Column(Text, nullable=False)

    # La nature économique choisie par l'agent (Cas 2 uniquement)
    # Ex : "Achats de fournitures (360140)"
    nature_economique_choisie = Column(String(255), nullable=True)

    # La décision retournée par le système
    # "CONFORME", "INCERTAIN", "NON CONFORME" ou "SUGGESTION"
    decision = Column(String(20), nullable=False)

    # Le score de probabilité (entre 0 et 1)
    score = Column(Float, nullable=True)

    # Le Top 3 des natures économiques suggérées
    # Stocké en JSON : [{"code": "360140", "libelle": "...", "score": 0.87}]
    top3 = Column(JSONB, nullable=True)

    # Date et heure de la vérification
    created_at = Column(DateTime, default=datetime.utcnow, index=True)

    # Relation vers l'utilisateur
    agent = relationship("User", back_populates="historique")

    def __repr__(self):
        return (
            f"<Historique "
            f"agent={self.agent_id} "
            f"decision={self.decision} "
            f"date={self.created_at}>"
        )