# =============================================================
# user.py (modèle SQLAlchemy)
# Chemin : MINFI-VERIFICATION/backend/app/models/user.py
# Rôle   : Définit la table "users" en base de données
#          Chaque instance = une ligne dans la table
# Auteur : STEVE ULRICH FOTSEU — GI 2026
# =============================================================

import uuid
from datetime import datetime
from sqlalchemy import Column, String, Boolean, DateTime
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from app.core.database import Base


class User(Base):
    """
    Table des utilisateurs du système MINFI.
    Contient les agents de contrôle et les administrateurs.
    """

    __tablename__ = "users"

    # Identifiant unique généré automatiquement
    id = Column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
        index=True
    )

    # Nom complet de l'agent
    nom = Column(String(100), nullable=False)

    # Login unique — utilisé pour se connecter
    login = Column(String(50), unique=True, nullable=False, index=True)

    # Mot de passe hashé avec bcrypt — jamais en clair
    password_hash = Column(String(255), nullable=False)

    # Rôle : "agent" ou "admin"
    role = Column(String(20), nullable=False, default="agent")

    # Service d'appartenance (pour les agents)
    # Ex : "Division du Contrôle Budgétaire"
    service = Column(String(150), nullable=True)

    # Matricule fonctionnaire
    matricule = Column(String(50), nullable=True)

    # Compte actif ou désactivé
    is_active = Column(Boolean, default=True)

    # Date de création du compte
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relation avec l'historique
    # Un utilisateur peut avoir plusieurs vérifications
    historique = relationship("Historique", back_populates="agent")

    def __repr__(self):
        return f"<User login={self.login} role={self.role}>"