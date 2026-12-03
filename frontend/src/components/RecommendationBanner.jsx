import React from 'react';
import { Sparkles, Brain, ArrowRight, Play, BookOpen, FileText, CheckCircle2 } from 'lucide-react';

export default function RecommendationBanner({ recommendations, onSelectResource, onWatchResource, onTakeQuiz }) {
  if (!recommendations || recommendations.length === 0) {
    return null;
  }

  const getTypeIcon = (type) => {
    switch (type) {
      case 'Video': return Play;
      case 'PDF': return FileText;
      case 'Course': return BookOpen;
      default: return BookOpen;
    }
  };

  const getTriggerBadge = (trigger) => {
    switch (trigger) {
      case 'weak_topic':
        return { label: 'Targeted Remediation', color: 'bg-rose-100 text-rose-700 border-rose-200' };
      case 'interest':
        return { label: 'Personal Interest', color: 'bg-emerald-100 text-emerald-700 border-emerald-200' };
      case 'course_alignment':
        return { label: 'Course Supplement', color: 'bg-indigo-100 text-indigo-700 border-indigo-200' };
      default:
        return { label: 'Trending', color: 'bg-amber-100 text-amber-700 border-amber-200' };
    }
  };

  return (
    <div className="relative overflow-hidden rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-50/80 via-white to-emerald-50/50 p-6 shadow-sm">
      {/* Decorative gradient glow */}
      <div className="absolute top-0 right-0 -mr-16 -mt-16 h-48 w-48 rounded-full bg-gradient-to-br from-indigo-200/40 to-emerald-200/20 blur-2xl pointer-events-none" />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-xs">
              <Brain className="h-4 w-4" />
            </span>
            <h2 className="text-lg font-bold tracking-tight text-slate-900">
              Recommended for You
            </h2>
            <span className="rounded-full bg-indigo-600/10 px-2.5 py-0.5 text-[11px] font-bold text-indigo-700">
              TF-IDF + Cosine ML Engine
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Personalized learning path based on your performance, weak topics, and declared interests.
          </p>
        </div>

        {onTakeQuiz && (
          <button
            onClick={onTakeQuiz}
            className="flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-800 transition"
          >
            <span>Retake Quizzes to Tune ML</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {recommendations.slice(0, 3).map((item, index) => {
          const res = item.resource;
          const TypeIcon = getTypeIcon(res.resource_type);
          const badge = getTriggerBadge(item.trigger_factor);
          const isVideo = res.resource_type?.toLowerCase() === 'video';

          return (
            <div 
              key={res.id || index}
              onClick={() => onSelectResource(res)}
              className="group relative flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4.5 shadow-xs transition duration-200 hover:-translate-y-1 hover:border-indigo-300 hover:shadow-md cursor-pointer"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className={`rounded-md border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${badge.color}`}>
                    {badge.label}
                  </span>
                  <span className="text-[11px] font-semibold text-indigo-600">
                    {Math.round(item.match_score * 100)}% match
                  </span>
                </div>

                <h3 className="line-clamp-2 text-sm font-bold text-slate-900 group-hover:text-indigo-600 transition">
                  {res.title}
                </h3>

                {/* Explainability Tag Box */}
                <div className="mt-2.5 rounded-lg bg-amber-50/70 p-2.5 border border-amber-200/50">
                  <p className="text-[11px] font-medium text-amber-900 leading-snug">
                    💡 <span className="font-semibold">{item.explanation}</span>
                  </p>
                </div>

                <p className="mt-2 line-clamp-2 text-xs text-slate-500">
                  {res.description}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
                <span className="flex items-center gap-1 font-medium">
                  <TypeIcon className="h-3.5 w-3.5 text-slate-400" />
                  {res.resource_type} • {res.estimated_time_minutes}m
                </span>
                <div className="flex items-center gap-2">
                  <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-700">
                    {res.difficulty}
                  </span>
                  {isVideo && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (onWatchResource) {
                          onWatchResource(res);
                        } else {
                          onSelectResource(res);
                        }
                      }}
                      className="flex items-center gap-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white px-2.5 py-1 text-xs font-semibold shadow-xs hover:shadow-indigo-200 transition"
                    >
                      <Play className="h-3 w-3 fill-white" />
                      <span>Watch</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
