# =============================================================
# classifier.py
# Chemin : MINFI-VERIFICATION/backend/app/services/classifier.py
# Rôle   : Gère la classification des matières budgétaires.
#          DEUX MODES :
#          - Mode MOCK    : simule XLM-RoBERTa (maintenant)
#          - Mode RÉEL    : utilise le vrai modèle (plus tard)
#          Le mode est contrôlé par USE_MOCK_MODEL dans .env
# Auteur : STEVE ULRICH FOTSEU — GI 2026
# =============================================================

import json
import random
import os
from typing import List, Dict
from app.config import get_settings

settings = get_settings()


class MockClassifier:
    """
    ═══════════════════════════════════════════════════════════
    MODÈLE FICTIF — À REMPLACER par le vrai XLM-RoBERTa
    ═══════════════════════════════════════════════════════════
    Ce classifier simule exactement le comportement du vrai modèle.
    Il retourne des probabilités aléatoires sur 1072 classes.

    QUAND LE VRAI MODÈLE ARRIVE :
    → Remplacer cette classe par RealClassifier ci-dessous
    → Changer USE_MOCK_MODEL=false dans .env
    → C'est tout !
    ═══════════════════════════════════════════════════════════
    """

    def __init__(self):
        """Charge le label_mapping.json au démarrage."""
        self.label_mapping = self._load_label_mapping()
        self.num_classes = len(self.label_mapping)
        print(f"✅ Mock Classifier chargé — {self.num_classes} classes")

    def _load_label_mapping(self) -> Dict[str, str]:
        """
        Charge le fichier label_mapping.json.
        Retourne un dictionnaire : {"0": "Libellé NE (code)", ...}
        """
        path = settings.LABEL_MAPPING_PATH
        if os.path.exists(path):
            with open(path, "r", encoding="utf-8") as f:
                return json.load(f)
        else:
            # Si le fichier n'existe pas encore, on crée un mapping fictif
            print(f"⚠️  label_mapping.json non trouvé à {path}")
            print("   Utilisation d'un mapping fictif pour le développement")
            return self._create_mock_mapping()

    def _create_mock_mapping(self) -> Dict[str, str]:
        """
        Crée un mapping fictif de 1072 classes pour le développement.
        Sera remplacé par le vrai label_mapping.json plus tard.
        """
        natures_fictives = [
            "Achats de fournitures et petit entretien de bureau (360140)",
            "Carburants et lubrifiants (612110)",
            "Salaires de base du personnel permanent (266110)",
            "Frais de mission et de déplacement (700120)",
            "Entretien et réparation des bâtiments (612210)",
            "Acquisition de matériel informatique (270140)",
            "Eau et électricité (612130)",
            "Location de matériel et mobilier (612310)",
            "Impression et reproduction (612410)",
            "Téléphone et télécommunications (612120)",
        ]
        mapping = {}
        for i in range(1072):
            if i < len(natures_fictives):
                mapping[str(i)] = natures_fictives[i]
            else:
                mapping[str(i)] = f"Nature économique fictive {i:04d} ({300000 + i})"
        return mapping

    def predict(self, matiere: str) -> List[float]:
        """
        ═══════════════════════════════════════════════════
        POINT D'ENTRÉE PRINCIPAL — Interface commune
        avec le vrai modèle
        ═══════════════════════════════════════════════════
        Simule la prédiction XLM-RoBERTa.
        Retourne une liste de 1072 probabilités (somme ≈ 1).

        Paramètre :
            matiere : str — le libellé de la matière budgétaire

        Retourne :
            List[float] — probabilités pour chacune des 1072 classes
        """
        # Génération de probabilités aléatoires
        # En production : remplacé par le vrai XLM-RoBERTa
        raw = [random.random() for _ in range(self.num_classes)]

        # Normalisation SoftMax pour que la somme = 1
        import math
        exp_vals = [math.exp(x) for x in raw]
        total = sum(exp_vals)
        probas = [e / total for e in exp_vals]

        return probas

    def get_label(self, index: int) -> str:
        """Retourne le libellé NBE d'un indice."""
        return self.label_mapping.get(str(index), f"Inconnu ({index})")

    def get_code(self, index: int) -> str:
        """Extrait le code à 6 chiffres du libellé."""
        label = self.get_label(index)
        # Le code est entre parenthèses : "Libellé (360140)"
        if "(" in label and ")" in label:
            return label.split("(")[-1].replace(")", "").strip()
        return str(index)

    def get_libelle_sans_code(self, index: int) -> str:
        """Retourne le libellé sans le code entre parenthèses."""
        label = self.get_label(index)
        if "(" in label:
            return label.split("(")[0].strip()
        return label


class RealClassifier:
    """
    ═══════════════════════════════════════════════════════════
    VRAI MODÈLE XLM-RoBERTa — Activé quand USE_MOCK_MODEL=false
    ═══════════════════════════════════════════════════════════
    Ce classifier utilise le vrai modèle fine-tuné sur la NBE 2019.

    POUR ACTIVER :
    1. Placer model.safetensors dans backend/model/
    2. Placer label_mapping.json dans backend/data/
    3. Mettre USE_MOCK_MODEL=false dans .env
    4. Redémarrer l'API
    ═══════════════════════════════════════════════════════════
    """

    def __init__(self):
        """Charge le vrai modèle XLM-RoBERTa depuis le disque."""
        from transformers import (
            AutoTokenizer,
            XLMRobertaForSequenceClassification
        )
        import torch

        model_path = settings.MODEL_PATH

        print(f"🔄 Chargement du modèle depuis {model_path}...")

        # Chargement du tokeniseur
        self.tokenizer = AutoTokenizer.from_pretrained(model_path)

        # Chargement du modèle
        self.model = XLMRobertaForSequenceClassification.from_pretrained(
            model_path
        )

        # Utilisation du GPU si disponible
        self.device = "cuda" if torch.cuda.is_available() else "cpu"
        self.model.to(self.device)
        self.model.eval()  # Mode évaluation (désactive le dropout)

        # Chargement du label_mapping
        self.label_mapping = self._load_label_mapping()
        self.num_classes = len(self.label_mapping)

        print(f"✅ Vrai modèle chargé sur {self.device}")
        print(f"   {self.num_classes} classes de natures économiques")

    def _load_label_mapping(self) -> Dict[str, str]:
        with open(settings.LABEL_MAPPING_PATH, "r", encoding="utf-8") as f:
            return json.load(f)

    def predict(self, matiere: str) -> List[float]:
        """
        Prédiction avec le vrai XLM-RoBERTa.
        Interface IDENTIQUE au MockClassifier — seul l'intérieur change.
        """
        import torch

        # Tokenisation
        inputs = self.tokenizer(
            matiere,
            return_tensors="pt",
            max_length=128,
            truncation=True,
            padding=True
        )

        # Déplacement sur GPU/CPU
        inputs = {k: v.to(self.device) for k, v in inputs.items()}

        # Inférence (sans calcul de gradient — plus rapide)
        with torch.no_grad():
            outputs = self.model(**inputs)

        # SoftMax pour obtenir des probabilités
        probas = torch.softmax(outputs.logits, dim=1)
        return probas[0].cpu().numpy().tolist()

    def get_label(self, index: int) -> str:
        return self.label_mapping.get(str(index), f"Inconnu ({index})")

    def get_code(self, index: int) -> str:
        label = self.get_label(index)
        if "(" in label and ")" in label:
            return label.split("(")[-1].replace(")", "").strip()
        return str(index)

    def get_libelle_sans_code(self, index: int) -> str:
        label = self.get_label(index)
        if "(" in label:
            return label.split("(")[0].strip()
        return label


def get_classifier():
    """
    Factory — Retourne le bon classifier selon la configuration.
    Si USE_MOCK_MODEL=true  → MockClassifier
    Si USE_MOCK_MODEL=false → RealClassifier (vrai XLM-RoBERTa)
    """
    if settings.USE_MOCK_MODEL:
        return MockClassifier()
    else:
        return RealClassifier()


# Instance globale — chargée une seule fois au démarrage
classifier = get_classifier()