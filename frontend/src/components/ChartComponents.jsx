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
  if (!data || data.length === 0) {
    return (
      <div className="h-64 w-full flex items-center justify-center">
        <p className="text-xs text-slate-400">No study activity recorded this week yet.</p>
      </div>
    );
  }

  const chartData = {
    labels: data.map(d => d.day),
    datasets: [
      {
        label: 'Study Hours',
        data: data.map(d => d.hours),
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
  if (!attempts || attempts.length === 0) {
    return (
      <div className="h-64 w-full flex items-center justify-center">
        <p className="text-xs text-slate-400">No quiz attempts yet. Take a quiz to see your score trend.</p>
      </div>
    );
  }

  const chartData = {
    labels: attempts.map(a => a.date),
    datasets: [
      {
        label: 'Quiz Score (%)',
        data: attempts.map(a => a.score),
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
  if (!topics || topics.length === 0) {
    return (
      <div className="h-64 w-full flex items-center justify-center">
        <p className="text-xs text-slate-400">Take quizzes to see your topic mastery breakdown.</p>
      </div>
    );
  }

  const chartData = {
    labels: topics.map(t => t.topic),
    datasets: [
      {
        label: 'Topic Mastery (%)',
        data: topics.map(t => t.mastery),
        backgroundColor: topics.map(t => t.mastery < 60 ? 'rgba(244, 63, 94, 0.8)' : 'rgba(16, 185, 129, 0.8)'),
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
        label: 'Platform Events',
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
