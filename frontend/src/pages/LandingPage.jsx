import React from 'react';
import { 
  Sparkles, 
  Brain, 
  Database, 
  Cpu, 
  Globe2, 
  ArrowRight, 
  CheckCircle, 
  Award, 
  Users, 
  BookOpen, 
  ShieldCheck,
  TrendingUp,
  GraduationCap
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LandingPage({ onNavigate }) {
  const { user, quickLogin } = useAuth();

  return (
    <div className="flex flex-col min-h-screen bg-white">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-20 sm:pt-20 sm:pb-28 bg-gradient-to-b from-indigo-50/70 via-white to-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto">
            {/* Pill */}
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50/80 px-4 py-1.5 text-xs font-semibold text-indigo-700 shadow-xs mb-6">
              <Sparkles className="h-4 w-4 text-indigo-600" />
              <span>Next-Gen AI Personalized Learning Platform</span>
            </div>

            <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-6xl sm:leading-tight">
              Master Tomorrow's Tech with <span className="bg-gradient-to-r from-indigo-600 via-indigo-500 to-emerald-500 bg-clip-text text-transparent">SmartLearn AI</span>
            </h1>

            <p className="mt-6 text-lg text-slate-600 leading-relaxed max-w-2xl mx-auto">
              Empowering students through <strong>Scikit-Learn Content-Based Recommendations</strong>, 
              interactive quizzes, <strong>SmartLearn AI</strong> tutor, <strong>Big Data Analytics</strong>, 
              and <strong>Classroom IoT Telemetry</strong> aligned with <strong>UN SDG 4</strong>.
            </p>

            {/* CTA Buttons */}
            <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
              {user ? (
                <button
                  onClick={() => onNavigate('dashboard')}
                  className="flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition"
                >
                  <span>Go to Your Dashboard</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              ) : (
                <>
                  <button
                    onClick={() => onNavigate('signup')}
                    className="flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition"
                  >
                    <span>Get Started Free</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => onNavigate('login')}
                    className="rounded-xl border border-slate-300 bg-white px-6 py-3.5 text-sm font-bold text-slate-700 hover:bg-slate-50 transition"
                  >
                    Sign In with Demo Roles
                  </button>
                </>
              )}
            </div>

            {/* Quick Demo Switcher Strip */}
            <div className="mt-10 pt-6 border-t border-slate-200/60 flex flex-wrap items-center justify-center gap-2 text-xs text-slate-500">
              <span className="font-semibold text-slate-700">Quick 1-Click Evaluation:</span>
              <button 
                onClick={() => { quickLogin('student'); onNavigate('dashboard'); }}
                className="rounded-lg bg-indigo-50 border border-indigo-200 px-3 py-1 font-semibold text-indigo-700 hover:bg-indigo-100"
              >
                Log in as Student (Alex)
              </button>
              <button 
                onClick={() => { quickLogin('teacher'); onNavigate('teacher-dashboard'); }}
                className="rounded-lg bg-amber-50 border border-amber-200 px-3 py-1 font-semibold text-amber-700 hover:bg-amber-100"
              >
                Log in as Teacher (Dr. Vance)
              </button>
              <button 
                onClick={() => { quickLogin('admin'); onNavigate('admin-dashboard'); }}
                className="rounded-lg bg-rose-50 border border-rose-200 px-3 py-1 font-semibold text-rose-700 hover:bg-rose-100"
              >
                Log in as Admin (Sarah)
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Pillars Section */}
      <section className="py-16 bg-slate-50 border-y border-slate-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Engineered with High-Impact Technologies
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              SmartLearn integrates cutting-edge pedagogical tools and modern engineering paradigms.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* ML Recommendations */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs hover:shadow-md transition">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600 mb-4">
                <Brain className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">Machine Learning Recommendations</h3>
              <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                Powered by Scikit-Learn TF-IDF vectorization and cosine similarity. Automatically identifies struggling topics 
                from quiz mistakes (e.g. <em>Python Arrays</em>) and dynamically serves tailored remediation resources with clear explanations.
              </p>
            </div>

            {/* SmartLearn AI */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs hover:shadow-md transition">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600 mb-4">
                <Sparkles className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">SmartLearn AI Assistant</h3>
              <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                Your 24/7 conversational tutor. Delivers plain-English concept breakdowns, code examples, customized 
                practice questions, and multi-day study schedules.
              </p>
            </div>

            {/* Big Data Analytics */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs hover:shadow-md transition">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-blue-600 mb-4">
                <Database className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">Big Data Analytics</h3>
              <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                Enterprise data engine simulating 1.4M+ student interactions. Visualizes hourly engagement patterns, 
                retention funnels, and features an Apache Spark / PySpark batch processing pipeline specification.
              </p>
            </div>

            {/* IoT Telemetry */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs hover:shadow-md transition">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-100 text-amber-600 mb-4">
                <Cpu className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">IoT Classroom Monitoring</h3>
              <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                Real-time simulated telemetry for classroom temperature, humidity, noise decibels, CO2 levels, and occupancy. 
                Ready for physical ESP32/Arduino integration via REST API.
              </p>
            </div>

            {/* UN SDG 4 */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs hover:shadow-md transition">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-rose-100 text-rose-600 mb-4">
                <Globe2 className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">UN SDG 4: Quality Education</h3>
              <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                Directly aligns with United Nations Goal 4: providing inclusive, open, and equitable high-quality digital 
                education for lifelong learning and eliminating geographical barriers.
              </p>
            </div>

            {/* Role-Based Portals */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs hover:shadow-md transition">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-100 text-purple-600 mb-4">
                <Users className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">Role-Based Portals</h3>
              <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                Tailored user experiences for Students (personalized dashboard, quizzes, streak), Teachers (course builder, 
                gradebook, at-risk alerts), and Admins (system health, user governance).
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Courses Showcase */}
      <section className="py-16 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">Curriculum Highlights</span>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Explore Industry-Relevant Tech Paths
              </h2>
            </div>
            <button
              onClick={() => onNavigate('courses')}
              className="mt-4 sm:mt-0 flex items-center gap-1.5 text-xs font-bold text-indigo-600 hover:text-indigo-800"
            >
              <span>View All Courses</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs hover:shadow-lg transition">
              <img 
                src="https://images.unsplash.com/photo-1555949963-ff9fe0c870eb?w=800" 
                alt="Machine Learning" 
                className="h-44 w-full object-cover"
              />
              <div className="p-5">
                <span className="rounded bg-indigo-100 px-2 py-0.5 text-[10px] font-bold text-indigo-700">Machine Learning</span>
                <h4 className="mt-2 text-base font-bold text-slate-900">Machine Learning Foundations</h4>
                <p className="mt-1 text-xs text-slate-500 line-clamp-2">Master supervised models, regression, decision trees, and Scikit-Learn evaluation.</p>
                <div className="mt-4 flex items-center justify-between text-xs text-slate-500 pt-3 border-t border-slate-100">
                  <span>14.0 Hours</span>
                  <span className="font-semibold text-emerald-600">Beginner Friendly</span>
                </div>
              </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs hover:shadow-lg transition">
              <img 
                src="https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800" 
                alt="Big Data" 
                className="h-44 w-full object-cover"
              />
              <div className="p-5">
                <span className="rounded bg-blue-100 px-2 py-0.5 text-[10px] font-bold text-blue-700">Big Data</span>
                <h4 className="mt-2 text-base font-bold text-slate-900">Big Data with PySpark & Hadoop</h4>
                <p className="mt-1 text-xs text-slate-500 line-clamp-2">Build distributed data processing pipelines across millions of records.</p>
                <div className="mt-4 flex items-center justify-between text-xs text-slate-500 pt-3 border-t border-slate-100">
                  <span>18.0 Hours</span>
                  <span className="font-semibold text-indigo-600">Intermediate</span>
                </div>
              </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs hover:shadow-lg transition">
              <img 
                src="https://images.unsplash.com/photo-1518770660439-4636190af475?w=800" 
                alt="IoT Systems" 
                className="h-44 w-full object-cover"
              />
              <div className="p-5">
                <span className="rounded bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-700">IoT</span>
                <h4 className="mt-2 text-base font-bold text-slate-900">IoT Sensor Networks & ESP32</h4>
                <p className="mt-1 text-xs text-slate-500 line-clamp-2">Wire environmental sensors and stream telemetry over MQTT and REST.</p>
                <div className="mt-4 flex items-center justify-between text-xs text-slate-500 pt-3 border-t border-slate-100">
                  <span>10.0 Hours</span>
                  <span className="font-semibold text-emerald-600">Beginner Friendly</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto border-t border-slate-200 bg-slate-900 text-white py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-indigo-400" />
            <span className="font-bold text-lg">SmartLearn Platform</span>
            <span className="text-xs text-slate-400">| Quality Education & AI Recommendations</span>
          </div>
          <p className="text-xs text-slate-400">
            Supporting UN SDG 4: Inclusive, Equitable Quality Education for All.
          </p>
        </div>
      </footer>
    </div>
  );
}
