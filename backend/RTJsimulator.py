import json
import time
import random
from datetime import datetime
import os
import shutil

# --- Paramètres de configuration ---
FICHIER_SOURCE = 'data_og.json'
FICHIER_LIVE = 'data.json' # Fichier de sortie pour ne pas modifier l'original
INTERVALLE_SECONDES = 0.01 # Intervalle entre chaque ajout de donnée

def preparer_modeles_simulation(fichier_source):
    """
    Analyse le fichier de données source pour créer des modèles de simulation.
    Pour chaque type de mesure, il détermine les valeurs minimales et maximales
    afin de générer des données simulées réalistes.
    """
    print(f"Analyse du fichier source '{fichier_source}' pour créer des modèles...")
    try:
        with open(fichier_source, 'r', encoding='utf-8') as f:
            donnees = json.load(f)
    except (FileNotFoundError, json.JSONDecodeError):
        print("Erreur: Fichier source introuvable ou invalide. Impossible de créer les modèles.")
        return []

    modeles = {}
    for enregistrement in donnees:
        # Créer une clé unique pour chaque couple (unité, mesure)
        cle = (enregistrement['unite'], enregistrement['mesure'])
        valeur = enregistrement['valeur']
        
        # Si c'est la première fois qu'on voit ce type de mesure, on initialise
        if cle not in modeles:
            modeles[cle] = {'min': valeur, 'max': valeur, 'compteur': 1}
        # Sinon, on met à jour les min/max
        else:
            modeles[cle]['min'] = min(modeles[cle]['min'], valeur)
            modeles[cle]['max'] = max(modeles[cle]['max'], valeur)
    
    # Transformer le dictionnaire en une liste simple pour random.choice
    liste_modeles = []
    for (unite, mesure), valeurs in modeles.items():
        liste_modeles.append({
            "unite": unite,
            "mesure": mesure,
            "min_val": valeurs['min'],
            "max_val": valeurs['max']
        })
    print(f"{len(liste_modeles)} modèles de données uniques ont été créés.")
    return liste_modeles

def ajouter_donnee_au_json(fichier, nouvelle_donnee):
    """
    Ajoute un nouvel enregistrement à un fichier JSON de manière efficace.
    Il déplace le curseur pour insérer la donnée avant le crochet fermant ']'.
    """
    # Convertir la nouvelle donnée en chaîne de caractères JSON
    donnee_str = json.dumps(nouvelle_donnee)
    
    # Obtenir la taille du fichier pour savoir où se positionner
    taille_fichier = os.path.getsize(fichier)
    
    with open(fichier, 'r+', encoding='utf-8') as f:
        # Se positionner juste avant le dernier caractère (qui devrait être ']')
        f.seek(taille_fichier - 1)
        
        # Vérifier si le fichier contient déjà des données
        if taille_fichier > 2: # Plus grand que '[]'
            # Ajouter une virgule avant d'insérer la nouvelle donnée
            f.write(f",{donnee_str}]")
        else:
            # Si le fichier est vide ou ne contient que '[]', on insère juste la donnée
            f.write(f"{donnee_str}]")

def cleanfile(fichier):
    with open(fichier, 'w') as f:
        print("FICHIER CLEANED")

def demarrer_simulation():
    """
    Fonction principale qui lance la simulation en continu.
    """

    cleanfile(FICHIER_LIVE)

    modeles = preparer_modeles_simulation(FICHIER_SOURCE)
    if not modeles:
        return

    # Créer une copie du fichier source pour commencer
    print(f"Création du fichier de simulation '{FICHIER_LIVE}' à partir de la source.")
    shutil.copy(FICHIER_SOURCE, FICHIER_LIVE)
    
    print("\nDémarrage de la simulation en temps réel. Appuyez sur CTRL+C pour arrêter.")
    
    try:
        while True:
            # 1. Choisir un type de mesure au hasard
            modele_choisi = random.choice(modeles)
            
            # 2. Simuler une nouvelle valeur réaliste
            valeur_simulee = random.uniform(modele_choisi['min_val'], modele_choisi['max_val'])
            
            # 3. Créer le nouvel enregistrement de donnée
            nouvelle_donnee = {
                "unite": modele_choisi['unite'],
                "mesure": modele_choisi['mesure'],
                "timestamp": datetime.now().isoformat(),
                "valeur": round(valeur_simulee, 2)
            }
            
            # 4. Ajouter la donnée au fichier JSON
            ajouter_donnee_au_json(FICHIER_LIVE, nouvelle_donnee)
            
            print(f"  -> Ajouté: {nouvelle_donnee['unite']} / {nouvelle_donnee['mesure']} = {nouvelle_donnee['valeur']:.2f} / TIME = {nouvelle_donnee['timestamp']}")
            
            # 5. Attendre l'intervalle défini
            time.sleep(INTERVALLE_SECONDES)

    except KeyboardInterrupt:
        cleanfile(FICHIER_LIVE)
        print("\nSimulation arrêtée par l'utilisateur.")
    except Exception as e:
        print(f"\nUne erreur est survenue: {e}")

if __name__ == "__main__":
    demarrer_simulation()