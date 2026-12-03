import React, { useEffect, useState } from 'react';
import { BookOpen, CheckCircle2, Clock, Layers, Sparkles, Play, Trophy, Lock, ChevronDown, ChevronUp, Video } from 'lucide-react';
import { api } from '../api/client';

export default function CoursesPage({ onNavigate }) {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');
  const [enrollingId, setEnrollingId] = useState(null);
  const [expandedCourse, setExpandedCourse] = useState(null);
  const [courseModules, setCourseModules] = useState({});
  const [modulesLoading, setModulesLoading] = useState(null);
  const [successMsg, setSuccessMsg] = useState('');

  const loadCourses = async () => {
    try {
      const data = await api.getCourses();
      setCourses(data);
    } catch (err) {
      console.error("Failed to load courses:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCourses();
  }, []);

  const handleEnroll = async (courseId, e) => {
    e.stopPropagation();
    setEnrollingId(courseId);
    try {
      await api.enrollCourse(courseId);
      setSuccessMsg('Successfully enrolled! Start learning from the modules below.');
      setTimeout(() => setSuccessMsg(''), 3000);
      await loadCourses();
      handleToggleModules(courseId);
    } catch (err) {
      alert("Enrollment failed: " + err.message);
    } finally {
      setEnrollingId(null);
    }
  };

  const handleToggleModules = async (courseId) => {
    if (expandedCourse === courseId) {
      setExpandedCourse(null);
      return;
    }
    setExpandedCourse(courseId);
    // Load modules from API
    if (!courseModules[courseId]) {
      setModulesLoading(courseId);
      try {
        const data = await api.getCourseModules(courseId);
        setCourseModules(prev => ({ ...prev, [courseId]: data.modules || [] }));
      } catch (err) {
        console.error("Failed to load modules:", err);
      } finally {
        setModulesLoading(null);
      }
    }
  };

  const displayedCourses = activeTab === 'enrolled'
    ? courses.filter(c => c.enrolled)
    : courses;

  const enrolledCount = courses.filter(c => c.enrolled).length;

  const categoryColors = {
    'Machine Learning': 'bg-indigo-100 text-indigo-700',
    'Artificial Intelligence': 'bg-purple-100 text-purple-700',
    'Data Science': 'bg-emerald-100 text-emerald-700',
    'Cloud Computing': 'bg-sky-100 text-sky-700',
    'Python': 'bg-amber-100 text-amber-700',
    'Deep Learning': 'bg-rose-100 text-rose-700',
  };

  const formatDuration = (secs) => {
    const m = Math.floor(secs / 60);
    return `${m} min`;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Courses &amp; My Learning
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Structured curricula with video lessons, gated quizzes, and real progress tracking.
          </p>
        </div>

        <div className="flex items-center rounded-xl bg-slate-200/80 p-1 text-xs font-semibold">
          <button
            onClick={() => setActiveTab('all')}
            className={`rounded-lg px-3 py-1.5 transition ${
              activeTab === 'all' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All Courses ({courses.length})
          </button>
          <button
            onClick={() => setActiveTab('enrolled')}
            className={`rounded-lg px-3 py-1.5 transition ${
              activeTab === 'enrolled' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            My Learning ({enrolledCount})
          </button>
        </div>
      </div>

      {successMsg && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-semibold text-emerald-800">
          {successMsg}
        </div>
      )}

      {loading ? (
        <div className="flex h-64 items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent"></div>
            <p className="text-xs text-slate-500">Loading course catalog...</p>
          </div>
        </div>
      ) : displayedCourses.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center rounded-2xl border border-slate-200 bg-white">
          <BookOpen className="h-12 w-12 text-slate-300 mb-3" />
          <p className="text-sm font-semibold text-slate-500">No courses enrolled yet</p>
          <p className="text-xs text-slate-400 mt-1">Browse the "All Courses" tab to start learning.</p>
          <button
            onClick={() => setActiveTab('all')}
            className="mt-4 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700 transition"
          >
            Browse All Courses
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayedCourses.map((course) => {
            const colorClass = categoryColors[course.category] || 'bg-slate-100 text-slate-700';
            const isExpanded = expandedCourse === course.id;
            const modules = courseModules[course.id] || [];
            const isComplete = course.progress_percent >= 100;
            const isModulesLoading = modulesLoading === course.id;

            return (
              <div
                key={course.id}
                className="flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition hover:shadow-lg"
              >
                <div>
                  <div className="relative">
                    <img
                      src={course.thumbnail || "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800"}
                      alt={course.title}
                      className="h-44 w-full object-cover"
                    />
                    {isComplete && (
                      <div className="absolute inset-0 bg-emerald-600/80 flex items-center justify-center">
                        <div className="text-center text-white">
                          <Trophy className="h-8 w-8 mx-auto mb-1" />
                          <p className="text-xs font-bold">Completed!</p>
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="p-5">
                    <div className="flex items-center justify-between text-[11px] mb-2">
                      <span className={`rounded px-2 py-0.5 font-bold ${colorClass}`}>
                        {course.category}
                      </span>
                      <span className="rounded bg-slate-100 px-2 py-0.5 font-semibold text-slate-600">
                        {course.difficulty}
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-slate-900 leading-snug">
                      {course.title}
                    </h3>

                    <p className="mt-2 text-xs text-slate-500 line-clamp-2 leading-relaxed">
                      {course.description}
                    </p>

                    <div className="mt-4 flex items-center gap-4 text-xs text-slate-500">
                      <span className="flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-slate-400" />
                        {course.estimated_hours} Hours
                      </span>
                      <span className="flex items-center gap-1">
                        <Layers className="h-3.5 w-3.5 text-slate-400" />
                        {course.modules_count} Modules
                      </span>
                    </div>

                    {course.enrolled && (
                      <div className="mt-4 pt-3 border-t border-slate-100">
                        <div className="flex justify-between text-[11px] font-semibold text-slate-600 mb-1">
                          <span>Course Progress</span>
                          <span className={isComplete ? 'text-emerald-600' : ''}>
                            {Math.round(course.progress_percent)}%
                          </span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                          <div
                            className={`h-full rounded-full transition-all duration-700 ${isComplete ? 'bg-emerald-500' : 'bg-indigo-600'}`}
                            style={{ width: `${course.progress_percent}%` }}
                          />
                        </div>
                      </div>
                    )}

                    {/* Real Modules List */}
                    {course.enrolled && isExpanded && (
                      <div className="mt-4 space-y-1.5">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                          Course Modules
                        </p>
                        {isModulesLoading ? (
                          <div className="flex items-center justify-center py-4">
                            <div className="h-4 w-4 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent"></div>
                          </div>
                        ) : modules.length > 0 ? (
                          modules.map((mod, idx) => {
                            const isDone = mod.completed;
                            const isLocked = !mod.unlocked;
                            const isCurrent = mod.unlocked && !mod.completed;
                            return (
                              <button
                                key={mod.id}
                                onClick={() => {
                                  if (!isLocked) {
                                    onNavigate('module-player', { courseId: course.id, moduleId: mod.id });
                                  }
                                }}
                                disabled={isLocked}
                                className={`flex items-center gap-2 rounded-lg px-3 py-2 text-xs w-full text-left transition ${
                                  isDone
                                    ? 'bg-emerald-50 text-emerald-700'
                                    : isCurrent
                                    ? 'bg-indigo-50 text-indigo-700 font-semibold border border-indigo-200 hover:bg-indigo-100'
                                    : 'bg-slate-50 text-slate-400 cursor-not-allowed'
                                }`}
                              >
                                {isDone ? (
                                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                                ) : isCurrent ? (
                                  <Play className="h-4 w-4 shrink-0 text-indigo-600" />
                                ) : (
                                  <Lock className="h-4 w-4 shrink-0 text-slate-300" />
                                )}
                                <span className="truncate flex-1">
                                  {idx + 1}. {mod.title}
                                </span>
                                <span className="text-[10px] font-medium text-slate-400 shrink-0">
                                  {formatDuration(mod.duration_seconds)}
                                </span>
                              </button>
                            );
                          })
                        ) : (
                          <p className="text-xs text-slate-400 py-2">No modules found.</p>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                <div className="p-5 pt-0 space-y-2">
                  {course.enrolled ? (
                    <>
                      <button
                        onClick={() => handleToggleModules(course.id)}
                        className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition"
                      >
                        <Layers className="h-3.5 w-3.5" />
                        <span>{isExpanded ? 'Hide Modules' : 'View Modules'}</span>
                        {isExpanded ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
                      </button>

                      {/* Find the first unlocked incomplete module to resume */}
                      {!isComplete && modules.length > 0 && (
                        (() => {
                          const resumeMod = modules.find(m => m.unlocked && !m.completed);
                          if (resumeMod) {
                            return (
                              <button
                                onClick={() => onNavigate('module-player', { courseId: course.id, moduleId: resumeMod.id })}
                                className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-slate-900 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-slate-800 transition"
                              >
                                <Video className="h-3.5 w-3.5" />
                                <span>Resume: Module {resumeMod.order_index + 1}</span>
                              </button>
                            );
                          }
                          return null;
                        })()
                      )}

                      {isComplete && (
                        <button
                          onClick={() => onNavigate('quizzes')}
                          className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-emerald-700 transition"
                        >
                          <Trophy className="h-3.5 w-3.5" />
                          <span>Take Final Assessment</span>
                        </button>
                      )}
                    </>
                  ) : (
                    <button
                      onClick={(e) => handleEnroll(course.id, e)}
                      disabled={enrollingId === course.id}
                      className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-indigo-600 py-2.5 text-xs font-bold text-white shadow-md shadow-indigo-100 hover:bg-indigo-700 transition disabled:opacity-50"
                    >
                      {enrollingId === course.id ? (
                        <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                      ) : (
                        <Sparkles className="h-3.5 w-3.5" />
                      )}
                      <span>{enrollingId === course.id ? 'Enrolling...' : 'Enroll Now (Free)'}</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
