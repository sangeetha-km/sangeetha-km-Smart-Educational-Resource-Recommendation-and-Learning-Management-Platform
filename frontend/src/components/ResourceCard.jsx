import React from 'react';
import { Star, Eye, Clock, Play, FileText, BookOpen, Layers, CheckCircle2 } from 'lucide-react';

export default function ResourceCard({ resource, onSelect, onWatch }) {
  const isVideo = resource.resource_type?.toLowerCase() === 'video';

  const getTypeIcon = (type) => {
    switch (type) {
      case 'Video': return Play;
      case 'PDF': return FileText;
      case 'Course': return Layers;
      default: return BookOpen;
    }
  };

  const TypeIcon = getTypeIcon(resource.resource_type);

  const getDifficultyBadge = (diff) => {
    switch (diff) {
      case 'Beginner':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'Intermediate':
        return 'bg-indigo-100 text-indigo-800 border-indigo-200';
      case 'Advanced':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  return (
    <div 
      onClick={() => onSelect(resource)}
      className="group relative flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition duration-200 hover:-translate-y-1 hover:border-indigo-300 hover:shadow-lg cursor-pointer"
    >
      <div>
        {/* Top Badges */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
            {resource.subject}
          </span>
          <span className={`rounded-md border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${getDifficultyBadge(resource.difficulty)}`}>
            {resource.difficulty}
          </span>
        </div>

        {/* Title */}
        <h3 className="line-clamp-2 text-base font-bold text-slate-900 group-hover:text-indigo-600 transition">
          {resource.title}
        </h3>

        {/* Topic Pill */}
        <div className="mt-2 flex items-center gap-1.5">
          <span className="text-[11px] font-medium text-slate-400">Topic:</span>
          <span className="rounded bg-indigo-50 px-2 py-0.5 text-xs font-semibold text-indigo-700">
            {resource.topic}
          </span>
        </div>

        {/* Description */}
        <p className="mt-2.5 line-clamp-2 text-xs text-slate-500 leading-relaxed">
          {resource.description}
        </p>

        {/* Tags */}
        {resource.tags && resource.tags.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1">
            {resource.tags.slice(0, 3).map((tag, i) => (
              <span key={i} className="text-[10px] text-slate-400 bg-slate-50 px-1.5 py-0.5 rounded border border-slate-100">
                #{tag}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Footer Info */}
      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1">
            <Clock className="h-3.5 w-3.5 text-slate-400" />
            {resource.estimated_time_minutes}m
          </span>
          <span className="flex items-center gap-1 font-semibold text-amber-600">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            {resource.rating}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1 text-[11px] text-slate-400">
            <Eye className="h-3 w-3" />
            {resource.views_count}
          </span>

          {isVideo && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                if (onWatch) {
                  onWatch(resource);
                } else {
                  onSelect(resource);
                }
              }}
              className="flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white px-3 py-1.5 text-xs font-semibold shadow-xs hover:shadow-indigo-200 transition"
            >
              <Play className="h-3 w-3 fill-white" />
              <span>Watch</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
