import React, { useEffect, useState } from 'react';
import { 
  GraduationCap, 
  Clock, 
  HelpCircle, 
  Flame, 
  ArrowRight, 
  CheckCircle2, 
  AlertTriangle, 
  TrendingUp, 
  Sparkles,
  BookOpen,
  Play
} from 'lucide-react';
import { api } from '../api/client';
import MetricCard from '../components/MetricCard';
import RecommendationBanner from '../components/RecommendationBanner';
import { StudyTimeChart, TopicMasteryChart } from '../components/ChartComponents';
import ResourceModal from '../components/ResourceModal';
import VideoModal from '../components/VideoModal';

export default function StudentDashboard({ onNavigate }) {
  const [dashboardData, setDashboardData] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedResource, setSelectedResource] = useState(null);
  const [watchingResource, setWatchingResource] = useState(null);

  const fetchDashboard = async () => {
    try {
      const [dash, recs, anns] = await Promise.all([
        api.getStudentDashboard(),
        api.getRecommendations(6),
        api.getAnnouncements().catch(() => [])
      ]);
      setDashboardData(dash);
      setRecommendations(recs);
      setAnnouncements(anns || []);
    } catch (err) {
      console.error("Dashboard loading error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent"></div>
          <p className="text-xs font-semibold text-slate-500">Loading your personalized dashboard...</p>
        </div>
      </div>
    );
  }

  const { student, courses, recent_activities, study_time_trend } = dashboardData || {};

  return (
    <div className="space-y-6">
      {/* Announcements Banner */}
      {announcements.length > 0 && (
        <div className="space-y-2">
          {announcements.map((ann) => (
            <div key={ann.id} className="flex items-start gap-3 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-3">
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-white text-[10px] font-bold">📢</span>
              <div>
                <p className="text-xs font-bold text-indigo-900">{ann.title}</p>
                <p className="text-xs text-indigo-700 mt-0.5">{ann.message}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-900 via-indigo-800 to-slate-900 p-6 sm:p-8 text-white shadow-xl">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-indigo-200 backdrop-blur-xs">
              <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
              <span>Skill Level: {student?.skill_level || 'Beginner'}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Welcome back, {student?.full_name}! 👋
            </h1>
            <p className="text-xs sm:text-sm text-indigo-100 max-w-xl leading-relaxed">
              Your personalized learning engine has synthesized fresh recommendations. You currently have{' '}
              <strong className="text-emerald-300 font-bold">{student?.learning_streak_days} days</strong> learning streak!
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => onNavigate('quizzes')}
              className="rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-indigo-950 shadow-md hover:bg-indigo-50 transition"
            >
              Take Assessment
            </button>
            <button
              onClick={() => onNavigate('ai-assistant')}
              className="flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-bold text-white shadow-md hover:bg-emerald-600 transition"
            >
              <Sparkles className="h-4 w-4" />
              <span>Ask SmartLearn AI</span>
            </button>
          </div>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Overall Progress"
          value={`${student?.overall_progress || 0}%`}
          subtitle="Across enrolled courses"
          icon={GraduationCap}
          color="indigo"
          trend={{ positive: true, text: 'Active' }}
        />
        <MetricCard
          title="Study Time Logged"
          value={`${Math.round((student?.total_study_minutes || 0) / 60 * 10) / 10} hrs`}
          subtitle={`${student?.total_study_minutes || 0} total minutes`}
          icon={Clock}
          color="emerald"
        />
        <MetricCard
          title="Quiz Average"
          value={`${student?.avg_quiz_score || 0}%`}
          subtitle={`${student?.completed_quizzes_count || 0} assessments passed`}
          icon={HelpCircle}
          color="amber"
        />
        <MetricCard
          title="Learning Streak"
          value={`${student?.learning_streak_days || 0} Days`}
          subtitle="Keep the momentum going!"
          icon={Flame}
          color="rose"
        />
      </div>

      {/* ML Recommendation Banner (Explainable) */}
      <RecommendationBanner
        recommendations={recommendations}
        onSelectResource={(res) => setSelectedResource(res)}
        onWatchResource={(res) => setWatchingResource(res)}
        onTakeQuiz={() => onNavigate('quizzes')}
      />

      {/* Weak & Strong Topics Analysis Bar */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Weak Topics (Needs Remediation) */}
        <div className="rounded-2xl border border-rose-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-rose-100 text-rose-700">
                <AlertTriangle className="h-4 w-4" />
              </span>
              <h3 className="text-sm font-bold text-slate-900">
                Identified Weak Topics (Remediation Needed)
              </h3>
            </div>
            <span className="rounded bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-700">
              Low Quiz Accuracy
            </span>
          </div>
          <p className="text-xs text-slate-500 mb-4">
            Topics where your recent quiz accuracy fell below 65%. The recommendation engine prioritizes these for remediation.
          </p>

          <div className="space-y-2.5">
            {student?.weak_topics && student.weak_topics.length > 0 ? (
              student.weak_topics.map((topic, i) => (
                <div key={i} className="flex items-center justify-between rounded-xl bg-rose-50/60 p-3 border border-rose-100">
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-rose-500"></span>
                    <span className="text-xs font-bold text-rose-900">{topic}</span>
                  </div>
                  <button
                    onClick={() => {
                      onNavigate('resources');
                    }}
                    className="flex items-center gap-1 text-[11px] font-semibold text-rose-700 hover:text-rose-900"
                  >
                    <span>Practice Resources</span>
                    <ArrowRight className="h-3 w-3" />
                  </button>
                </div>
              ))
            ) : (
              <div className="rounded-xl bg-slate-50 p-4 text-center text-xs text-slate-500">
                No weak topics flagged! Take a quiz to diagnose areas for improvement.
              </div>
            )}
          </div>
        </div>

        {/* Strong Topics (Mastered) */}
        <div className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
                <CheckCircle2 className="h-4 w-4" />
              </span>
              <h3 className="text-sm font-bold text-slate-900">
                Mastered Topics (&gt; 80% Accuracy)
              </h3>
            </div>
            <span className="rounded bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
              High Proficiency
            </span>
          </div>
          <p className="text-xs text-slate-500 mb-4">
            Concepts you've successfully demonstrated high mastery in during interactive assessments.
          </p>

          <div className="space-y-2.5">
            {student?.strong_topics && student.strong_topics.length > 0 ? (
              student.strong_topics.map((topic, i) => (
                <div key={i} className="flex items-center justify-between rounded-xl bg-emerald-50/60 p-3 border border-emerald-100">
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-emerald-500"></span>
                    <span className="text-xs font-bold text-emerald-900">{topic}</span>
                  </div>
                  <span className="text-[11px] font-bold text-emerald-700">Mastered ✓</span>
                </div>
              ))
            ) : (
              <div className="rounded-xl bg-slate-50 p-4 text-center text-xs text-slate-500">
                Complete more quizzes to unlock mastery badges!
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Charts & Learning Activity Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Study Hours Trend */}
        <div className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Weekly Learning Engagement</h3>
              <p className="text-xs text-slate-500">Hours spent studying resources and completing modules</p>
            </div>
            <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-2 py-1 rounded-lg">
              This Week
            </span>
          </div>
          <StudyTimeChart data={study_time_trend} />
        </div>

        {/* Recent Activity Feed */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900 mb-1">Recent Activities</h3>
            <p className="text-xs text-slate-500 mb-4">Real-time learning timeline</p>

            <div className="space-y-3">
              {recent_activities && recent_activities.length > 0 ? (
                recent_activities.map((act) => (
                  <div key={act.id} className="flex items-start gap-3 text-xs">
                    <span className="h-2 w-2 rounded-full bg-indigo-600 mt-1.5 shrink-0"></span>
                    <div className="overflow-hidden">
                      <p className="font-semibold text-slate-800 line-clamp-1">{act.description}</p>
                      <p className="text-[10px] text-slate-400">
                        {new Date(act.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-400">No activities recorded yet.</p>
              )}
            </div>
          </div>

          <button
            onClick={() => onNavigate('analytics')}
            className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
          >
            <span>View Full Learning Analytics</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Enrolled Courses Progress */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h3 className="text-base font-bold text-slate-900">My Enrolled Courses</h3>
            <p className="text-xs text-slate-500">Track and resume your active syllabus progress</p>
          </div>
          <button
            onClick={() => onNavigate('courses')}
            className="text-xs font-bold text-indigo-600 hover:text-indigo-800"
          >
            Explore Catalog →
          </button>
        </div>

        {courses && courses.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {courses.map((course) => (
              <div key={course.id} className="flex flex-col justify-between rounded-xl border border-slate-200 p-4 hover:border-indigo-300 transition">
                <div>
                  <div className="flex items-center justify-between text-[11px] mb-2">
                    <span className="rounded bg-indigo-100 px-2 py-0.5 font-bold text-indigo-700">
                      {course.category}
                    </span>
                    <span className="font-semibold text-slate-500">{course.estimated_hours}h</span>
                  </div>
                  <h4 className="text-sm font-bold text-slate-900 line-clamp-1">{course.title}</h4>
                  
                  {/* Progress Bar */}
                  <div className="mt-3">
                    <div className="flex justify-between text-[11px] font-semibold text-slate-600 mb-1">
                      <span>Progress</span>
                      <span>{Math.round(course.progress_percent)}%</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                      <div 
                        className="h-full rounded-full bg-indigo-600 transition-all duration-500" 
                        style={{ width: `${course.progress_percent}%` }}
                      />
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => onNavigate('courses')}
                  className="mt-4 flex items-center justify-center gap-1.5 rounded-lg bg-slate-50 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition"
                >
                  <span>Continue Course</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-10 text-center">
            <GraduationCap className="h-10 w-10 text-slate-300 mb-3" />
            <p className="text-sm font-semibold text-slate-500">No courses enrolled yet</p>
            <p className="text-xs text-slate-400 mt-1">Browse the course catalog to start learning.</p>
            <button
              onClick={() => onNavigate('courses')}
              className="mt-4 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700 transition"
            >
              Browse Courses
            </button>
          </div>
        )}
      </div>

      {/* Video Player Modal */}
      {watchingResource && (
        <VideoModal
          resource={watchingResource}
          onClose={() => setWatchingResource(null)}
          onViewDetails={(res) => setSelectedResource(res)}
          onTakeQuiz={() => onNavigate('quizzes')}
        />
      )}

      {/* Resource Modal for Study/View */}
      {selectedResource && (
        <ResourceModal
          resource={selectedResource}
          onClose={() => setSelectedResource(null)}
          onTakeQuiz={() => onNavigate('quizzes')}
        />
      )}
    </div>
  );
}
