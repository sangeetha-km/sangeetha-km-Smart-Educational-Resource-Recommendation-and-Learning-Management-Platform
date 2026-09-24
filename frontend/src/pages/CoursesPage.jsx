import React, { useEffect, useState } from 'react';
import { BookOpen, CheckCircle, Clock, Layers, ArrowRight, Sparkles } from 'lucide-react';
import { api } from '../api/client';

export default function CoursesPage({ onNavigate }) {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all'); // all, enrolled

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

  const handleEnroll = async (courseId) => {
    try {
      await api.enrollCourse(courseId);
      loadCourses();
    } catch (err) {
      alert("Enrollment failed: " + err.message);
    }
  };

  const displayedCourses = activeTab === 'enrolled' 
    ? courses.filter(c => c.enrolled)
    : courses;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Courses & My Learning
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Structured curricula in AI, Data Science, Cloud, IoT, and UN SDG 4 Education.
          </p>
        </div>

        {/* Tab switch */}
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
            Enrolled ({courses.filter(c => c.enrolled).length})
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex h-64 items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayedCourses.map((course) => (
            <div 
              key={course.id}
              className="flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition hover:shadow-lg"
            >
              <div>
                <img 
                  src={course.thumbnail || "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800"} 
                  alt={course.title}
                  className="h-44 w-full object-cover"
                />
                <div className="p-5">
                  <div className="flex items-center justify-between text-[11px] mb-2">
                    <span className="rounded bg-indigo-100 px-2 py-0.5 font-bold text-indigo-700">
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
                        <span>Course Completion</span>
                        <span>{Math.round(course.progress_percent)}%</span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                        <div 
                          className="h-full rounded-full bg-emerald-500 transition-all duration-500" 
                          style={{ width: `${course.progress_percent}%` }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="p-5 pt-0">
                {course.enrolled ? (
                  <button
                    onClick={() => onNavigate('resources')}
                    className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-slate-900 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-slate-800 transition"
                  >
                    <span>Resume Course Modules</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                ) : (
                  <button
                    onClick={() => handleEnroll(course.id)}
                    className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-indigo-600 py-2.5 text-xs font-bold text-white shadow-md shadow-indigo-100 hover:bg-indigo-700 transition"
                  >
                    <span>Enroll Now (Free)</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
