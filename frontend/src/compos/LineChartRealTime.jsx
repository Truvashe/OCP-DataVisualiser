import React, { useEffect, useRef, useState } from 'react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  LineElement,
  PointElement,
  LinearScale,
  CategoryScale,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import zoomPlugin from 'chartjs-plugin-zoom';

ChartJS.register(
  LineElement,
  PointElement,
  LinearScale,
  CategoryScale,
  Title,
  Tooltip,
  Legend,
  zoomPlugin
);

const LineChartRealtime = ({ unite, mesure, title, min = 0, max = 100 }) => {
  const chartRef = useRef(null);

  const fetchData = async () => {
    try {
      const res = await fetch(`http://127.0.0.1:8000/data?unite=${unite}&mesure=${mesure}`);
      const data = await res.json();

      const labels = data.map(d =>
        new Date(d.timestamp).toLocaleTimeString('fr-FR', {
          hour: '2-digit',
          minute: '2-digit',
        })
      );

      const valeurs = data.map(d => d.valeur);

      // Update chart directly without replacing it
      if (chartRef.current) {
        chartRef.current.data.labels = labels;
        chartRef.current.data.datasets[0].data = valeurs;
        chartRef.current.update('none'); // 'none' prevents resetting zoom/pan
      }
    } catch (err) {
      console.error('Erreur lors du fetch :', err);
    }
  };

//Ui stuff

  const panLeft = () => {
    const chart = chartRef.current;
    if (chart) {
      chart.pan({ x: 100 }); 
    }
  };

  const panRight = () => {
    const chart = chartRef.current;
    if (chart) {
      chart.pan({ x: -100 }); 
    }
  };

  const zoomin = () => {
    const chart = chartRef.current;
    if (chart) {
      chart.zoom(1.1); 
    }
  };

  const zoomout = () => {
    const chart = chartRef.current;
    if (chart) {
      chart.zoom(0.9); 
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, []);

  const initialData = {
    labels: [],
    datasets: [
      {
        label: title,
        data: [],
        fill: false,
        borderColor: 'rgb(75, 192, 192)',
        backgroundColor: 'rgba(75, 192, 192, 0.5)',
        tension: 0.3,
        pointRadius: 3,
        pointHoverRadius: 5,
      },
    ],
  };

  const options = {
    responsive: true,
    plugins: {
      legend: { position: 'top' },
      title: { display: true, text: title },
      tooltip: { mode: 'index', intersect: false },
      zoom: {
        zoom: {
          wheel: { enabled: true },
          pinch: { enabled: true },
          mode: 'x',
        },
        pan: { enabled: true, mode: 'x' },
      },
    },
    interaction: { mode: 'nearest', intersect: false },
    scales: {
      x: {
        title: { display: true, text: 'Time' },
        ticks: { maxRotation: 0, autoSkip: true },
        min: initialData.labels.length > 10 ? initialData.labels.length - 10 : 0,
        max: initialData.labels.length - 1,
      },
      y: {
        title: { display: true, text: unite },
      }
    }
  };

  return (
    <div className="w-full p-4 bg-white shadow rounded mb-6">
      <h3 className="text-xl font-semibold text-center mb-4">{title}</h3>
      <Line ref={chartRef} data={initialData} options={options} />
      <div className="CButtons">
        <div className="panButtons">
          <button onClick={panLeft}>←</button>
          <button onClick={panRight}>→</button>
        </div>
        <div className="ZommButtons">
          <button onClick={zoomin}>+</button>
          <button onClick={zoomout}>-</button>
        </div>
      </div>
    </div>
  );
};

export default LineChartRealtime;
