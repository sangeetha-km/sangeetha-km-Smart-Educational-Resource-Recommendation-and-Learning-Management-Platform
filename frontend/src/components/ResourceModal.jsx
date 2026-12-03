import React, { useEffect, useState } from 'react';
import { X, Clock, Star, Eye, CheckCircle2, Play, BookOpen, ExternalLink, ArrowRight } from 'lucide-react';
import { api } from '../api/client';
import VideoPlayer from './VideoPlayer';

export default function ResourceModal({ resource, onClose, onTakeQuiz }) {
  const [completed, setCompleted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [detail, setDetail] = useState(resource);

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  useEffect(() => {
    if (resource?.id) {
      // Trigger API interaction tracking
      api.getResourceDetail(resource.id)
        .then(updated => {
          setDetail(updated);
          setLoading(false);
        })
        .catch(err => {
          console.error("Failed to track view:", err);
          setLoading(false);
        });
    }
  }, [resource?.id]);

  if (!resource) return null;

  const isVideo = detail.resource_type?.toLowerCase() === 'video';

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-900/60 backdrop-blur-xs animate-in fade-in"
      onClick={onClose}
    >
      <div 
        className="relative flex flex-col max-h-[90vh] w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-2xl border border-slate-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-start justify-between border-b border-slate-200 p-5 sm:p-6 bg-slate-50/70">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="rounded-md bg-indigo-100 px-2 py-0.5 text-xs font-semibold text-indigo-700">
                {detail.subject}
              </span>
              <span className="rounded-md bg-slate-200/80 px-2 py-0.5 text-xs font-medium text-slate-700">
                {detail.topic}
              </span>
              <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-xs font-bold text-emerald-800">
                {detail.difficulty}
              </span>
            </div>
            <h2 className="text-xl font-bold text-slate-900 leading-snug">
              {detail.title}
            </h2>
          </div>

          <button 
            onClick={onClose}
            className="rounded-xl p-2 text-slate-400 hover:bg-slate-200/60 hover:text-slate-700 transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
          {/* Metadata bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-100/70 p-3 text-xs text-slate-600">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5 font-medium">
                <Clock className="h-4 w-4 text-indigo-600" />
                Est. Time: {detail.estimated_time_minutes} minutes
              </span>
              <span className="flex items-center gap-1.5 font-medium">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                Rating: {detail.rating} / 5.0
              </span>
              <span className="flex items-center gap-1.5 font-medium">
                <Eye className="h-4 w-4 text-slate-500" />
                {detail.views_count} views
              </span>
            </div>
            <div className="flex items-center gap-3">
              <span className="font-semibold text-indigo-600">
                Format: {detail.resource_type}
              </span>
              {detail.url && (
                <a
                  href={detail.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 hover:text-indigo-800 hover:underline"
                >
                  <span>Open link</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>
          </div>

          {/* Video Player or Document Overview */}
          {isVideo ? (
            <div className="space-y-2">
              <VideoPlayer
                url={detail.url}
                title={detail.title}
                autoPlay={false}
              />
              {detail.url && (
                <div className="flex items-center justify-between text-[11px] text-slate-500 px-1">
                  <span className="flex items-center gap-1 font-medium text-slate-600">
                    <Play className="h-3 w-3 fill-indigo-600 text-indigo-600" />
                    Embedded 16:9 Video Player
                  </span>
                  <a
                    href={detail.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-indigo-600 hover:text-indigo-800 hover:underline font-medium"
                  >
                    <span>Open in new tab</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-xl border border-indigo-100 bg-indigo-50/40 p-4">
              <div className="flex items-center gap-2 text-xs font-bold text-indigo-900 mb-2">
                <BookOpen className="h-4 w-4 text-indigo-600" />
                Document Overview & Syllabus Objectives
              </div>
              <p className="text-xs text-indigo-800 leading-relaxed">
                {detail.description}
              </p>
            </div>
          )}

          {/* Full Study Notes / Content Text */}
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
              Key Concepts & Study Notes
            </h4>
            <div className="prose prose-sm max-w-none text-slate-700 text-xs sm:text-sm leading-relaxed">
              <p>{detail.content_text || detail.description}</p>

              {detail.topic.toLowerCase().includes('array') && (
                <div className="mt-3 rounded-lg bg-slate-900 p-3 font-mono text-xs text-emerald-400 overflow-x-auto">
                  <code>
                    # Python Array / List Indexing Example<br />
                    sensors = ["Temp", "Humidity", "Sound", "Light"]<br />
                    first = sensors[0]      # 'Temp'<br />
                    slice_view = sensors[1:3] # ['Humidity', 'Sound']<br />
                    print(f"Active sensors: &#123;slice_view&#125;")
                  </code>
                </div>
              )}
            </div>
          </div>

          {/* Tags */}
          {detail.tags && detail.tags.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 pt-2">
              <span className="text-xs font-medium text-slate-400">Topic Tags:</span>
              {detail.tags.map((tag, idx) => (
                <span key={idx} className="rounded-md bg-slate-100 px-2 py-0.5 text-xs text-slate-600">
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50/80 p-4 sm:px-6">
          <button
            onClick={() => setCompleted(!completed)}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition ${
              completed
                ? 'bg-emerald-600 text-white'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
            }`}
          >
            <CheckCircle2 className="h-4 w-4" />
            <span>{completed ? 'Completed ✓ (Logged to Profile)' : 'Mark as Completed'}</span>
          </button>

          <div className="flex items-center gap-2">
            {onTakeQuiz && (
              <button
                onClick={() => { onClose(); onTakeQuiz(); }}
                className="flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-indigo-700 transition"
              >
                <span>Take Knowledge Quiz</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
            <button
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
