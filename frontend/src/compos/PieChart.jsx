import React, { useState, useEffect } from 'react';
import { Pie } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend
} from 'chart.js';

ChartJS.register(ArcElement, Tooltip, Legend);

const PieChart = ({ unite, mesure, title }) => {
  const [concentration, setConcentration] = useState(null);

  const fetchData = async () => {
    try {
        const res = await fetch(`http://127.0.0.1:8000/data?unite=${unite}&mesure=${mesure}`);
        const data = await res.json();
      if (data.length > 0) {
        setConcentration(data[data.length - 1].valeur);
      }
    } catch (err) {
      console.error('Erreur fetch pie chart:', err);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, []);

  const chartData = {
    labels: ['Solides (%)', 'Liquide (%)'],
    datasets: [
      {
        data: concentration !== null ? [concentration, 100 - concentration] : [0, 100],
        backgroundColor: ['#4ade80', '#60a5fa'],
        borderWidth: 1
      }
    ]
  };

  return (
    <div className="pie-chart-wrapper">
      <h3 className="text-xl font-semibold text-center mb-4">{title}</h3>
      <Pie data={chartData} />
    </div>
  );
};

export default PieChart;
