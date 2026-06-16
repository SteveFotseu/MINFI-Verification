# =============================================================
# Dockerfile
# Chemin : MINFI-VERIFICATION/backend/Dockerfile
# Rôle   : Construit l'image Docker du backend FastAPI
# Auteur : STEVE ULRICH FOTSEU — GI 2026
# =============================================================

# Image de base Python légère
FROM python:3.11-slim

# Dossier de travail dans le container
WORKDIR /app

# Copier les dépendances en premier (optimise le cache Docker)
COPY requirements.txt .

# Installer les dépendances
RUN pip install --no-cache-dir -r requirements.txt

# Copier tout le code source
COPY . .

# Exposer le port 8000
EXPOSE 8000

# Commande de démarrage
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000", "--reload"]