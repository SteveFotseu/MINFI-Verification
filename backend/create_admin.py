# =============================================================
# create_admin.py
# Chemin : MINFI-VERIFICATION/backend/create_admin.py
# Rôle   : Script à exécuter UNE SEULE FOIS pour créer
#          le premier compte administrateur en base.
# Usage  : python create_admin.py
# Auteur : STEVE ULRICH FOTSEU — GI 2026
# =============================================================

import sys
import os

# Ajouter le répertoire courant au path Python
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app.core.database import SessionLocal, create_tables

# ⚠️ IMPORTANT : importer les deux modèles AVANT create_tables()
# pour que SQLAlchemy connaisse toutes les tables
from app.models.user import User
from app.models.historique import Historique
from app.core.security import hash_password


def create_first_admin():
    """
    Crée le premier compte administrateur et un agent de test.
    À exécuter une seule fois après avoir configuré la base de données.
    """
    print("🔧 Création des comptes utilisateurs...")

    # Créer toutes les tables
    create_tables()

    db = SessionLocal()

    try:
        # ── Admin ────────────────────────────────────────────
        existing_admin = db.query(User).filter(
            User.role == "admin"
        ).first()

        if existing_admin:
            print(f"⚠️  Admin déjà existant : {existing_admin.login}")
        else:
            admin = User(
                nom="Administrateur MINFI",
                login="admin",
                password_hash=hash_password("admin123"),
                role="admin",
                service="Direction Générale du Budget",
                is_active=True
            )
            db.add(admin)
            db.commit()
            print("✅ Compte administrateur créé !")
            print("   Login    : admin")
            print("   Password : admin123")
            print("   ⚠️  CHANGEZ CE MOT DE PASSE EN PRODUCTION !")

        # ── Agent de test ────────────────────────────────────
        existing_agent = db.query(User).filter(
            User.login == "agent001"
        ).first()

        if existing_agent:
            print(f"⚠️  Agent déjà existant : {existing_agent.login}")
        else:
            agent = User(
                nom="Agent Test MINFI",
                login="agent001",
                password_hash=hash_password("agent123"),
                role="agent",
                service="Division Contrôle Budgétaire",
                matricule="MAT001",
                is_active=True
            )
            db.add(agent)
            db.commit()
            print("✅ Agent de test créé !")
            print("   Login    : agent001")
            print("   Password : agent123")

        print("")
        print("🎉 Base de données prête !")
        print("   Lance maintenant : uvicorn app.main:app --reload --port 8000")

    finally:
        db.close()


if __name__ == "__main__":
    create_first_admin()