# =============================================================
# config.py
# Chemin : MINFI-VERIFICATION/backend/app/config.py
# Rôle   : Charge et valide toutes les variables d'environnement
#          Utilisé dans toute l'application via Settings()
# Auteur : STEVE ULRICH FOTSEU — GI 2026
# =============================================================

from pydantic_settings import BaseSettings
from functools import lru_cache


class Settings(BaseSettings):
    """
    Classe de configuration de l'application.
    Les valeurs sont lues depuis le fichier .env automatiquement.
    """

    # --- Base de données ---
    DATABASE_URL: str = "postgresql://minfi_user:minfi_password@localhost:5432/minfi_db"

    # --- Sécurité JWT ---
    SECRET_KEY: str = "change_this_secret_key_in_production"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60

    # --- Modèle IA ---
    MODEL_PATH: str = "./model"
    LABEL_MAPPING_PATH: str = "./data/label_mapping.json"
    # Si True : utilise le mock (modèle fictif)
    # Si False : utilise le vrai XLM-RoBERTa
    USE_MOCK_MODEL: bool = True

    # --- Seuils de décision ---
    SEUIL_CONFORME: float = 0.70
    SEUIL_INCERTAIN: float = 0.50

    # --- Serveur ---
    HOST: str = "0.0.0.0"
    PORT: int = 8000
    DEBUG: bool = True

    class Config:
        env_file = ".env"
        case_sensitive = True


@lru_cache()
def get_settings() -> Settings:
    """
    Retourne une instance unique de Settings (singleton).
    Le décorateur @lru_cache évite de relire le fichier .env
    à chaque appel.
    """
    return Settings()