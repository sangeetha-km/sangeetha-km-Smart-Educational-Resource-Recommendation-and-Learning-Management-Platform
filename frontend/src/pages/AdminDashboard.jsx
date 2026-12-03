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
  RefreshCw,
  Megaphone,
  Plus,
  X
} from 'lucide-react';
import { api } from '../api/client';
import PendingQuizzes from '../components/PendingQuizzes.jsx';

export default function AdminDashboard({ onNavigate }) {
  const [statusData, setStatusData] = useState(null);
  const [users, setUsers] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);

  // Announcement form
  const [showAnnForm, setShowAnnForm] = useState(false);
  const [annTitle, setAnnTitle] = useState('');
  const [annMessage, setAnnMessage] = useState('');
  const [annSubmitting, setAnnSubmitting] = useState(false);

  const loadAdminData = async () => {
    setLoading(true);
    try {
      const [sys, uList, logs, anns] = await Promise.all([
        api.getAdminSystemStatus(),
        api.getAdminUsers(),
        api.getAuditLogs(),
        api.getAnnouncements()
      ]);
      setStatusData(sys);
      setUsers(uList);
      setAuditLogs(logs);
      setAnnouncements(anns);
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

  const handlePostAnnouncement = async (e) => {
    e.preventDefault();
    setAnnSubmitting(true);
    try {
      await api.createAnnouncement(annTitle, annMessage);
      setAnnTitle('');
      setAnnMessage('');
      setShowAnnForm(false);
      loadAdminData();
    } catch (err) {
      alert("Failed to post announcement: " + err.message);
    } finally {
      setAnnSubmitting(false);
    }
  };

  const handleDeleteAnnouncement = async (id) => {
    if (!window.confirm("Remove this announcement?")) return;
    try {
      await api.deleteAnnouncement(id);
      loadAdminData();
    } catch (err) {
      alert("Failed to remove: " + err.message);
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
            System health surveillance, role-based access management, quiz approval, and audit logging.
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

      {/* Platform Stats Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total Users', value: statusData?.counts?.users ?? 0, color: 'indigo' },
          { label: 'Resources', value: statusData?.counts?.resources ?? 0, color: 'emerald' },
          { label: 'Quiz Attempts', value: statusData?.counts?.quiz_attempts ?? 0, color: 'amber' },
          { label: 'IoT Readings', value: statusData?.counts?.iot_readings ?? 0, color: 'rose' },
        ].map((item) => (
          <div key={item.label} className="rounded-2xl border border-slate-200 bg-white p-4 text-center shadow-xs">
            <p className="text-2xl font-extrabold text-slate-900">{item.value.toLocaleString()}</p>
            <p className="text-xs text-slate-500 font-semibold mt-1">{item.label}</p>
          </div>
        ))}
      </div>

      {/* System Status */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-4">
          Core Subsystems Health Status
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { name: 'FastAPI REST Core', detail: `${statusData?.status} (v${statusData?.api_version || '1.0.0'})`, sub: 'Uvicorn ASGI runtime operational' },
            { name: 'ML Recommender', detail: statusData?.ml_recommender, sub: 'Real-time cosine similarity ranking' },
            { name: 'Classroom IoT Pipeline', detail: `${statusData?.counts?.iot_readings ?? 0} sensor readings`, sub: statusData?.iot_telemetry_pipeline },
            { name: 'Data Pipeline', detail: `${statusData?.counts?.quiz_attempts ?? 0} quiz attempts indexed`, sub: statusData?.big_data_pipeline },
          ].map((s) => (
            <div key={s.name} className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4">
              <div className="flex items-center gap-2 text-emerald-800 font-bold text-xs mb-1">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                <span>{s.name}</span>
              </div>
              <p className="text-xs text-emerald-950 font-semibold">{s.detail}</p>
              <p className="text-[10px] text-emerald-700 mt-1 line-clamp-1">{s.sub}</p>
            </div>
          ))}
        </div>
      </div>

      {/* User Governance Table */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900">User Account & Role Governance</h3>
            <p className="text-xs text-slate-500">Manage permissions and access levels across institutional users</p>
          </div>
          <span className="text-xs text-slate-400 font-semibold">{users.length} Registered Accounts</span>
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
                      u.role === 'admin' ? 'bg-rose-100 text-rose-800'
                        : u.role === 'teacher' ? 'bg-amber-100 text-amber-800'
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

      {/* Pending Teacher Quizzes */}
      <PendingQuizzes />

      {/* Announcements */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-100 text-indigo-700">
              <Megaphone className="h-4 w-4" />
            </span>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Platform Announcements</h3>
              <p className="text-xs text-slate-500">Broadcast messages shown to all students on their dashboard</p>
            </div>
          </div>
          <button
            onClick={() => setShowAnnForm(!showAnnForm)}
            className="flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-indigo-700"
          >
            <Plus className="h-3.5 w-3.5" />
            New Announcement
          </button>
        </div>

        {showAnnForm && (
          <form onSubmit={handlePostAnnouncement} className="mb-4 rounded-xl border border-indigo-200 bg-indigo-50/50 p-4 space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Title *</label>
              <input required value={annTitle} onChange={e => setAnnTitle(e.target.value)}
                placeholder="e.g. Platform Maintenance on Friday"
                className="w-full rounded-xl border border-slate-200 p-2.5 text-xs focus:border-indigo-500 focus:outline-none" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Message *</label>
              <textarea required rows={3} value={annMessage} onChange={e => setAnnMessage(e.target.value)}
                placeholder="Write the announcement message visible to all students…"
                className="w-full rounded-xl border border-slate-200 p-2.5 text-xs focus:border-indigo-500 focus:outline-none" />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowAnnForm(false)}
                className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50">Cancel</button>
              <button type="submit" disabled={annSubmitting}
                className="rounded-xl bg-indigo-600 px-4 py-1.5 text-xs font-bold text-white hover:bg-indigo-700 disabled:opacity-50">
                {annSubmitting ? 'Posting…' : 'Post Announcement'}
              </button>
            </div>
          </form>
        )}

        {announcements.length === 0 ? (
          <div className="rounded-xl bg-slate-50 border border-slate-100 p-6 text-center">
            <Megaphone className="h-8 w-8 text-slate-300 mx-auto mb-2" />
            <p className="text-sm font-semibold text-slate-500">No active announcements</p>
            <p className="text-xs text-slate-400 mt-1">Post an announcement to broadcast it to all students.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {announcements.map((ann) => (
              <div key={ann.id} className="flex items-start justify-between rounded-xl border border-indigo-100 bg-indigo-50/40 p-3.5">
                <div>
                  <p className="text-xs font-bold text-slate-900">{ann.title}</p>
                  <p className="text-xs text-slate-600 mt-0.5">{ann.message}</p>
                  <p className="text-[10px] text-slate-400 mt-1.5">
                    Posted by {ann.created_by_name} · {new Date(ann.created_at).toLocaleDateString()}
                  </p>
                </div>
                <button
                  onClick={() => handleDeleteAnnouncement(ann.id)}
                  className="ml-4 shrink-0 rounded p-1 text-slate-300 hover:text-rose-500 hover:bg-rose-50"
                  title="Remove announcement"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Security Audit Logs */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <h3 className="text-sm font-bold text-slate-900 mb-1">System Security & Interaction Audit Logs</h3>
        <p className="text-xs text-slate-500 mb-4">Chronological record of platform activities</p>

        {auditLogs.length === 0 ? (
          <div className="rounded-xl bg-slate-50 border border-slate-100 p-4 text-center text-xs text-slate-400">
            No audit logs recorded yet.
          </div>
        ) : (
          <div className="space-y-2">
            {auditLogs.map((log) => (
              <div key={log.id} className="flex items-center justify-between rounded-xl bg-slate-50 p-2.5 text-xs border border-slate-100">
                <div className="flex items-center gap-2.5">
                  <span className="h-2 w-2 rounded-full bg-indigo-600 shrink-0"></span>
                  <span className="font-semibold text-slate-800">{log.user_name}</span>
                  <span className="text-slate-500">• {log.description}</span>
                </div>
                <span className="text-[10px] text-slate-400 font-mono shrink-0 ml-4">
                  {new Date(log.timestamp).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
