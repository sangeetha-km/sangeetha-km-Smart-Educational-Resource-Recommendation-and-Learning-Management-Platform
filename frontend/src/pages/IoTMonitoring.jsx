import React, { useEffect, useState } from 'react';
import { 
  Cpu, 
  Thermometer, 
  Droplets, 
  Sun, 
  Volume2, 
  Users, 
  Wind, 
  AlertTriangle, 
  CheckCircle2, 
  RefreshCw,
  Code2,
  Send,
  Zap
} from 'lucide-react';
import { api } from '../api/client';
import { IoTSensorTelemetryChart } from '../components/ChartComponents';

export default function IoTMonitoring() {
  const [telemetry, setTelemetry] = useState([]);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showSpecModal, setShowSpecModal] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(true);

  const fetchTelemetry = async () => {
    try {
      const data = await api.getIoTLatest();
      setTelemetry(data);
      if (!selectedRoom && data.length > 0) {
        setSelectedRoom(data[0].classroom_name);
      }
    } catch (err) {
      console.error("Failed to load IoT telemetry:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTelemetry();
  }, []);

  // Poll for live stream feel every 6 seconds if enabled
  useEffect(() => {
    if (!autoRefresh) return;
    const interval = setInterval(() => {
      fetchTelemetry();
    }, 6000);
    return () => clearInterval(interval);
  }, [autoRefresh]);

  // Load history when selected room changes
  useEffect(() => {
    if (selectedRoom) {
      api.getIoTHistory(selectedRoom)
        .then(h => setHistory(h))
        .catch(console.error);
    }
  }, [selectedRoom]);

  const activeRoomData = telemetry.find(t => t.classroom_name === selectedRoom) || telemetry[0];

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Critical':
        return { label: 'Critical Alert', color: 'bg-rose-100 text-rose-800 border-rose-200' };
      case 'Warning':
        return { label: 'Environmental Warning', color: 'bg-amber-100 text-amber-800 border-amber-200' };
      default:
        return { label: 'Optimal Environment', color: 'bg-emerald-100 text-emerald-800 border-emerald-200' };
    }
  };

  const statusBadge = activeRoomData ? getStatusBadge(activeRoomData.status) : null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Classroom IoT Environmental Monitoring
            </h1>
            <span className="flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              Live Telemetry
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Real-time sensory telemetry measuring classroom air quality, noise, and comfort to optimize learning outcomes.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowSpecModal(true)}
            className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 shadow-xs transition"
          >
            <Code2 className="h-3.5 w-3.5 text-indigo-600" />
            <span>ESP32 / Arduino API Spec</span>
          </button>

          <button
            onClick={fetchTelemetry}
            className="flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-indigo-700 transition"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Refresh Now</span>
          </button>
        </div>
      </div>

      {/* Classroom Selection Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {telemetry.map((room) => {
          const isSelected = selectedRoom === room.classroom_name;
          const isWarn = room.status !== 'Normal';
          return (
            <button
              key={room.classroom_name}
              onClick={() => setSelectedRoom(room.classroom_name)}
              className={`flex items-center gap-2 shrink-0 rounded-2xl border px-4 py-2.5 text-xs font-bold transition ${
                isSelected
                  ? 'border-indigo-600 bg-indigo-600 text-white shadow-sm'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              <Cpu className="h-4 w-4" />
              <span>{room.classroom_name}</span>
              {isWarn && (
                <span className={`h-2 w-2 rounded-full ${isSelected ? 'bg-amber-300' : 'bg-amber-500'}`} />
              )}
            </button>
          );
        })}
      </div>

      {activeRoomData && (
        <>
          {/* Main Classroom Overview Banner */}
          <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2.5 mb-1">
                  <span className={`rounded-lg border px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider ${statusBadge.color}`}>
                    {statusBadge.label}
                  </span>
                  <span className="text-xs text-slate-400">
                    Last update: {new Date(activeRoomData.timestamp).toLocaleTimeString()}
                  </span>
                </div>
                <h2 className="text-xl font-bold text-slate-900">{activeRoomData.classroom_name}</h2>
                <p className="text-xs text-slate-500 mt-1">
                  Connected sensors: DHT22 (Temp/Hum), BH1750 (Lux), MAX4466 (Noise), MQ-135 (CO2), PIR (Occupancy)
                </p>
              </div>

              {/* Cognitive Comfort Score Indicator */}
              <div className="flex items-center gap-4 rounded-2xl bg-slate-50 p-4 border border-slate-100">
                <div className="text-right">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Comfort Score</p>
                  <p className="text-xs text-slate-500">Learning Environment Index</p>
                </div>
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-600 text-white font-black text-xl shadow-md shadow-indigo-100">
                  {activeRoomData.comfort_score}
                </div>
              </div>
            </div>
          </div>

          {/* 6 Sensor Telemetry Gauges Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {/* Temperature */}
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
              <div className="flex items-center justify-between text-slate-500 mb-2">
                <span className="text-[11px] font-bold uppercase tracking-wider">Temp</span>
                <Thermometer className="h-4 w-4 text-amber-500" />
              </div>
              <p className="text-2xl font-black text-slate-900">{activeRoomData.temperature}°C</p>
              <span className={`text-[10px] font-semibold ${activeRoomData.temperature > 26 ? 'text-amber-600' : 'text-emerald-600'}`}>
                {activeRoomData.temperature > 26 ? 'Above Optimal (21-25°)' : 'Optimal Target'}
              </span>
            </div>

            {/* Humidity */}
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
              <div className="flex items-center justify-between text-slate-500 mb-2">
                <span className="text-[11px] font-bold uppercase tracking-wider">Humidity</span>
                <Droplets className="h-4 w-4 text-blue-500" />
              </div>
              <p className="text-2xl font-black text-slate-900">{activeRoomData.humidity}%</p>
              <span className="text-[10px] font-semibold text-emerald-600">Target 40-60%</span>
            </div>

            {/* Light Lux */}
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
              <div className="flex items-center justify-between text-slate-500 mb-2">
                <span className="text-[11px] font-bold uppercase tracking-wider">Light</span>
                <Sun className="h-4 w-4 text-amber-400" />
              </div>
              <p className="text-2xl font-black text-slate-900">{Math.round(activeRoomData.light_lux)} lx</p>
              <span className="text-[10px] font-semibold text-emerald-600">Well Illuminated</span>
            </div>

            {/* Noise Decibels */}
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
              <div className="flex items-center justify-between text-slate-500 mb-2">
                <span className="text-[11px] font-bold uppercase tracking-wider">Sound</span>
                <Volume2 className="h-4 w-4 text-rose-500" />
              </div>
              <p className="text-2xl font-black text-slate-900">{Math.round(activeRoomData.noise_db)} dB</p>
              <span className={`text-[10px] font-semibold ${activeRoomData.noise_db > 60 ? 'text-rose-600' : 'text-emerald-600'}`}>
                {activeRoomData.noise_db > 60 ? 'High Noise Level' : 'Quiet Classroom'}
              </span>
            </div>

            {/* Occupancy */}
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
              <div className="flex items-center justify-between text-slate-500 mb-2">
                <span className="text-[11px] font-bold uppercase tracking-wider">Occupancy</span>
                <Users className="h-4 w-4 text-indigo-500" />
              </div>
              <p className="text-2xl font-black text-slate-900">{activeRoomData.occupancy_count}</p>
              <span className="text-[10px] font-semibold text-slate-500">Active Students</span>
            </div>

            {/* CO2 Air Quality */}
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
              <div className="flex items-center justify-between text-slate-500 mb-2">
                <span className="text-[11px] font-bold uppercase tracking-wider">CO2 Air</span>
                <Wind className="h-4 w-4 text-emerald-500" />
              </div>
              <p className="text-2xl font-black text-slate-900">{Math.round(activeRoomData.co2_ppm)} ppm</p>
              <span className={`text-[10px] font-semibold ${activeRoomData.co2_ppm > 800 ? 'text-amber-600' : 'text-emerald-600'}`}>
                {activeRoomData.co2_ppm > 800 ? 'Ventilate Room' : 'Fresh Air Quality'}
              </span>
            </div>
          </div>

          {/* Historical Telemetry Chart */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Historical Telemetry Stream</h3>
                <p className="text-xs text-slate-500">Continuous sampling of ambient temperature vs acoustic noise</p>
              </div>
              <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-2 py-1 rounded-lg">
                Last 15 Intervals
              </span>
            </div>
            <IoTSensorTelemetryChart history={history} />
          </div>
        </>
      )}

      {/* ESP32 / Arduino Specification Modal */}
      {showSpecModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="relative flex flex-col max-h-[90vh] w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between border-b border-slate-200 p-5 bg-slate-50">
              <div className="flex items-center gap-2">
                <Cpu className="h-5 w-5 text-indigo-600" />
                <h3 className="text-base font-bold text-slate-900">ESP32 / Arduino Microcontroller API Spec</h3>
              </div>
              <button
                onClick={() => setShowSpecModal(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-200 hover:text-slate-700"
              >
                ✕
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4 text-xs text-slate-700">
              <p>
                SmartLearn provides a dedicated, lightweight REST API endpoint enabling physical microcontrollers 
                deployed in classrooms to stream live sensor readings directly into our database.
              </p>

              <div className="rounded-xl bg-slate-100 p-3 space-y-1">
                <p className="font-bold text-slate-900">Endpoint: <code>POST /api/iot/telemetry</code></p>
                <p>Content-Type: <code>application/json</code></p>
              </div>

              <div>
                <p className="font-bold text-slate-900 mb-1">CURL Test Payload:</p>
                <div className="rounded-xl bg-slate-900 p-3 font-mono text-[11px] text-emerald-400 overflow-x-auto">
                  <code>
                    curl -X POST "http://localhost:8000/api/iot/telemetry" \<br />
                    &nbsp;&nbsp;-H "Content-Type: application/json" \<br />
                    &nbsp;&nbsp;-d '&#123;<br />
                    &nbsp;&nbsp;&nbsp;&nbsp;"classroom_name": "Classroom 101 (AI Lecture Hall)",<br />
                    &nbsp;&nbsp;&nbsp;&nbsp;"temperature": 23.4,<br />
                    &nbsp;&nbsp;&nbsp;&nbsp;"humidity": 48.0,<br />
                    &nbsp;&nbsp;&nbsp;&nbsp;"light_lux": 510.0,<br />
                    &nbsp;&nbsp;&nbsp;&nbsp;"noise_db": 42.5,<br />
                    &nbsp;&nbsp;&nbsp;&nbsp;"occupancy_count": 32,<br />
                    &nbsp;&nbsp;&nbsp;&nbsp;"co2_ppm": 520.0<br />
                    &nbsp;&nbsp;&#125;'
                  </code>
                </div>
              </div>

              <div>
                <p className="font-bold text-slate-900 mb-1">ESP32 Arduino C++ Snippet:</p>
                <div className="rounded-xl bg-slate-900 p-3 font-mono text-[11px] text-emerald-400 overflow-x-auto">
                  <code>
                    #include &lt;WiFi.h&gt;<br />
                    #include &lt;HTTPClient.h&gt;<br />
                    #include &lt;ArduinoJson.h&gt;<br /><br />
                    void sendTelemetry(float temp, float hum, float noise) &#123;<br />
                    &nbsp;&nbsp;HTTPClient http;<br />
                    &nbsp;&nbsp;http.begin('http://your-server-ip:8000/api/iot/telemetry');<br />
                    &nbsp;&nbsp;http.addHeader('Content-Type', 'application/json');<br />
                    &nbsp;&nbsp;String payload = '&#123;"classroom_name":"Classroom 101","temperature":' + String(temp) +<br />
                    &nbsp;&nbsp;&nbsp;&nbsp;',"humidity":' + String(hum) + ',"noise_db":' + String(noise) +<br />
                    &nbsp;&nbsp;&nbsp;&nbsp;',"light_lux":500,"occupancy_count":30,"co2_ppm":450&#125;';<br />
                    &nbsp;&nbsp;int httpResponse = http.POST(payload);<br />
                    &nbsp;&nbsp;http.end();<br />
                    &#125;
                  </code>
                </div>
              </div>
            </div>

            <div className="border-t border-slate-200 p-4 bg-slate-50 flex justify-end">
              <button
                onClick={() => setShowSpecModal(false)}
                className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                Close Specification
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
