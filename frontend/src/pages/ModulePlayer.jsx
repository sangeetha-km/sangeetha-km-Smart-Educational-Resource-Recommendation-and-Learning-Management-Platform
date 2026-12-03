import React, { useEffect, useState, useRef, useCallback } from 'react';
import {
  ArrowLeft, Play, CheckCircle2, Lock, Clock, Award, ChevronRight,
  AlertTriangle, Video, BookOpen
} from 'lucide-react';
import { api } from '../api/client';

/**
 * ModulePlayer — plays a course module's YouTube video with the IFrame Player API,
 * sends 10-second heartbeats, and enforces the completion gate (90% watched + quiz passed).
 */
export default function ModulePlayer({ courseId, moduleId, onBack, onStartQuiz, onNavigate }) {
  const [modules, setModules] = useState([]);
  const [courseTitle, setCourseTitle] = useState('');
  const [progress, setProgress] = useState(null);
  const [loading, setLoading] = useState(true);
  const [playerReady, setPlayerReady] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  const playerRef = useRef(null);
  const heartbeatRef = useRef(null);
  const containerRef = useRef(null);

  const currentModule = modules.find(m => m.id === moduleId);

  // ── Load modules + progress ────────────────────────────────────────────
  const loadData = useCallback(async () => {
    try {
      const data = await api.getCourseModules(courseId);
      setModules(data.modules || []);
      setCourseTitle(data.course?.title || '');
      // Get this module's progress
      const mp = await api.getModuleProgress(moduleId);
      setProgress(mp);
    } catch (err) {
      console.error("Failed to load module data:", err);
    } finally {
      setLoading(false);
    }
  }, [courseId, moduleId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // ── YouTube IFrame API loader ──────────────────────────────────────────
  useEffect(() => {
    if (!currentModule) return;

    // Load the IFrame API script if not already loaded
    if (!window.YT) {
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      const firstScriptTag = document.getElementsByTagName('script')[0];
      firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);
    }

    const initPlayer = () => {
      if (playerRef.current) {
        playerRef.current.destroy();
      }
      playerRef.current = new window.YT.Player('yt-player', {
        videoId: currentModule.youtube_video_id,
        playerVars: {
          autoplay: 0,
          modestbranding: 1,
          rel: 0,
          enablejsapi: 1,
        },
        events: {
          onReady: () => setPlayerReady(true),
          onStateChange: (event) => {
            if (event.data === window.YT.PlayerState.PLAYING) {
              setIsPlaying(true);
            } else {
              setIsPlaying(false);
            }
          }
        }
      });
    };

    if (window.YT && window.YT.Player) {
      initPlayer();
    } else {
      window.onYouTubeIframeAPIReady = initPlayer;
    }

    return () => {
      if (playerRef.current) {
        try { playerRef.current.destroy(); } catch (e) {}
        playerRef.current = null;
      }
    };
  }, [currentModule?.youtube_video_id]);

  // ── Heartbeat: every 10s while playing AND tab visible ─────────────────
  useEffect(() => {
    if (!isPlaying || !currentModule) {
      if (heartbeatRef.current) {
        clearInterval(heartbeatRef.current);
        heartbeatRef.current = null;
      }
      return;
    }

    const sendHeartbeat = async () => {
      if (document.visibilityState !== 'visible') return;
      try {
        const result = await api.sendHeartbeat(courseId, moduleId, 10);
        setProgress(prev => ({
          ...prev,
          watch_seconds: result.watch_seconds,
          video_completed: result.video_completed,
          module_completed: result.module_completed,
          threshold_seconds: result.threshold_seconds
        }));
      } catch (err) {
        console.error("Heartbeat failed:", err);
      }
    };

    // Send first heartbeat immediately
    sendHeartbeat();
    heartbeatRef.current = setInterval(sendHeartbeat, 10000);

    return () => {
      if (heartbeatRef.current) {
        clearInterval(heartbeatRef.current);
        heartbeatRef.current = null;
      }
    };
  }, [isPlaying, courseId, moduleId, currentModule]);

  // Log video_play event when starting
  useEffect(() => {
    if (isPlaying && currentModule) {
      api.logEvent('video_play', { course_id: courseId, module_id: moduleId }).catch(() => {});
    }
  }, [isPlaying]);

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent"></div>
          <p className="text-xs font-semibold text-slate-500">Loading module...</p>
        </div>
      </div>
    );
  }

  if (!currentModule) {
    return (
      <div className="text-center py-20">
        <p className="text-sm text-slate-500">Module not found.</p>
        <button onClick={onBack} className="mt-4 text-xs font-bold text-indigo-600 hover:underline">
          ← Back to course
        </button>
      </div>
    );
  }

  const watchPct = progress?.threshold_seconds > 0
    ? Math.min(100, Math.round((progress?.watch_seconds || 0) / progress.threshold_seconds * 100))
    : 0;
  const videoComplete = progress?.video_completed || false;
  const quizPassed = progress?.quiz_passed || false;
  const moduleComplete = progress?.completed || false;
  const hasQuiz = !!currentModule.quiz;
  const gateStatus = moduleComplete ? 'complete' : (videoComplete && (!hasQuiz || quizPassed)) ? 'ready' : 'in_progress';

  // Find next module
  const currentIdx = modules.findIndex(m => m.id === moduleId);
  const nextModule = currentIdx < modules.length - 1 ? modules[currentIdx + 1] : null;

  const formatDuration = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button
          onClick={onBack}
          className="flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 transition"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back</span>
        </button>
        <div className="flex-1 min-w-0">
          <p className="text-xs text-indigo-600 font-semibold truncate">{courseTitle}</p>
          <h1 className="text-lg font-bold text-slate-900 truncate">
            Module {currentModule.order_index + 1}: {currentModule.title}
          </h1>
        </div>
        {moduleComplete && (
          <span className="flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Completed
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Video Player Column */}
        <div className="lg:col-span-2 space-y-4">
          {/* YouTube Player */}
          <div className="relative rounded-2xl overflow-hidden bg-black aspect-video shadow-lg">
            <div id="yt-player" className="absolute inset-0 w-full h-full"></div>
          </div>

          {/* Video Progress Bar */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <div className="flex items-center justify-between text-xs mb-2">
              <div className="flex items-center gap-2">
                <Video className="h-4 w-4 text-indigo-600" />
                <span className="font-bold text-slate-700">Watch Progress</span>
              </div>
              <span className="font-semibold text-slate-500">
                {formatDuration(progress?.watch_seconds || 0)} / {formatDuration(progress?.threshold_seconds || 0)} (90% required)
              </span>
            </div>
            <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className={`h-full rounded-full transition-all duration-700 ${
                  videoComplete ? 'bg-emerald-500' : 'bg-indigo-600'
                }`}
                style={{ width: `${watchPct}%` }}
              />
            </div>
            <div className="flex items-center justify-between mt-2 text-[11px]">
              <span className={`font-bold ${videoComplete ? 'text-emerald-600' : 'text-slate-500'}`}>
                {videoComplete ? '✓ Video requirement met' : `${watchPct}% watched`}
              </span>
              {isPlaying && (
                <span className="flex items-center gap-1 text-rose-600 font-semibold animate-pulse">
                  <span className="h-1.5 w-1.5 rounded-full bg-rose-500"></span>
                  Recording watch time...
                </span>
              )}
            </div>
          </div>

          {/* Module Description */}
          {currentModule.description && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <h3 className="text-sm font-bold text-slate-900 mb-2">About This Module</h3>
              <p className="text-xs text-slate-600 leading-relaxed">{currentModule.description}</p>
            </div>
          )}
        </div>

        {/* Sidebar — completion gate + module quiz + module list */}
        <div className="space-y-4">
          {/* Completion Gate Status */}
          <div className={`rounded-2xl border p-5 shadow-xs ${
            moduleComplete ? 'border-emerald-200 bg-emerald-50' :
            'border-slate-200 bg-white'
          }`}>
            <h3 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
              <Award className="h-4 w-4 text-indigo-600" />
              Module Completion Gate
            </h3>
            <div className="space-y-3">
              {/* Video gate */}
              <div className={`flex items-center gap-3 rounded-xl p-3 text-xs font-semibold ${
                videoComplete ? 'bg-emerald-100/60 text-emerald-800' : 'bg-slate-100 text-slate-600'
              }`}>
                {videoComplete ? <CheckCircle2 className="h-4 w-4 text-emerald-600" /> :
                  <Clock className="h-4 w-4 text-slate-400" />}
                <span>Watch 90% of video</span>
              </div>

              {/* Quiz gate */}
              {hasQuiz && (
                <div className={`flex items-center gap-3 rounded-xl p-3 text-xs font-semibold ${
                  quizPassed ? 'bg-emerald-100/60 text-emerald-800' : 'bg-slate-100 text-slate-600'
                }`}>
                  {quizPassed ? <CheckCircle2 className="h-4 w-4 text-emerald-600" /> :
                    <AlertTriangle className="h-4 w-4 text-amber-500" />}
                  <span>Pass module quiz (≥ 60%)</span>
                  {progress?.quiz_score != null && (
                    <span className="ml-auto text-[10px] font-bold">Best: {progress.quiz_score}%</span>
                  )}
                </div>
              )}

              {/* Take Quiz Button */}
              {hasQuiz && videoComplete && !quizPassed && (
                <button
                  onClick={() => onStartQuiz(currentModule.quiz.id, courseId, moduleId)}
                  className="mt-1 w-full rounded-xl bg-indigo-600 py-2.5 text-xs font-bold text-white shadow-md hover:bg-indigo-700 transition flex items-center justify-center gap-2"
                >
                  <BookOpen className="h-4 w-4" />
                  Take Module Quiz
                </button>
              )}

              {hasQuiz && !videoComplete && (
                <p className="text-[11px] text-slate-500 italic">
                  Watch the video first to unlock the quiz.
                </p>
              )}

              {/* Retry quiz */}
              {hasQuiz && quizPassed && (
                <button
                  onClick={() => onStartQuiz(currentModule.quiz.id, courseId, moduleId)}
                  className="mt-1 w-full rounded-xl border border-slate-200 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition flex items-center justify-center gap-2"
                >
                  Retake Quiz (Current Best: {progress?.quiz_score || 0}%)
                </button>
              )}
            </div>
          </div>

          {/* Next Module Button */}
          {moduleComplete && nextModule && (
            <button
              onClick={() => onNavigate('module-player', { courseId, moduleId: nextModule.id })}
              className="w-full rounded-2xl bg-gradient-to-r from-indigo-600 to-indigo-700 p-4 text-left text-white shadow-lg hover:from-indigo-700 hover:to-indigo-800 transition"
            >
              <p className="text-[10px] font-semibold text-indigo-200 uppercase tracking-wider">Up Next</p>
              <p className="text-sm font-bold mt-1">
                Module {nextModule.order_index + 1}: {nextModule.title}
              </p>
              <div className="flex items-center gap-1 mt-2 text-xs text-indigo-200">
                <span>Continue</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </div>
            </button>
          )}

          {/* Module List Sidebar */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
              All Modules
            </h3>
            <div className="space-y-1.5 max-h-64 overflow-y-auto">
              {modules.map((mod, idx) => {
                const isCurrent = mod.id === moduleId;
                const isDone = mod.completed;
                const isLocked = !mod.unlocked;
                return (
                  <button
                    key={mod.id}
                    onClick={() => {
                      if (!isLocked) {
                        onNavigate('module-player', { courseId, moduleId: mod.id });
                      }
                    }}
                    disabled={isLocked}
                    className={`flex items-center gap-2 rounded-xl px-3 py-2.5 text-xs w-full text-left transition ${
                      isCurrent
                        ? 'bg-indigo-50 text-indigo-800 font-bold border border-indigo-200'
                        : isDone
                        ? 'bg-emerald-50/50 text-emerald-700 hover:bg-emerald-50'
                        : isLocked
                        ? 'bg-slate-50 text-slate-300 cursor-not-allowed'
                        : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {isDone ? (
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
                    ) : isCurrent ? (
                      <Play className="h-3.5 w-3.5 shrink-0 text-indigo-600" />
                    ) : isLocked ? (
                      <Lock className="h-3.5 w-3.5 shrink-0 text-slate-300" />
                    ) : (
                      <Play className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                    )}
                    <span className="truncate">{idx + 1}. {mod.title}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
