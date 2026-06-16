# =============================================================
# security.py
# Chemin : MINFI-VERIFICATION/backend/app/core/security.py
# Rôle   : Gère tout ce qui concerne la sécurité :
#          - Hachage des mots de passe (bcrypt)
#          - Création des tokens JWT
#          - Vérification des tokens JWT
# Auteur : STEVE ULRICH FOTSEU — GI 2026
# =============================================================

from datetime import datetime, timedelta
from typing import Optional
from jose import JWTError, jwt
from passlib.context import CryptContext
from app.config import get_settings

settings = get_settings()

# Contexte de hachage — utilise bcrypt
# bcrypt est l'algorithme recommandé pour les mots de passe
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


def hash_password(password: str) -> str:
    """
    Transforme un mot de passe en clair en hash bcrypt.
    Le hash est stocké en base de données — jamais le mot de passe.

    Exemple :
        hash_password("monMotDePasse123")
        → "$2b$12$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW"
    """
    return pwd_context.hash(password)


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """
    Compare un mot de passe en clair avec son hash stocké.
    Retourne True si le mot de passe est correct.

    Exemple :
        verify_password("monMotDePasse123", hash_stocké_en_bd)
        → True ou False
    """
    return pwd_context.verify(plain_password, hashed_password)


def create_access_token(
    data: dict,
    expires_delta: Optional[timedelta] = None
) -> str:
    """
    Crée un token JWT signé contenant les informations
    de l'utilisateur.

    Paramètres :
        data          : dictionnaire à encoder dans le token
                        Ex: {"sub": "agent123", "role": "agent"}
        expires_delta : durée de validité du token
                        Par défaut : ACCESS_TOKEN_EXPIRE_MINUTES

    Retourne :
        str : le token JWT encodé (ex: "eyJhbGci...")
    """
    to_encode = data.copy()

    # Calcul de la date d'expiration
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(
            minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES
        )

    # Ajout de la date d'expiration dans le payload
    to_encode.update({"exp": expire})

    # Encodage et signature du token
    encoded_jwt = jwt.encode(
        to_encode,
        settings.SECRET_KEY,
        algorithm=settings.ALGORITHM
    )
    return encoded_jwt


def decode_access_token(token: str) -> Optional[dict]:
    """
    Décode et vérifie un token JWT.

    Retourne :
        dict  : le payload du token si valide
                Ex: {"sub": "agent123", "role": "agent", "exp": ...}
        None  : si le token est invalide ou expiré
    """
    try:
        payload = jwt.decode(
            token,
            settings.SECRET_KEY,
            algorithms=[settings.ALGORITHM]
        )
        return payload
    except JWTError:
        return None