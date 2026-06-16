# =============================================================
# jwt_middleware.py
# Chemin : MINFI-VERIFICATION/backend/app/middleware/jwt_middleware.py
# Rôle   : Middleware FastAPI qui vérifie le token JWT
#          sur chaque requête protégée.
#          Fournit aussi la dépendance get_current_user()
#          utilisée dans les routes.
# Auteur : STEVE ULRICH FOTSEU — GI 2026
# =============================================================

from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session
from app.core.security import decode_access_token
from app.core.database import get_db
from app.models.user import User

# Schème OAuth2 — indique à FastAPI où trouver le token
# tokenUrl = endpoint de connexion
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")


def get_current_user(
    token: str = Depends(oauth2_scheme),
    db: Session = Depends(get_db)
) -> User:
    """
    Dépendance FastAPI — Vérifie le token JWT et retourne
    l'utilisateur connecté.

    Utilisée dans les routes protégées :
        @router.get("/protected")
        def route(user: User = Depends(get_current_user)):
            ...

    Lève une exception HTTP 401 si :
        - Le token est absent
        - Le token est invalide ou expiré
        - L'utilisateur n'existe plus en base
    """
    # Créer l'exception 401 à lever si problème
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Token invalide ou expiré. Veuillez vous reconnecter.",
        headers={"WWW-Authenticate": "Bearer"},
    )

    # Décoder le token JWT
    payload = decode_access_token(token)
    if payload is None:
        raise credentials_exception

    # Extraire le login depuis le payload
    login: str = payload.get("sub")
    if login is None:
        raise credentials_exception

    # Vérifier que l'utilisateur existe en base
    user = db.query(User).filter(User.login == login).first()
    if user is None:
        raise credentials_exception

    # Vérifier que le compte est actif
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Compte désactivé. Contactez l'administrateur."
        )

    return user


def get_current_admin(
    current_user: User = Depends(get_current_user)
) -> User:
    """
    Dépendance FastAPI — Vérifie que l'utilisateur est admin.
    À utiliser sur les routes réservées à l'administration.

    Lève une exception HTTP 403 si l'utilisateur n'est pas admin.
    """
    if current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Accès réservé aux administrateurs."
        )
    return current_user