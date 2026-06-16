# =============================================================
# decision_engine.py
# Chemin : MINFI-VERIFICATION/backend/app/services/decision_engine.py
# Rôle   : Applique les seuils de décision sur les probabilités
#          retournées par le Classifier.
#          Gère les deux cas d'utilisation :
#          - Cas 1 : Suggestion (Top 3)
#          - Cas 2 : Vérification de conformité
# Auteur : STEVE ULRICH FOTSEU — GI 2026
# =============================================================

from typing import List, Dict, Optional
from app.config import get_settings
from app.services.classifier import classifier

settings = get_settings()


class DecisionEngine:
    """
    Moteur de décision du système de vérification MINFI.

    Attributs configurables via .env :
        seuil_conforme  : float — score minimum pour CONFORME (défaut 0.70)
        seuil_incertain : float — score minimum pour INCERTAIN (défaut 0.50)
    """

    def __init__(self):
        self.seuil_conforme  = settings.SEUIL_CONFORME   # 0.70
        self.seuil_incertain = settings.SEUIL_INCERTAIN  # 0.50

    # ─── CAS 1 : SUGGESTION ────────────────────────────────────

    def suggerer(self, matiere: str) -> Dict:
        """
        Cas 1 — L'agent entre seulement la matière.
        Retourne le Top 3 des natures économiques les plus probables.

        Paramètre :
            matiere : str — le libellé saisi par l'agent

        Retourne :
            dict avec matiere, top3, message
        """
        # Obtenir les probabilités du Classifier
        probas = classifier.predict(matiere)

        # Construire le Top 3
        top3 = self._get_top3(probas)

        return {
            "matiere": matiere,
            "top3": top3,
            "message": "Voici les 3 natures économiques les plus probables"
        }

    # ─── CAS 2 : VÉRIFICATION DE CONFORMITÉ ────────────────────

    def verifier(self, matiere: str, nature_economique_choisie: str) -> Dict:
        """
        Cas 2 — L'agent entre la matière ET la nature économique qu'il a choisie.
        Le système vérifie si cette nature est conforme à la matière.

        Paramètre :
            matiere                  : str — libellé de la matière
            nature_economique_choisie: str — nature choisie par l'agent

        Retourne :
            dict avec decision, score, et Top 3 si non conforme
        """
        # Obtenir les probabilités du Classifier
        probas = classifier.predict(matiere)

        # Trouver le score de la nature choisie par l'agent
        score_nature_choisie = self._get_score_nature(
            probas, nature_economique_choisie
        )

        # Appliquer les seuils de décision
        if score_nature_choisie >= self.seuil_conforme:
            # ✅ CONFORME
            return {
                "matiere": matiere,
                "nature_economique_choisie": nature_economique_choisie,
                "decision": "CONFORME",
                "score": score_nature_choisie,
                "pourcentage": f"{score_nature_choisie * 100:.2f}%",
                "message": (
                    "La matière correspond bien à la nature économique "
                    "choisie avec une haute confiance."
                ),
                "top3": None  # Pas de suggestion — c'est correct
            }

        elif score_nature_choisie >= self.seuil_incertain:
            # ⚠️ INCERTAIN
            return {
                "matiere": matiere,
                "nature_economique_choisie": nature_economique_choisie,
                "decision": "INCERTAIN",
                "score": score_nature_choisie,
                "pourcentage": f"{score_nature_choisie * 100:.2f}%",
                "message": (
                    "Correspondance probable mais incertaine. "
                    "Une vérification humaine est recommandée."
                ),
                "top3": self._get_top3(probas)  # Proposer alternatives
            }

        else:
            # ❌ NON CONFORME
            return {
                "matiere": matiere,
                "nature_economique_choisie": nature_economique_choisie,
                "decision": "NON CONFORME",
                "score": score_nature_choisie,
                "pourcentage": f"{score_nature_choisie * 100:.2f}%",
                "message": (
                    "La matière ne correspond pas à la nature économique "
                    "choisie. Veuillez corriger l'imputation."
                ),
                "top3": self._get_top3(probas)  # Proposer les bonnes natures
            }

    # ─── MÉTHODES UTILITAIRES PRIVÉES ──────────────────────────

    def _get_top3(self, probas: List[float]) -> List[Dict]:
        """
        Extrait les 3 natures économiques avec les probabilités
        les plus élevées parmi les 1072 classes.

        Retourne :
            liste de 3 dicts :
            [{"rang": 1, "code": "360140", "libelle": "...", "score": 0.87, "pourcentage": "87.00%"}]
        """
        # Associer chaque indice à sa probabilité
        indexed_probas = list(enumerate(probas))

        # Trier par probabilité décroissante
        sorted_probas = sorted(
            indexed_probas,
            key=lambda x: x[1],
            reverse=True
        )

        # Prendre les 3 premiers
        top3 = []
        for rang, (index, score) in enumerate(sorted_probas[:3], start=1):
            top3.append({
                "rang": rang,
                "code": classifier.get_code(index),
                "libelle": classifier.get_libelle_sans_code(index),
                "score": round(score, 4),
                "pourcentage": f"{score * 100:.2f}%"
            })

        return top3

    def _get_score_nature(
        self,
        probas: List[float],
        nature_choisie: str
    ) -> float:
        """
        Trouve le score de la nature économique choisie par l'agent.

        Cherche dans le label_mapping l'indice correspondant
        à la nature choisie, puis retourne sa probabilité.

        Si la nature n'est pas trouvée, retourne 0.0.
        """
        # Parcourir le label_mapping pour trouver l'indice
        for index_str, label in classifier.label_mapping.items():
            # Comparaison insensible à la casse
            if nature_choisie.lower() in label.lower():
                index = int(index_str)
                if index < len(probas):
                    return probas[index]

        # Nature non trouvée dans le mapping
        return 0.0


# Instance globale
decision_engine = DecisionEngine()