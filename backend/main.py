from fastapi import FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware
import json
import os

from RTJsimulator import demarrer_simulation

app = FastAPI()

# CORS pour React
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Charger les données du fichier JSON une seule fois au démarrage


@app.get("/data")
def get_data(unite: str = Query(...), mesure: str = Query(...)):

    if os.path.getsize("data.json") > 0:
        with open("data.json", "r") as f:
            full_data = json.load(f)
            print("live data")
    else:
        with open("data_og.json", "r") as f:
            full_data = json.load(f)
            print("og data")

    # Filtrer les données en fonction de l'unité et de la mesure demandées
    filtered = [
        {
            "timestamp": d["timestamp"],
            "valeur": d["valeur"]
        }
        for d in full_data
        if d["unite"] == unite and d["mesure"] == mesure
    ]
    return filtered
