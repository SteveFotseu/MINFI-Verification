# =============================================================
# main.py
# Chemin : MINFI-VERIFICATION/backend/app/main.py
# Rôle   : Point d'entrée de l'API FastAPI.
#          Configure l'application, enregistre les routes,
#          crée les tables au démarrage.
# Auteur : STEVE ULRICH FOTSEU — GI 2026
# =============================================================

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.database import create_tables
from app.routes.auth import router as auth_router
from app.routes.verification import router as verification_router
from app.routes.historique import router as historique_router
from app.routes.historique import admin_router
from app.config import get_settings

settings = get_settings()

# ─── CRÉATION DE L'APPLICATION ────────────────────────────────

app = FastAPI(
    title="API MINFI — Vérification automatique des imputations budgétaires",
    description=(
        "Système basé sur XLM-RoBERTa pour la vérification automatique "
        "de la conformité matières-natures économiques au MINFI. "
        "Développé par STEVE ULRICH FOTSEU — GI 2026 — ENSPY."
    ),
    version="1.0.0",
    docs_url="/docs",       # Interface Swagger UI
    redoc_url="/redoc",     # Interface ReDoc
)

# ─── CORS (Cross-Origin Resource Sharing) ────────────────────
# Permet au frontend Next.js (port 3000) de communiquer avec l'API (port 8000)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",   # Frontend en développement
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── ÉVÉNEMENTS DE DÉMARRAGE ──────────────────────────────────

@app.on_event("startup")
def on_startup():
    """
    Exécuté au démarrage de l'API.
    Crée les tables PostgreSQL si elles n'existent pas.
    """
    print("🚀 Démarrage de l'API MINFI...")
    create_tables()
    print("✅ Tables PostgreSQL créées/vérifiées")
    print(f"   Mode modèle : {'MOCK' if settings.USE_MOCK_MODEL else 'RÉEL'}")
    print(f"   Seuil CONFORME  : {settings.SEUIL_CONFORME * 100:.0f}%")
    print(f"   Seuil INCERTAIN : {settings.SEUIL_INCERTAIN * 100:.0f}%")
    print("✅ API prête sur http://localhost:8000")
    print("📚 Documentation : http://localhost:8000/docs")

# ─── ROUTES ───────────────────────────────────────────────────

app.include_router(auth_router)
app.include_router(verification_router)
app.include_router(historique_router)
app.include_router(admin_router)

# ─── ENDPOINT DE SANTÉ ────────────────────────────────────────

@app.get("/health", tags=["Santé"])
def health_check():
    """
    Vérifie que l'API est opérationnelle.
    Utilisé par Docker pour vérifier l'état du container.

    Réponse : {"status": "ok", "version": "1.0.0"}
    """
    return {
        "status": "ok",
        "version": "1.0.0",
        "mode_modele": "mock" if settings.USE_MOCK_MODEL else "réel",
        "message": "API MINFI opérationnelle"
    }


@app.get("/", tags=["Accueil"])
def root():
    """Page d'accueil de l'API."""
    return {
        "message": "Bienvenue sur l'API de vérification MINFI",
        "documentation": "http://localhost:8000/docs",
        "version": "1.0.0"
    }