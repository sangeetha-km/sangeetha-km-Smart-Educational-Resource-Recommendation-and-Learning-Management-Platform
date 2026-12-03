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
  Cpu,
  X,
  Sparkles,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { api } from '../api/client';
import MetricCard from '../components/MetricCard';

export default function TeacherDashboard({ onNavigate }) {
  const [summary, setSummary] = useState(null);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddResourceModal, setShowAddResourceModal] = useState(false);
  const [showCreateQuizModal, setShowCreateQuizModal] = useState(false);
  const [showMyStudents, setShowMyStudents] = useState(false);
  const [myStudents, setMyStudents] = useState([]);
  const [myStudentsLoading, setMyStudentsLoading] = useState(false);

  // New Resource Form
  const [newTitle, setNewTitle] = useState('');
  const [newSubject, setNewSubject] = useState('Machine Learning');
  const [newTopic, setNewTopic] = useState('');
  const [newDifficulty, setNewDifficulty] = useState('Beginner');
  const [newType, setNewType] = useState('Video');
  const [newDesc, setNewDesc] = useState('');
  const [newTime, setNewTime] = useState(15);
  const [submitting, setSubmitting] = useState(false);

  // Create Quiz form
  const [quizTitle, setQuizTitle] = useState('');
  const [quizSubject, setQuizSubject] = useState('Machine Learning');
  const [quizTopic, setQuizTopic] = useState('');
  const [quizDifficulty, setQuizDifficulty] = useState('Beginner');
  const [quizDesc, setQuizDesc] = useState('');
  const [quizTimeLimit, setQuizTimeLimit] = useState(15);
  const [quizPassingScore, setQuizPassingScore] = useState(60);
  const [quizQuestions, setQuizQuestions] = useState([
    { question_text: '', topic: '', options: ['', '', '', ''], correct_answer: 0, explanation: '' }
  ]);
  const [quizSubmitting, setQuizSubmitting] = useState(false);
  const [aiGenerating, setAiGenerating] = useState(false);
  const [quizSuccess, setQuizSuccess] = useState('');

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

  const handleLoadMyStudents = async () => {
    if (showMyStudents) { setShowMyStudents(false); return; }
    setMyStudentsLoading(true);
    setShowMyStudents(true);
    try {
      const data = await api.getMyStudents();
      setMyStudents(data);
    } catch (err) {
      console.error('Failed to load my students:', err);
      setMyStudents([]);
    } finally {
      setMyStudentsLoading(false);
    }
  };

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
        tags: [newSubject.toLowerCase(), newTopic.toLowerCase(), newDifficulty.toLowerCase()]
      });
      setShowAddResourceModal(false);
      setNewTitle(''); setNewTopic(''); setNewDesc('');
      alert('✓ Resource created successfully and integrated into the ML recommender!');
      loadData();
    } catch (err) {
      alert('Failed to create resource: ' + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const addQuestion = () => {
    setQuizQuestions([
      ...quizQuestions,
      { question_text: '', topic: quizTopic, options: ['', '', '', ''], correct_answer: 0, explanation: '' }
    ]);
  };

  const removeQuestion = (idx) => {
    if (quizQuestions.length <= 1) return;
    setQuizQuestions(quizQuestions.filter((_, i) => i !== idx));
  };

  const updateQuestion = (idx, field, value) => {
    setQuizQuestions(quizQuestions.map((q, i) => i === idx ? { ...q, [field]: value } : q));
  };

  const updateOption = (qIdx, optIdx, value) => {
    setQuizQuestions(quizQuestions.map((q, i) => {
      if (i !== qIdx) return q;
      const opts = [...q.options];
      opts[optIdx] = value;
      return { ...q, options: opts };
    }));
  };

  const handleAIGenerate = async () => {
    if (!quizTopic) { alert('Please enter a topic first'); return; }
    setAiGenerating(true);
    try {
      const result = await api.aiGenerateQuiz({
        topic: quizTopic,
        num_questions: 4,
        difficulty: quizDifficulty
      });
      if (result.generated_questions && result.generated_questions.length > 0) {
        setQuizQuestions(result.generated_questions.map(q => ({
          ...q,
          options: q.options.map(String)
        })));
      }
    } catch (err) {
      alert('AI generation failed: ' + err.message);
    } finally {
      setAiGenerating(false);
    }
  };

  const handleCreateQuiz = async (e) => {
    e.preventDefault();
    // Validate questions
    for (const q of quizQuestions) {
      if (!q.question_text.trim()) { alert('All questions need text'); return; }
      if (q.options.some(o => !o.trim())) { alert('All options must be filled'); return; }
    }
    setQuizSubmitting(true);
    try {
      await api.createQuiz({
        title: quizTitle,
        subject: quizSubject,
        topic: quizTopic,
        difficulty: quizDifficulty,
        description: quizDesc,
        time_limit_minutes: parseInt(quizTimeLimit),
        passing_score: parseFloat(quizPassingScore),
        questions: quizQuestions.map(q => ({
          ...q,
          topic: q.topic || quizTopic,
          correct_answer: parseInt(q.correct_answer)
        }))
      });
      setQuizSuccess('Quiz submitted for admin review! It will appear in the quiz bank once approved.');
      setShowCreateQuizModal(false);
      // Reset form
      setQuizTitle(''); setQuizTopic(''); setQuizDesc('');
      setQuizQuestions([{ question_text: '', topic: '', options: ['', '', '', ''], correct_answer: 0, explanation: '' }]);
      loadData();
    } catch (err) {
      alert('Failed to create quiz: ' + err.message);
    } finally {
      setQuizSubmitting(false);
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

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => setShowCreateQuizModal(true)}
            className="flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-bold text-amber-800 hover:bg-amber-100 shadow-xs transition"
          >
            <HelpCircle className="h-3.5 w-3.5" />
            <span>Create Quiz</span>
          </button>

          <button
            onClick={() => setShowAddResourceModal(true)}
            className="flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-indigo-700 transition"
          >
            <Plus className="h-4 w-4" />
            <span>Add Resource</span>
          </button>
        </div>
      </div>

      {/* Quiz success banner */}
      {quizSuccess && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 flex items-start gap-3">
          <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-bold text-emerald-800">Quiz Submitted!</p>
            <p className="text-xs text-emerald-700 mt-0.5">{quizSuccess}</p>
          </div>
          <button onClick={() => setQuizSuccess('')} className="ml-auto text-emerald-400 hover:text-emerald-600">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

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

      {/* Top Weak Topics */}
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
          <span className="text-xs text-rose-700 font-semibold">Aggregated from Quiz Attempts</span>
        </div>
        <p className="text-xs text-slate-500 mb-4">
          The following topics had the highest failure rates among active students.
        </p>

        {summary?.top_weak_topics && summary.top_weak_topics.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {summary.top_weak_topics.map((item, idx) => (
              <div key={idx} className="rounded-xl border border-rose-100 bg-rose-50/60 p-3.5 flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-rose-950">{item.topic}</p>
                  <p className="text-[10px] text-rose-700 mt-0.5">{item.students_affected} students flagged</p>
                </div>
                <span className="rounded bg-rose-200/80 px-2 py-0.5 text-[10px] font-bold text-rose-900">Priority</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-xl bg-emerald-50 border border-emerald-100 p-4 text-center text-xs text-emerald-700 font-semibold">
            ✓ No widespread weak topics detected. Students are performing well!
          </div>
        )}
      </div>

      {/* My Students (enrolled in my courses) */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900">My Students (Enrolled in My Courses)</h3>
            <p className="text-xs text-slate-500">Students enrolled in courses you teach</p>
          </div>
          <button
            onClick={handleLoadMyStudents}
            className="flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-800"
          >
            <span>{showMyStudents ? 'Hide' : 'Show'}</span>
            {showMyStudents ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          </button>
        </div>

        {showMyStudents && (
          myStudentsLoading ? (
            <div className="flex justify-center py-6">
              <div className="h-6 w-6 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent"></div>
            </div>
          ) : myStudents.length === 0 ? (
            <div className="rounded-xl bg-slate-50 border border-slate-100 p-6 text-center">
              <GraduationCap className="h-8 w-8 text-slate-300 mx-auto mb-2" />
              <p className="text-sm font-semibold text-slate-500">No students enrolled in your courses yet</p>
              <p className="text-xs text-slate-400 mt-1">Once students enroll, they'll appear here with progress details.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500 border-b border-slate-100">
                  <tr>
                    <th className="py-2.5 px-3">Student</th>
                    <th className="py-2.5 px-3">Course</th>
                    <th className="py-2.5 px-3">Progress</th>
                    <th className="py-2.5 px-3">Quiz Avg</th>
                    <th className="py-2.5 px-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {myStudents.map((s, i) => (
                    <tr key={i} className="hover:bg-slate-50/50">
                      <td className="py-3 px-3 font-semibold text-slate-900">
                        <p>{s.full_name}</p>
                        <p className="text-[10px] text-slate-400 font-normal">{s.email}</p>
                      </td>
                      <td className="py-3 px-3">{s.course_title}</td>
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-2">
                          <div className="h-1.5 w-16 rounded-full bg-slate-100">
                            <div className="h-full rounded-full bg-indigo-500" style={{ width: `${s.progress_percent}%` }} />
                          </div>
                          <span className="font-semibold">{Math.round(s.progress_percent)}%</span>
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <span className={`font-bold ${s.average_score >= 70 ? 'text-emerald-600' : 'text-rose-600'}`}>
                          {s.average_score}%
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        <span className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          s.badge === 'On Track' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                        }`}>
                          {s.badge}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        )}
      </div>

      {/* Student Performance Roster */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900">All Students – Diagnostic Performance</h3>
            <p className="text-xs text-slate-500">Track individual learner trajectories and weak points</p>
          </div>
          <span className="text-xs text-slate-400 font-medium">{students.length} Learners Tracked</span>
        </div>

        {students.length === 0 ? (
          <div className="rounded-xl bg-slate-50 border border-slate-100 p-6 text-center">
            <Users className="h-8 w-8 text-slate-300 mx-auto mb-2" />
            <p className="text-sm font-semibold text-slate-500">No student data yet</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500 border-b border-slate-100">
                <tr>
                  <th className="py-2.5 px-3">Student Name</th>
                  <th className="py-2.5 px-3">Skill Level</th>
                  <th className="py-2.5 px-3">Study Time</th>
                  <th className="py-2.5 px-3">Quiz Average</th>
                  <th className="py-2.5 px-3">Weak Areas</th>
                  <th className="py-2.5 px-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {students.map((std) => (
                  <tr key={std.id} className="hover:bg-slate-50/50">
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-2.5">
                        <img
                          src={std.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(std.full_name)}`}
                          alt={std.full_name}
                          className="h-7 w-7 rounded-full object-cover border border-slate-200"
                          onError={(e) => { e.target.onerror = null; e.target.src = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(std.full_name)}`; }}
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
                            <span key={i} className="rounded bg-rose-50 border border-rose-200 px-1.5 py-0.5 text-[10px] font-semibold text-rose-700">{wt}</span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-[11px] text-emerald-600">On Track ✓</span>
                      )}
                    </td>
                    <td className="py-3 px-3">
                      <span className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        std.status === 'Needs Help' ? 'bg-rose-100 text-rose-800' : 'bg-emerald-100 text-emerald-800'
                      }`}>
                        {std.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create Quiz Modal */}
      {showCreateQuizModal && (
        <div className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-8 bg-slate-900/60 backdrop-blur-sm overflow-y-auto">
          <div className="relative w-full max-w-2xl rounded-2xl bg-white shadow-2xl border border-slate-200 mb-8">
            <div className="flex items-center justify-between border-b border-slate-200 p-5 bg-slate-50 rounded-t-2xl">
              <div>
                <h3 className="text-base font-bold text-slate-900">Create New Quiz</h3>
                <p className="text-xs text-slate-500 mt-0.5">Submitted quizzes require admin approval before going live</p>
              </div>
              <button onClick={() => setShowCreateQuizModal(false)} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-200">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateQuiz} className="p-6 space-y-5">
              {/* Meta */}
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Quiz Title *</label>
                  <input required value={quizTitle} onChange={e => setQuizTitle(e.target.value)} placeholder="e.g. Introduction to Neural Networks"
                    className="w-full rounded-xl border border-slate-200 p-2.5 text-xs focus:border-indigo-500 focus:outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Subject *</label>
                  <select value={quizSubject} onChange={e => setQuizSubject(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white p-2.5 text-xs focus:border-indigo-500 focus:outline-none">
                    {['Machine Learning','Artificial Intelligence','Data Science','Cloud Computing','Big Data Analytics'].map(s => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Topic *</label>
                  <input required value={quizTopic} onChange={e => setQuizTopic(e.target.value)} placeholder="e.g. Backpropagation"
                    className="w-full rounded-xl border border-slate-200 p-2.5 text-xs focus:border-indigo-500 focus:outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Difficulty</label>
                  <select value={quizDifficulty} onChange={e => setQuizDifficulty(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white p-2.5 text-xs focus:border-indigo-500 focus:outline-none">
                    {['Beginner','Intermediate','Advanced'].map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Time Limit (mins)</label>
                  <input type="number" min="5" max="60" value={quizTimeLimit} onChange={e => setQuizTimeLimit(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 p-2.5 text-xs focus:border-indigo-500 focus:outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Passing Score (%)</label>
                  <input type="number" min="50" max="100" value={quizPassingScore} onChange={e => setQuizPassingScore(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 p-2.5 text-xs focus:border-indigo-500 focus:outline-none" />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Description *</label>
                  <textarea required rows={2} value={quizDesc} onChange={e => setQuizDesc(e.target.value)} placeholder="What does this quiz assess?"
                    className="w-full rounded-xl border border-slate-200 p-2.5 text-xs focus:border-indigo-500 focus:outline-none" />
                </div>
              </div>

              {/* AI Generate button */}
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-slate-800">Questions ({quizQuestions.length})</h4>
                <div className="flex items-center gap-2">
                  <button type="button" onClick={handleAIGenerate} disabled={aiGenerating || !quizTopic}
                    className="flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50">
                    <Sparkles className="h-3.5 w-3.5" />
                    {aiGenerating ? 'Generating…' : 'AI Generate Questions'}
                  </button>
                  <button type="button" onClick={addQuestion}
                    className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                    <Plus className="h-3.5 w-3.5" />
                    Add Question
                  </button>
                </div>
              </div>

              {/* Questions */}
              <div className="space-y-4 max-h-64 overflow-y-auto pr-1">
                {quizQuestions.map((q, qi) => (
                  <div key={qi} className="rounded-xl border border-slate-200 p-4 space-y-3 relative">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-600">Q{qi + 1}</span>
                      {quizQuestions.length > 1 && (
                        <button type="button" onClick={() => removeQuestion(qi)} className="text-slate-300 hover:text-rose-500">
                          <X className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                    <input required value={q.question_text} onChange={e => updateQuestion(qi, 'question_text', e.target.value)}
                      placeholder="Question text…"
                      className="w-full rounded-lg border border-slate-200 p-2 text-xs focus:border-indigo-500 focus:outline-none" />
                    <div className="grid grid-cols-2 gap-2">
                      {q.options.map((opt, oi) => (
                        <div key={oi} className="flex items-center gap-1.5">
                          <input type="radio" name={`correct-${qi}`} checked={q.correct_answer === oi}
                            onChange={() => updateQuestion(qi, 'correct_answer', oi)} className="accent-emerald-600" />
                          <input required value={opt} onChange={e => updateOption(qi, oi, e.target.value)}
                            placeholder={`Option ${oi + 1}`}
                            className="flex-1 rounded-lg border border-slate-200 p-1.5 text-xs focus:border-indigo-500 focus:outline-none" />
                        </div>
                      ))}
                    </div>
                    <input value={q.explanation} onChange={e => updateQuestion(qi, 'explanation', e.target.value)}
                      placeholder="Explanation (shown after quiz)"
                      className="w-full rounded-lg border border-slate-200 p-2 text-xs focus:border-indigo-500 focus:outline-none" />
                  </div>
                ))}
              </div>

              <div className="border-t border-slate-100 pt-4 flex justify-end gap-2">
                <button type="button" onClick={() => setShowCreateQuizModal(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50">Cancel</button>
                <button type="submit" disabled={quizSubmitting}
                  className="rounded-xl bg-amber-600 px-4 py-2 text-xs font-bold text-white hover:bg-amber-700 disabled:opacity-50">
                  {quizSubmitting ? 'Submitting…' : 'Submit for Approval'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Resource Modal */}
      {showAddResourceModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="relative flex flex-col max-h-[90vh] w-full max-w-xl overflow-hidden rounded-2xl bg-white shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between border-b border-slate-200 p-5 bg-slate-50">
              <h3 className="text-base font-bold text-slate-900">Publish Educational Resource</h3>
              <button onClick={() => setShowAddResourceModal(false)} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-200">✕</button>
            </div>

            <form onSubmit={handleCreateResource} className="flex-1 overflow-y-auto p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700">Resource Title</label>
                <input type="text" required value={newTitle} onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Mastering Multidimensional Python Arrays"
                  className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-xs focus:border-indigo-500 focus:outline-none" />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Subject</label>
                  <select value={newSubject} onChange={(e) => setNewSubject(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white p-2.5 text-xs focus:border-indigo-500 focus:outline-none">
                    <option>Machine Learning</option><option>Artificial Intelligence</option>
                    <option>Big Data Analytics</option><option>IoT</option>
                    <option>Cloud Computing</option><option>Data Science</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Topic</label>
                  <input type="text" required value={newTopic} onChange={(e) => setNewTopic(e.target.value)}
                    placeholder="e.g. Python Arrays"
                    className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-xs focus:border-indigo-500 focus:outline-none" />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Difficulty</label>
                  <select value={newDifficulty} onChange={(e) => setNewDifficulty(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white p-2.5 text-xs focus:border-indigo-500 focus:outline-none">
                    <option>Beginner</option><option>Intermediate</option><option>Advanced</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Format</label>
                  <select value={newType} onChange={(e) => setNewType(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white p-2.5 text-xs focus:border-indigo-500 focus:outline-none">
                    <option>Video</option><option>PDF</option><option>Article</option>
                    <option>Note</option><option>Practice Question</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Est. Mins</label>
                  <input type="number" value={newTime} onChange={(e) => setNewTime(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-xs focus:border-indigo-500 focus:outline-none" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">Description</label>
                <textarea required rows={3} value={newDesc} onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="Outline the core concepts and target learning outcomes..."
                  className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-xs focus:border-indigo-500 focus:outline-none" />
              </div>

              <div className="border-t border-slate-100 pt-4 flex justify-end gap-2">
                <button type="button" onClick={() => setShowAddResourceModal(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50">Cancel</button>
                <button type="submit" disabled={submitting}
                  className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700 disabled:opacity-50">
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
