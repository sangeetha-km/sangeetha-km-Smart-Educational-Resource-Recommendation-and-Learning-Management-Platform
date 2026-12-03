import React, { useEffect, useState } from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  Clock, 
  Award, 
  CheckCircle2, 
  AlertTriangle, 
  PieChart,
  BookOpen
} from 'lucide-react';
import { api } from '../api/client';
import MetricCard from '../components/MetricCard';
import { StudyTimeChart, QuizScoreTrendChart, TopicMasteryChart } from '../components/ChartComponents';

export default function AnalyticsPage() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadAnalytics() {
      try {
        const data = await api.getStudentAnalytics();
        setAnalytics(data);
      } catch (err) {
        console.error("Failed to load analytics:", err);
      } finally {
        setLoading(false);
      }
    }
    loadAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent"></div>
      </div>
    );
  }

  const {
    total_study_minutes,
    courses_enrolled,
    quizzes_taken,
    resources_viewed,
    learning_streak_days,
    weak_topics,
    strong_topics,
    quiz_score_trend,
    topic_mastery,
    subject_distribution,
    weekly_hours
  } = analytics || {};

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Personal Learning Analytics
        </h1>
        <p className="mt-1 text-xs text-slate-500">
          In-depth empirical insights into your cognitive progress, study habits, and skill mastery.
        </p>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Total Study Hours"
          value={`${Math.round((total_study_minutes || 0) / 60 * 10) / 10}h`}
          subtitle="Logged across resources"
          icon={Clock}
          color="indigo"
        />
        <MetricCard
          title="Assessments Taken"
          value={quizzes_taken || 0}
          subtitle="Diagnostic tests"
          icon={Award}
          color="emerald"
        />
        <MetricCard
          title="Resources Mastered"
          value={resources_viewed || 0}
          subtitle="Articles, videos, notes"
          icon={BookOpen}
          color="amber"
        />
        <MetricCard
          title="Active Streak"
          value={`${learning_streak_days || 0} Days`}
          subtitle="Continuous learning"
          icon={TrendingUp}
          color="rose"
        />
      </div>

      {/* Charts Row 1: Quiz Progression & Study Time */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Assessment Score Progression</h3>
              <p className="text-xs text-slate-500">Demonstrating cognitive growth over sequential attempts</p>
            </div>
            <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-800">
              Score History
            </span>
          </div>
          <QuizScoreTrendChart attempts={quiz_score_trend} />
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Topic Mastery Breakdown</h3>
              <p className="text-xs text-slate-500">Empirical accuracy across evaluated concepts</p>
            </div>
            <span className="rounded-md bg-indigo-100 px-2 py-0.5 text-[11px] font-bold text-indigo-800">
              Proficiency
            </span>
          </div>
          <TopicMasteryChart topics={topic_mastery} />
        </div>
      </div>

      {/* Row 2: Subject Time Allocation & Weak/Strong Signals */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Subject Allocation */}
        <div className="lg:col-span-1 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <h3 className="text-sm font-bold text-slate-900 mb-1">Subject Time Distribution</h3>
          <p className="text-xs text-slate-500 mb-4">Hours allocated per tech discipline</p>

          <div className="space-y-3.5">
            {subject_distribution && subject_distribution.length > 0 ? (
              subject_distribution.map((sub, i) => (
                <div key={i}>
                  <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                    <span>{sub.subject}</span>
                    <span>{sub.hours} hrs ({sub.percentage}%)</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-indigo-600"
                      style={{ width: `${sub.percentage}%` }}
                    />
                  </div>
                </div>
              ))
            ) : (
              <div className="flex items-center justify-center py-6">
                <p className="text-xs text-slate-400">Study some resources to see your time distribution.</p>
              </div>
            )}
          </div>
        </div>

        {/* Weekly Progression Table */}
        <div className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <h3 className="text-sm font-bold text-slate-900 mb-1">Weekly Velocity & Retention</h3>
          <p className="text-xs text-slate-500 mb-4">Correlation between study commitment and test scores</p>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500 border-b border-slate-100">
                <tr>
                  <th className="py-2.5 px-3">Period</th>
                  <th className="py-2.5 px-3">Study Hours</th>
                  <th className="py-2.5 px-3">Quiz Average</th>
                  <th className="py-2.5 px-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {weekly_hours && weekly_hours.map((w, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/50">
                    <td className="py-3 px-3 font-semibold text-slate-900">{w.week}</td>
                    <td className="py-3 px-3">{w.study_hours} hrs</td>
                    <td className="py-3 px-3 font-bold text-emerald-600">
                      {w.quiz_avg !== null && w.quiz_avg !== undefined ? `${w.quiz_avg}%` : '—'}
                    </td>
                    <td className="py-3 px-3">
                      {w.quiz_avg !== null && w.quiz_avg !== undefined ? (
                        <span className="inline-flex rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                          {w.quiz_avg >= 80 ? 'Mastery Tier' : 'Proficient Tier'}
                        </span>
                      ) : (
                        <span className="inline-flex rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-500">
                          No quizzes
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
