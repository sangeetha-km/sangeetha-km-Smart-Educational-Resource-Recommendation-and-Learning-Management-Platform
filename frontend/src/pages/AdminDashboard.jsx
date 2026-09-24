import React, { useEffect, useState } from 'react';
import { 
  ShieldCheck, 
  Server, 
  Users, 
  Database, 
  Activity, 
  Lock, 
  Trash2, 
  CheckCircle2, 
  AlertCircle,
  RefreshCw
} from 'lucide-react';
import { api } from '../api/client';
import MetricCard from '../components/MetricCard';

export default function AdminDashboard({ onNavigate }) {
  const [statusData, setStatusData] = useState(null);
  const [users, setUsers] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadAdminData = async () => {
    try {
      const [sys, uList, logs] = await Promise.all([
        api.getAdminSystemStatus(),
        api.getAdminUsers(),
        api.getAuditLogs()
      ]);
      setStatusData(sys);
      setUsers(uList);
      setAuditLogs(logs);
    } catch (err) {
      console.error("Admin dashboard load error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const handleRoleChange = async (userId, newRole) => {
    try {
      await api.updateUserRole(userId, newRole);
      loadAdminData();
    } catch (err) {
      alert("Role update failed: " + err.message);
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm("Are you sure you want to delete this user?")) return;
    try {
      await api.deleteUser(userId);
      loadAdminData();
    } catch (err) {
      alert("Deletion failed: " + err.message);
    }
  };

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Platform Administration & Governance
            </h1>
            <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-bold text-rose-800">
              Root Admin Access
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            System health surveillance, role-based access management, and audit logging.
          </p>
        </div>

        <button
          onClick={loadAdminData}
          className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 shadow-xs"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>Refresh Metrics</span>
        </button>
      </div>

      {/* System Status Banner */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-4">
          Core Subsystems Health Status
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4">
            <div className="flex items-center gap-2 text-emerald-800 font-bold text-xs mb-1">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              <span>FastAPI REST Core</span>
            </div>
            <p className="text-xs text-emerald-950 font-semibold">{statusData?.status} (v1.0.0)</p>
            <p className="text-[10px] text-emerald-700 mt-1">Uvicorn ASGI runtime operational</p>
          </div>

          <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4">
            <div className="flex items-center gap-2 text-emerald-800 font-bold text-xs mb-1">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              <span>ML Recommender</span>
            </div>
            <p className="text-xs text-emerald-950 font-semibold">TF-IDF Vectorizer Online</p>
            <p className="text-[10px] text-emerald-700 mt-1">Real-time cosine similarity ranking</p>
          </div>

          <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4">
            <div className="flex items-center gap-2 text-emerald-800 font-bold text-xs mb-1">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              <span>Classroom IoT Pipeline</span>
            </div>
            <p className="text-xs text-emerald-950 font-semibold">3 Active Sensor Nodes</p>
            <p className="text-[10px] text-emerald-700 mt-1">Telemetry endpoint accepting data</p>
          </div>

          <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4">
            <div className="flex items-center gap-2 text-emerald-800 font-bold text-xs mb-1">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              <span>Big Data Engine</span>
            </div>
            <p className="text-xs text-emerald-950 font-semibold">Spark Aggregator Online</p>
            <p className="text-[10px] text-emerald-700 mt-1">1.4M+ synthetic logs indexed</p>
          </div>
        </div>
      </div>

      {/* User Governance Table */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900">User Account & Role Governance</h3>
            <p className="text-xs text-slate-500">Manage permissions and access levels across institutional users</p>
          </div>
          <span className="text-xs text-slate-400 font-semibold">
            {users.length} Registered Accounts
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500 border-b border-slate-100">
              <tr>
                <th className="py-2.5 px-3">User</th>
                <th className="py-2.5 px-3">Assigned Role</th>
                <th className="py-2.5 px-3">Skill Level</th>
                <th className="py-2.5 px-3">Study Time</th>
                <th className="py-2.5 px-3">Change Role</th>
                <th className="py-2.5 px-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50/50">
                  <td className="py-3 px-3 font-semibold text-slate-900">
                    <p>{u.full_name}</p>
                    <p className="text-[10px] text-slate-400 font-normal">{u.email}</p>
                  </td>
                  <td className="py-3 px-3">
                    <span className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                      u.role === 'admin' 
                        ? 'bg-rose-100 text-rose-800' 
                        : u.role === 'teacher' 
                        ? 'bg-amber-100 text-amber-800' 
                        : 'bg-indigo-100 text-indigo-800'
                    }`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="py-3 px-3 font-medium text-slate-600">{u.skill_level}</td>
                  <td className="py-3 px-3">{Math.round(u.study_minutes / 60 * 10) / 10} hrs</td>
                  <td className="py-3 px-3">
                    <select
                      value={u.role}
                      onChange={(e) => handleRoleChange(u.id, e.target.value)}
                      className="rounded-lg border border-slate-200 bg-white py-1 px-2 text-[11px] text-slate-700 focus:outline-none"
                    >
                      <option value="student">Student</option>
                      <option value="teacher">Teacher</option>
                      <option value="admin">Admin</option>
                    </select>
                  </td>
                  <td className="py-3 px-3">
                    <button
                      onClick={() => handleDeleteUser(u.id)}
                      className="rounded p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                      title="Delete User"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Security Audit Logs */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <h3 className="text-sm font-bold text-slate-900 mb-1">System Security & Interaction Audit Logs</h3>
        <p className="text-xs text-slate-500 mb-4">Chronological record of platform activities</p>

        <div className="space-y-2">
          {auditLogs.map((log) => (
            <div key={log.id} className="flex items-center justify-between rounded-xl bg-slate-50 p-2.5 text-xs border border-slate-100">
              <div className="flex items-center gap-2.5">
                <span className="h-2 w-2 rounded-full bg-indigo-600"></span>
                <span className="font-semibold text-slate-800">{log.user_name}</span>
                <span className="text-slate-500">• {log.description}</span>
              </div>
              <span className="text-[10px] text-slate-400 font-mono">
                {new Date(log.timestamp).toLocaleString()}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
