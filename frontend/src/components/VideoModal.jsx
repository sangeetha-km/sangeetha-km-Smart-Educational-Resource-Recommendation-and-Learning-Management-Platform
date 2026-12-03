import React, { useEffect } from 'react';
import { X, ExternalLink, Clock, Star, Eye, BookOpen, ArrowRight, Play } from 'lucide-react';
import VideoPlayer from './VideoPlayer';

/**
 * VideoModal Component
 * Opens when a user clicks the "Watch" button on any video resource.
 * Renders the video embedded in an <iframe> (16:9, responsive, allowFullScreen)
 * with YouTube conversion, MP4 support, and fallback.
 */
export default function VideoModal({ resource, onClose, onViewDetails, onTakeQuiz }) {
  // Close on Escape key press
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  if (!resource) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-900/70 backdrop-blur-xs animate-in fade-in"
      onClick={onClose}
    >
      <div
        className="relative flex flex-col w-full max-w-4xl max-h-[92vh] overflow-hidden rounded-2xl bg-white shadow-2xl border border-slate-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5 bg-slate-50/80">
          <div className="flex items-center gap-2 overflow-hidden pr-3">
            <span className="shrink-0 flex items-center gap-1 rounded-md bg-indigo-100 px-2 py-0.5 text-xs font-semibold text-indigo-700">
              <Play className="h-3 w-3 fill-indigo-600" />
              {resource.subject}
            </span>
            <span className="shrink-0 rounded-md bg-slate-200/80 px-2 py-0.5 text-xs font-medium text-slate-700">
              {resource.topic}
            </span>
            <h2 className="text-sm sm:text-base font-bold text-slate-900 truncate">
              {resource.title}
            </h2>
          </div>

          <button
            onClick={onClose}
            className="shrink-0 rounded-xl p-1.5 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700 transition"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Video Player Container */}
        <div className="bg-slate-950 p-3 sm:p-6 flex flex-col items-center justify-center">
          <div className="w-full max-w-3xl">
            <VideoPlayer
              url={resource.url}
              title={resource.title}
              autoPlay={false}
            />
          </div>
        </div>

        {/* Resource Details & Metadata */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1 font-medium text-slate-700">
                <Clock className="h-3.5 w-3.5 text-indigo-600" />
                {resource.estimated_time_minutes} minutes
              </span>
              <span className="flex items-center gap-1 font-medium text-slate-700">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                {resource.rating} / 5.0
              </span>
              <span className="flex items-center gap-1">
                <Eye className="h-3.5 w-3.5" />
                {resource.views_count} views
              </span>
            </div>

            {resource.url && (
              <a
                href={resource.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800 transition"
              >
                <span>Open in new tab</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>

          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            {resource.description}
          </p>

          {resource.tags && resource.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {resource.tags.map((tag, i) => (
                <span
                  key={i}
                  className="text-[11px] text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md border border-slate-200/60"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50/80 px-5 py-3">
          <div className="flex items-center gap-2">
            {onViewDetails && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onViewDetails(resource);
                }}
                className="flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-800"
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span>View Notes & Details</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            {onTakeQuiz && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onTakeQuiz();
                }}
                className="flex items-center gap-1 rounded-xl bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-2xs hover:bg-indigo-700 transition"
              >
                <span>Take Quiz</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-white px-4 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 shadow-2xs transition"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
