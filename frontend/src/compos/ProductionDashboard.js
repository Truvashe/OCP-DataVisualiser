import React, { useState, useEffect } from 'react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';

// Enregistrer les composants de Chart.js
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

const ProductionDashboard = () => {
  // State pour stocker les données du graphique
  const [chartData, setChartData] = useState({
    datasets: [],
  });
  // State pour stocker les options du graphique
  const [chartOptions, setChartOptions] = useState({});
  // State pour gérer l'état de chargement des données
  const [isLoading, setIsLoading] = useState(true);
  // State pour stocker les erreurs éventuelles
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Effectuer la requête HTTP vers votre API FastAPI
        const response = await fetch('http://127.0.0.1:8000/data');
        // Vérifier si la réponse est OK (statut 200-299)
        if (!response.ok) {
          throw new Error(`Erreur HTTP: ${response.status}`);
        }
        // Parser la réponse JSON
        const data = await response.json();

        // Extraction des labels (timestamps) et des données des différentes métriques
        const timestamps = data.map(item => new Date(item.timestamp).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }));
        const prodDAPData = data.map(item => item.prod_DAP_tph);
        const debitH3PO4Data = data.map(item => item.debit_H3PO4_tph);
        const debitNH3Data = data.map(item => item.debit_NH3_tph);
        const tempNeutralisationData = data.map(item => item.temp_neutralisation_C);
        const humiditeDAPData = data.map(item => item.humidite_DAP_pct);
        const granulometrieOKData = data.map(item => item.granulometrie_OK_pct);
        const heuresFonctionnementData = data.map(item => item.heures_fonctionnement);


        // Mise à jour de l'état des données du graphique
        setChartData({
          labels: timestamps,
          datasets: [
            {
              label: 'Production DAP (t/h)',
              data: prodDAPData,
              borderColor: 'rgb(75, 192, 192)',
              backgroundColor: 'rgba(75, 192, 192, 0.5)',
              tension: 0.4,
            },
            {
              label: 'Débit H3PO4 (t/h)',
              data: debitH3PO4Data,
              borderColor: 'rgb(255, 99, 132)',
              backgroundColor: 'rgba(255, 99, 132, 0.5)',
              tension: 0.4,
            },
            {
              label: 'Débit NH3 (t/h)',
              data: debitNH3Data,
              borderColor: 'rgb(53, 162, 235)',
              backgroundColor: 'rgba(53, 162, 235, 0.5)',
              tension: 0.4,
            },
            {
              label: 'Température Neutralisation (°C)',
              data: tempNeutralisationData,
              borderColor: 'rgb(255, 205, 86)',
              backgroundColor: 'rgba(255, 205, 86, 0.5)',
              tension: 0.4,
            },
            {
                label: 'Humidité DAP (%)',
                data: humiditeDAPData,
                borderColor: 'rgb(153, 102, 255)',
                backgroundColor: 'rgba(153, 102, 255, 0.5)',
                tension: 0.4,
            },
            {
                label: 'Granulométrie OK (%)',
                data: granulometrieOKData,
                borderColor: 'rgb(255, 159, 64)',
                backgroundColor: 'rgba(255, 159, 64, 0.5)',
                tension: 0.4,
            },
            {
                label: 'Heures de Fonctionnement',
                data: heuresFonctionnementData,
                borderColor: 'rgb(201, 203, 207)',
                backgroundColor: 'rgba(201, 203, 207, 0.5)',
                tension: 0.4,
                // Utilisez un axe Y différent si les unités sont très différentes
                yAxisID: 'y1', // Définir un ID pour un second axe Y
            },
          ],
        });

        // Configuration des options du graphique
        setChartOptions({
          responsive: true,
          plugins: {
            legend: {
              position: 'top',
            },
            title: {
              display: true,
              text: 'Données de production DAP en temps réel',
            },
          },
          scales: {
            y: {
              beginAtZero: true,
              title: {
                display: true,
                text: 'Valeur',
              },
            },
            y1: { // Définition du second axe Y pour "Heures de Fonctionnement"
                type: 'linear',
                display: true,
                position: 'right', // Positionner à droite
                grid: {
                    drawOnChartArea: false, // Ne pas dessiner les lignes de grille pour cet axe
                },
                title: {
                    display: true,
                    text: 'Heures',
                },
                min: 0,
                max: 24 // Adapter la valeur max si nécessaire
            },
            x: {
              title: {
                display: true,
                text: 'Heure',
              },
            },
          },
        });
      } catch (error) {
        // Gérer les erreurs de la requête
        setError(error);
        console.error("Erreur lors de la récupération des données:", error);
      } finally {
        // Quoi qu'il arrive, mettre fin à l'état de chargement
        setIsLoading(false);
      }
    };

    fetchData();
  }, []); // Le tableau vide [] assure que useEffect ne s'exécute qu'une fois au montage du composant

  // Afficher un message de chargement tant que les données ne sont pas prêtes
  if (isLoading) {
    return <div className="p-4 text-center">Chargement des données... 📊</div>;
  }

  // Afficher un message d'erreur si une erreur s'est produite
  if (error) {
    return <div className="p-4 text-center text-red-500">Erreur: {error.message}. Veuillez vous assurer que votre serveur FastAPI est en cours d'exécution à http://127.0.0.1:8000.</div>;
  }

  // Rendu du graphique une fois les données chargées
  return (
    <div className="container mx-auto p-4 bg-white shadow-lg rounded-lg max-w-4xl mt-8">
      <h2 className="text-2xl font-bold text-center mb-6 text-gray-800">Tableau de Bord de Production JFC1</h2>
      {chartData.datasets.length > 0 ? (
        <Line data={chartData} options={chartOptions} />
      ) : (
        <p className="text-center text-gray-600">Aucune donnée disponible pour l'affichage du graphique.</p>
      )}
    </div>
  );
};

export default ProductionDashboard;
