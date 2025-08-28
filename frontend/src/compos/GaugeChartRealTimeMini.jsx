import React, { useEffect, useRef, useState } from 'react';
import { Chart, ArcElement, Tooltip } from 'chart.js';
import { Doughnut } from 'react-chartjs-2';

Chart.register(ArcElement, Tooltip);

const GaugeChartRealtimeMini = ({ unite, mesure, title, min = 0, max = 100, symbol }) => {
  const [valeur, setValeur] = useState(0);

  const fetchData = async () => {
    try {
      const res = await fetch(`http://127.0.0.1:8000/data?unite=${unite}&mesure=${mesure}`);
      const data = await res.json();
      if (data.length > 0) {
        const last = data[data.length - 1];
        setValeur(last.valeur);
      }
    } catch (err) {
      console.error('Erreur gauge:', err);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, []);

  // Normalized value for the gauge
  const percent = Math.min(Math.max((valeur - min) / (max - min), 0), 1);

  const data = {
    labels: ['Used', 'Remaining'],
    datasets: [
      {
        data: [percent, 1 - percent],
        backgroundColor: ['#00ff00', '#e0e0e0'],
        borderWidth: 0,
      },
    ],
  };

  const options = {
    rotation: -90,
    circumference: 180,
    cutout: '70%',
    plugins: {
      tooltip: { enabled: false },
      legend: {display: false},
      title: {
        display: true,
        text: mesure,
        font: {
          size: 10,
          weight: 'bold',
        },
        padding: {
          top:10,
          bottom: 5,
        },
        color: '#333',
      },
    },
  };

  return (
    <div className="w-full p-4 bg-white shadow rounded mb-2 text-center relative">
      <Doughnut data={data} options={options} />
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-xl font-bold">
        {valeur.toFixed(2)}
      </div>
    </div>
  );
};

export default GaugeChartRealtimeMini;
