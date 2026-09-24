import React, { useEffect, useState } from 'react';
import { 
  Users, 
  BookOpen, 
  GraduationCap, 
  HelpCircle, 
  Plus, 
  AlertTriangle, 
  CheckCircle2, 
  ArrowRight,
  TrendingUp,
  Cpu
} from 'lucide-react';
import { api } from '../api/client';
import MetricCard from '../components/MetricCard';

export default function TeacherDashboard({ onNavigate }) {
  const [summary, setSummary] = useState(null);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddResourceModal, setShowAddResourceModal] = useState(false);

  // New Resource Form
  const [newTitle, setNewTitle] = useState('');
  const [newSubject, setNewSubject] = useState('Machine Learning');
  const [newTopic, setNewTopic] = useState('');
  const [newDifficulty, setNewDifficulty] = useState('Beginner');
  const [newType, setNewType] = useState('Video');
  const [newDesc, setNewDesc] = useState('');
  const [newTime, setNewTime] = useState(15);
  const [submitting, setSubmitting] = useState(false);

  const loadData = async () => {
    try {
      const [sum, perf] = await Promise.all([
        api.getTeacherSummary(),
        api.getStudentsPerformance()
      ]);
      setSummary(sum);
      setStudents(perf);
    } catch (err) {
      console.error("Failed to load teacher dashboard:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreateResource = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.createResource({
        title: newTitle,
        subject: newSubject,
        topic: newTopic || 'General',
        difficulty: newDifficulty,
        resource_type: newType,
        description: newDesc,
        estimated_time_minutes: parseInt(newTime) || 15,
        rating: 4.9,
        tags: [newSubject.toLowerCase(), newTopic.toLowerCase(), newDifficulty.toLowerCase()]
      });
      setShowAddResourceModal(false);
      setNewTitle('');
      setNewTopic('');
      setNewDesc('');
      alert("✓ Resource created successfully and integrated into the ML recommender!");
      loadData();
    } catch (err) {
      alert("Failed to create resource: " + err.message);
    } finally {
      setSubmitting(false);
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
              Instructor Management Portal
            </h1>
            <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-800">
              Teacher Role
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Welcome, {summary?.teacher_name || 'Instructor'}. Oversee student cohorts, diagnose struggling topics, and publish content.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onNavigate('iot')}
            className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 shadow-xs"
          >
            <Cpu className="h-3.5 w-3.5 text-indigo-600" />
            <span>Classroom IoT</span>
          </button>

          <button
            onClick={() => setShowAddResourceModal(true)}
            className="flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-indigo-700 transition"
          >
            <Plus className="h-4 w-4" />
            <span>Add New Resource</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Active Students"
          value={summary?.total_students || 0}
          subtitle="Enrolled learners"
          icon={Users}
          color="indigo"
        />
        <MetricCard
          title="Published Resources"
          value={summary?.total_resources || 0}
          subtitle="Indexed by ML Engine"
          icon={BookOpen}
          color="emerald"
        />
        <MetricCard
          title="Courses Managed"
          value={summary?.total_courses || 0}
          subtitle="Active curricula"
          icon={GraduationCap}
          color="amber"
        />
        <MetricCard
          title="Diagnostic Quizzes"
          value={summary?.total_quizzes || 0}
          subtitle="Topic assessments"
          icon={HelpCircle}
          color="rose"
        />
      </div>

      {/* Top Weak Topics Across Students */}
      <div className="rounded-2xl border border-rose-200 bg-white p-5 shadow-xs">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-rose-100 text-rose-700">
              <AlertTriangle className="h-4 w-4" />
            </span>
            <h3 className="text-sm font-bold text-slate-900">
              Top Weak Topics Across Cohorts (Needs Pedagogical Intervention)
            </h3>
          </div>
          <span className="text-xs text-rose-700 font-semibold">
            Aggregated from Quiz Attempts
          </span>
        </div>
        <p className="text-xs text-slate-500 mb-4">
          The following topics had the highest failure rates among active students. Consider scheduling targeted review sessions.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {summary?.top_weak_topics && summary.top_weak_topics.map((item, idx) => (
            <div key={idx} className="rounded-xl border border-rose-100 bg-rose-50/60 p-3.5 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-rose-950">{item.topic}</p>
                <p className="text-[10px] text-rose-700 mt-0.5">{item.students_affected} students flagged</p>
              </div>
              <span className="rounded bg-rose-200/80 px-2 py-0.5 text-[10px] font-bold text-rose-900">
                Priority
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Student Performance Roster / Gradebook */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Student Roster & Diagnostic Performance</h3>
            <p className="text-xs text-slate-500">Track individual learner trajectories and weak points</p>
          </div>
          <span className="text-xs text-slate-400 font-medium">
            {students.length} Learners Tracked
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500 border-b border-slate-100">
              <tr>
                <th className="py-2.5 px-3">Student Name</th>
                <th className="py-2.5 px-3">Skill Level</th>
                <th className="py-2.5 px-3">Study Time</th>
                <th className="py-2.5 px-3">Quiz Average</th>
                <th className="py-2.5 px-3">Identified Weak Areas</th>
                <th className="py-2.5 px-3">Cohort Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {students.map((std) => (
                <tr key={std.id} className="hover:bg-slate-50/50">
                  <td className="py-3 px-3">
                    <div className="flex items-center gap-2.5">
                      <img 
                        src={std.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${std.full_name}`} 
                        alt={std.full_name}
                        className="h-7 w-7 rounded-full object-cover border border-slate-200" 
                      />
                      <div>
                        <p className="font-bold text-slate-900">{std.full_name}</p>
                        <p className="text-[10px] text-slate-400">{std.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-3 font-semibold text-slate-600">{std.skill_level}</td>
                  <td className="py-3 px-3">{Math.round(std.study_minutes / 60 * 10) / 10} hrs</td>
                  <td className="py-3 px-3">
                    <span className={`font-bold ${std.average_score >= 70 ? 'text-emerald-600' : 'text-rose-600'}`}>
                      {std.average_score}%
                    </span>
                  </td>
                  <td className="py-3 px-3">
                    {std.weak_topics && std.weak_topics.length > 0 ? (
                      <div className="flex flex-wrap gap-1">
                        {std.weak_topics.map((wt, i) => (
                          <span key={i} className="rounded bg-rose-50 border border-rose-200 px-1.5 py-0.2 text-[10px] font-semibold text-rose-700">
                            {wt}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span className="text-[11px] text-emerald-600">On Track ✓</span>
                    )}
                  </td>
                  <td className="py-3 px-3">
                    <span className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      std.status === 'Needs Help' 
                        ? 'bg-rose-100 text-rose-800' 
                        : 'bg-emerald-100 text-emerald-800'
                    }`}>
                      {std.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Resource Modal */}
      {showAddResourceModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="relative flex flex-col max-h-[90vh] w-full max-w-xl overflow-hidden rounded-2xl bg-white shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between border-b border-slate-200 p-5 bg-slate-50">
              <h3 className="text-base font-bold text-slate-900">Publish Educational Resource</h3>
              <button
                onClick={() => setShowAddResourceModal(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-200"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateResource} className="flex-1 overflow-y-auto p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700">Resource Title</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Mastering Multidimensional Python Arrays"
                  className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-xs focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Subject Discipline</label>
                  <select
                    value={newSubject}
                    onChange={(e) => setNewSubject(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white p-2.5 text-xs focus:border-indigo-500 focus:outline-none"
                  >
                    <option value="Machine Learning">Machine Learning</option>
                    <option value="Artificial Intelligence">Artificial Intelligence</option>
                    <option value="Big Data Analytics">Big Data Analytics</option>
                    <option value="IoT">IoT</option>
                    <option value="Cloud Computing">Cloud Computing</option>
                    <option value="SDG 4">SDG 4</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700">Specific Sub-Topic</label>
                  <input
                    type="text"
                    required
                    value={newTopic}
                    onChange={(e) => setNewTopic(e.target.value)}
                    placeholder="e.g. Python Arrays, Spark, etc."
                    className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-xs focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Difficulty</label>
                  <select
                    value={newDifficulty}
                    onChange={(e) => setNewDifficulty(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white p-2.5 text-xs focus:border-indigo-500 focus:outline-none"
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700">Format Type</label>
                  <select
                    value={newType}
                    onChange={(e) => setNewType(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white p-2.5 text-xs focus:border-indigo-500 focus:outline-none"
                  >
                    <option value="Video">Video</option>
                    <option value="PDF">PDF</option>
                    <option value="Article">Article</option>
                    <option value="Note">Note</option>
                    <option value="Practice Question">Practice Question</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700">Est. Mins</label>
                  <input
                    type="number"
                    value={newTime}
                    onChange={(e) => setNewTime(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-xs focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">Description & Syllabus Objectives</label>
                <textarea
                  required
                  rows={3}
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="Outline the core concepts and target learning outcomes..."
                  className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-xs focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div className="border-t border-slate-100 pt-4 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddResourceModal(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700 disabled:opacity-50"
                >
                  {submitting ? 'Publishing...' : 'Publish to Library'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
