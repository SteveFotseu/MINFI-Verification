# =============================================================
# database.py
# Chemin : MINFI-VERIFICATION/backend/app/core/database.py
# Rôle   : Configure la connexion à PostgreSQL via SQLAlchemy
#          Fournit la session de base de données à tous les
#          routes et services qui en ont besoin
# Auteur : STEVE ULRICH FOTSEU — GI 2026
# =============================================================

from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from app.config import get_settings

settings = get_settings()

# Création du moteur SQLAlchemy
# pool_pre_ping=True vérifie que la connexion est active
# avant chaque requête (évite les connexions mortes)
engine = create_engine(
    settings.DATABASE_URL,
    pool_pre_ping=True,
    echo=settings.DEBUG  # Affiche les requêtes SQL en mode debug
)

# Fabrique de sessions
# autocommit=False : on gère les transactions manuellement
# autoflush=False  : on contrôle quand les données sont envoyées
SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine
)

# Classe de base pour tous les modèles SQLAlchemy
Base = declarative_base()


def get_db():
    """
    Générateur de session de base de données.
    Utilisé comme dépendance dans les routes FastAPI.

    Usage dans une route :
        @router.get("/exemple")
        def ma_route(db: Session = Depends(get_db)):
            ...

    La session est automatiquement fermée après la requête
    grâce au bloc try/finally.
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def create_tables():
    """
    Crée toutes les tables en base de données si elles
    n'existent pas encore.
    Appelée au démarrage de l'application dans main.py.
    """
    Base.metadata.create_all(bind=engine)