import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler,
  RadialLinearScale
} from 'chart.js';
import { Line, Bar, Radar } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  RadialLinearScale,
  Title,
  Tooltip,
  Legend,
  Filler
);

export function StudyTimeChart({ data }) {
  const chartData = {
    labels: data ? data.map(d => d.day) : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [
      {
        label: 'Study Hours',
        data: data ? data.map(d => d.hours) : [1.5, 2.2, 1.0, 2.8, 3.0, 2.5, 3.2],
        backgroundColor: 'rgba(99, 102, 241, 0.85)',
        hoverBackgroundColor: 'rgba(79, 70, 229, 1)',
        borderRadius: 8,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (context) => ` ${context.parsed.y} hours logged`
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: { color: '#f1f5f9' },
        ticks: { font: { size: 11 }, color: '#64748b' }
      },
      x: {
        grid: { display: false },
        ticks: { font: { size: 11 }, color: '#64748b' }
      }
    }
  };

  return (
    <div className="h-64 w-full">
      <Bar data={chartData} options={options} />
    </div>
  );
}

export function QuizScoreTrendChart({ attempts }) {
  const chartData = {
    labels: attempts && attempts.length > 0 ? attempts.map(a => a.date) : ['Quiz 1', 'Quiz 2', 'Quiz 3', 'Quiz 4'],
    datasets: [
      {
        label: 'Quiz Score (%)',
        data: attempts && attempts.length > 0 ? attempts.map(a => a.score) : [60, 75, 80, 88],
        borderColor: '#10b981',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        tension: 0.35,
        fill: true,
        pointBackgroundColor: '#10b981',
        pointRadius: 4,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (context) => ` Score: ${context.parsed.y}%`
        }
      }
    },
    scales: {
      y: {
        min: 0,
        max: 100,
        grid: { color: '#f1f5f9' },
        ticks: { font: { size: 11 }, color: '#64748b' }
      },
      x: {
        grid: { display: false },
        ticks: { font: { size: 11 }, color: '#64748b' }
      }
    }
  };

  return (
    <div className="h-64 w-full">
      <Line data={chartData} options={options} />
    </div>
  );
}

export function TopicMasteryChart({ topics }) {
  const chartData = {
    labels: topics ? topics.map(t => t.topic) : ['Python Arrays', 'Neural Networks', 'Big Data', 'IoT Sensors', 'Cloud'],
    datasets: [
      {
        label: 'Topic Mastery (%)',
        data: topics ? topics.map(t => t.mastery) : [45, 85, 90, 70, 78],
        backgroundColor: topics ? topics.map(t => t.mastery < 60 ? 'rgba(244, 63, 94, 0.8)' : 'rgba(16, 185, 129, 0.8)') : 'rgba(99, 102, 241, 0.8)',
        borderRadius: 6,
      },
    ],
  };

  const options = {
    indexAxis: 'y',
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (context) => ` Mastery: ${context.parsed.x}% (${context.parsed.x < 60 ? 'Needs Practice' : 'Mastered'})`
        }
      }
    },
    scales: {
      x: {
        min: 0,
        max: 100,
        grid: { color: '#f1f5f9' },
        ticks: { font: { size: 11 }, color: '#64748b' }
      },
      y: {
        grid: { display: false },
        ticks: { font: { size: 11 }, color: '#334155' }
      }
    }
  };

  return (
    <div className="h-64 w-full">
      <Bar data={chartData} options={options} />
    </div>
  );
}

export function IoTSensorTelemetryChart({ history }) {
  const chartData = {
    labels: history ? history.map(h => h.time) : ['09:00', '09:10', '09:20', '09:30', '09:40', '09:50'],
    datasets: [
      {
        label: 'Temperature (°C)',
        data: history ? history.map(h => h.temperature) : [22.4, 22.8, 23.1, 23.5, 23.2, 23.0],
        borderColor: '#f59e0b',
        backgroundColor: 'rgba(245, 158, 11, 0.05)',
        tension: 0.3,
        yAxisID: 'y',
      },
      {
        label: 'Noise (dB)',
        data: history ? history.map(h => h.noise_db) : [38, 42, 45, 52, 48, 40],
        borderColor: '#ef4444',
        backgroundColor: 'rgba(239, 68, 68, 0.05)',
        tension: 0.3,
        yAxisID: 'y1',
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index', intersect: false },
    plugins: {
      legend: { position: 'top', labels: { boxWidth: 12, font: { size: 11 } } },
    },
    scales: {
      y: {
        type: 'linear',
        position: 'left',
        title: { display: true, text: 'Temp (°C)', font: { size: 10 } },
        min: 15,
        max: 35,
        grid: { color: '#f1f5f9' }
      },
      y1: {
        type: 'linear',
        position: 'right',
        title: { display: true, text: 'Noise (dB)', font: { size: 10 } },
        min: 20,
        max: 90,
        grid: { drawOnChartArea: false }
      },
      x: {
        grid: { display: false },
        ticks: { font: { size: 10 } }
      }
    }
  };

  return (
    <div className="h-64 w-full">
      <Line data={chartData} options={options} />
    </div>
  );
}

export function BigDataHeatmapChart({ hourlyData }) {
  const chartData = {
    labels: hourlyData ? hourlyData.map(d => d.hour) : [],
    datasets: [
      {
        label: 'Simulated Platform Events',
        data: hourlyData ? hourlyData.map(d => d.events) : [],
        backgroundColor: 'rgba(79, 70, 229, 0.75)',
        hoverBackgroundColor: '#4f46e5',
        borderRadius: 4
      }
    ]
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false }
    },
    scales: {
      y: {
        grid: { color: '#f1f5f9' },
        ticks: { font: { size: 10 } }
      },
      x: {
        grid: { display: false },
        ticks: { font: { size: 10 } }
      }
    }
  };

  return (
    <div className="h-64 w-full">
      <Bar data={chartData} options={options} />
    </div>
  );
}
