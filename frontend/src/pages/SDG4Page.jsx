import React from 'react';
import { 
  Globe2, 
  BookOpen, 
  Brain, 
  TrendingUp, 
  BarChart2, 
  Award, 
  CheckCircle, 
  ArrowRight,
  Sparkles
} from 'lucide-react';

export default function SDG4Page({ onNavigate }) {
  const pillars = [
    {
      title: "1. Personalized Learning",
      description: "Our Scikit-Learn TF-IDF recommendation engine customizes learning trajectories according to individual student pace, prior knowledge, and performance. Rather than enforcing rigid standardized curricula, SmartLearn meets every student where they are.",
      icon: Brain,
      color: "from-indigo-500 to-indigo-700"
    },
    {
      title: "2. Equal Access to High-Quality Resources",
      description: "Democratizing premier technical education in Machine Learning, Cloud Computing, and Big Data. Curated videos, structured notes, and practice drills are completely open, mobile-friendly, and accessible to learners regardless of socio-economic background.",
      icon: BookOpen,
      color: "from-emerald-500 to-emerald-700"
    },
    {
      title: "3. Improved Learning Outcomes via Instant Feedback",
      description: "Immediate diagnostic assessment grading pinpoints precise conceptual misconceptions (such as Python array bounds or gradient step size) and serves targeted remediation immediately, preventing cumulative learning gaps.",
      icon: TrendingUp,
      color: "from-amber-500 to-amber-700"
    },
    {
      title: "4. Data-Driven Pedagogical Equity",
      description: "Institutional and Big Data analytics empower educators to detect at-risk students weeks before examinations. Teachers gain actionable intelligence on cohort bottlenecks, enabling proactive 1-on-1 pedagogical interventions.",
      icon: BarChart2,
      color: "from-blue-500 to-blue-700"
    },
    {
      title: "5. Continuous & Lifelong Learning",
      description: "Gamified learning streaks, cognitive mastery radar charts, and progress milestone indicators encourage habitual, continuous learning outside traditional classroom constraints, cultivating self-directed lifelong learning habits.",
      icon: Award,
      color: "from-purple-500 to-purple-700"
    }
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Hero */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-red-600 via-rose-700 to-slate-900 p-8 sm:p-10 text-white shadow-xl">
        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/20 px-3.5 py-1 text-xs font-semibold backdrop-blur-xs">
              <Globe2 className="h-4 w-4" />
              <span>United Nations Sustainable Development Goal 4</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              Ensuring Inclusive, Equitable Quality Education for All
            </h1>
            <p className="text-xs sm:text-sm text-white/90 leading-relaxed">
              SmartLearn was architected from the ground up to embody the United Nations SDG 4 mission: 
              leveraging Artificial Intelligence, IoT environmental sensing, and Big Data analytics to eliminate 
              educational disparities and promote lifelong learning opportunities.
            </p>
          </div>

          <div className="flex h-28 w-28 shrink-0 items-center justify-center rounded-3xl bg-white text-red-600 font-black text-5xl shadow-2xl border-4 border-red-500">
            4
          </div>
        </div>
      </div>

      {/* 5 Pillars */}
      <div>
        <h2 className="text-lg font-bold text-slate-900 mb-2">
          How SmartLearn Drives the 5 Core SDG 4 Pillars
        </h2>
        <p className="text-xs text-slate-500 mb-6">
          Systematic alignment of AI algorithms with UNESCO educational frameworks
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {pillars.map((pillar, idx) => {
            const Icon = pillar.icon;
            return (
              <div 
                key={idx}
                className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-xs hover:shadow-md transition"
              >
                <div className="flex items-center gap-3 mb-3">
                  <div className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr ${pillar.color} text-white shadow-xs`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900">{pillar.title}</h3>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {pillar.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Target 4.4 and 4.7 Spotlight */}
      <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6 sm:p-8 space-y-4">
        <h3 className="text-base font-bold text-slate-900">
          Direct Alignment with Specific UN SDG 4 Targets
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <span className="rounded bg-red-100 px-2 py-0.5 text-xs font-bold text-red-700">Target 4.4</span>
            <h4 className="mt-2 text-sm font-bold text-slate-900">Relevant Technical & Vocational Skills</h4>
            <p className="mt-1 text-xs text-slate-500 leading-relaxed">
              By offering structured curricula in Artificial Intelligence, Big Data, IoT Embedded Systems, and Cloud Computing, 
              SmartLearn directly develops job-ready digital competency for the future of work.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <span className="rounded bg-red-100 px-2 py-0.5 text-xs font-bold text-red-700">Target 4.a</span>
            <h4 className="mt-2 text-sm font-bold text-slate-900">Inclusive & Safe Learning Environments</h4>
            <p className="mt-1 text-xs text-slate-500 leading-relaxed">
              Our IoT classroom telemetry module directly addresses school facility optimization, ensuring air quality (CO2 &lt; 800ppm), 
              proper lighting, and acoustic comfort to maximize cognitive focus and student wellbeing.
            </p>
          </div>
        </div>

        <div className="pt-2 flex justify-center">
          <button
            onClick={() => onNavigate('dashboard')}
            className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-indigo-700 transition"
          >
            <span>Experience Personalized Learning on Dashboard</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
