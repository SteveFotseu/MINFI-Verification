# =============================================================
# routes/auth.py
# Chemin : MINFI-VERIFICATION/backend/app/routes/auth.py
# Rôle   : Endpoints d'authentification
#          POST /auth/login  → connexion + token JWT
#          GET  /auth/me     → profil de l'utilisateur connecté
# Auteur : STEVE ULRICH FOTSEU — GI 2026
# =============================================================

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.security import verify_password, create_access_token, hash_password
from app.models.user import User
from app.schemas.user import LoginRequest, TokenResponse, UserResponse, UserCreate
from app.middleware.jwt_middleware import get_current_user
from app.config import get_settings
from datetime import timedelta
from typing import Union

settings = get_settings()
router = APIRouter(prefix="/auth", tags=["Authentification"])


def authenticate_user(login: str, password: str, db: Session):
    """
    Vérifie les identifiants et retourne l'utilisateur si valide.
    Retourne None si les identifiants sont incorrects.
    """
    user = db.query(User).filter(User.login == login).first()
    if not user:
        return None
    if not verify_password(password, user.password_hash):
        return None
    return user


@router.post("/login", response_model=TokenResponse)
def login(
    # Accepte DEUX formats :
    # 1. JSON  : {"login": "...", "password": "..."}  → depuis le frontend
    # 2. Form  : username=...&password=...            → depuis Swagger UI
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db)
):
    """
    Connexion d'un utilisateur.

    Depuis Swagger UI :
        username = votre login (ex: agent001)
        password = votre mot de passe (ex: agent123)

    Réponse si succès :
        {
            "access_token": "eyJhbGci...",
            "token_type": "bearer",
            "role": "agent",
            "nom": "Agent Test MINFI",
            "expires_in": 3600
        }
    """
    # Vérifier les identifiants
    # Note : OAuth2PasswordRequestForm utilise "username" au lieu de "login"
    user = authenticate_user(form_data.username, form_data.password, db)

    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Login ou mot de passe incorrect.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Compte désactivé. Contactez l'administrateur."
        )

    # Créer le token JWT
    access_token = create_access_token(
        data={"sub": user.login, "role": user.role},
        expires_delta=timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    )

    return TokenResponse(
        access_token=access_token,
        token_type="bearer",
        role=user.role,
        nom=user.nom,
        expires_in=settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60
    )


@router.post("/login/json", response_model=TokenResponse)
def login_json(
    request: LoginRequest,
    db: Session = Depends(get_db)
):
    """
    Connexion via JSON (pour le frontend Next.js).

    Corps de la requête :
        {"login": "agent001", "password": "agent123"}
    """
    user = authenticate_user(request.login, request.password, db)

    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Login ou mot de passe incorrect.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Compte désactivé."
        )

    access_token = create_access_token(
        data={"sub": user.login, "role": user.role},
        expires_delta=timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    )

    return TokenResponse(
        access_token=access_token,
        token_type="bearer",
        role=user.role,
        nom=user.nom,
        expires_in=settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60
    )


@router.get("/me", response_model=UserResponse)
def get_my_profile(current_user: User = Depends(get_current_user)):
    """
    Retourne le profil de l'utilisateur connecté.
    Nécessite un token JWT valide dans le header.
    """
    return current_user


@router.post("/create-user", response_model=UserResponse)
def create_user(
    user_data: UserCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Crée un nouvel utilisateur (admin seulement).
    """
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Réservé aux admins.")

    existing = db.query(User).filter(User.login == user_data.login).first()
    if existing:
        raise HTTPException(status_code=400, detail="Login déjà utilisé.")

    new_user = User(
        nom=user_data.nom,
        login=user_data.login,
        password_hash=hash_password(user_data.password),
        role=user_data.role,
        service=user_data.service,
        matricule=user_data.matricule
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return new_user