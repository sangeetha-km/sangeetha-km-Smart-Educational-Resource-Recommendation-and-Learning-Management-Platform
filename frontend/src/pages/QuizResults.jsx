import React, { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import { 
  Trophy, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle, 
  RotateCcw, 
  ArrowRight, 
  Sparkles,
  BookOpen
} from 'lucide-react';
import RecommendationBanner from '../components/RecommendationBanner';
import ResourceModal from '../components/ResourceModal';
import VideoModal from '../components/VideoModal';

export default function QuizResults({ result, onRetake, onNavigate, onSelectResource, moduleQuizContext }) {
  const [selectedResource, setSelectedResource] = useState(null);
  const [watchingResource, setWatchingResource] = useState(null);
  useEffect(() => {
    if (result?.passed && result?.score >= 80) {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 }
      });
    }
  }, [result]);

  if (!result) return null;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Score Summary Hero Card */}
      <div className={`relative overflow-hidden rounded-3xl p-6 sm:p-8 text-white shadow-xl ${
        result.passed 
          ? 'bg-gradient-to-r from-emerald-600 via-teal-600 to-indigo-800' 
          : 'bg-gradient-to-r from-rose-600 via-amber-600 to-indigo-900'
      }`}>
        <div className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="text-center sm:text-left space-y-2">
            <span className="inline-block rounded-full bg-white/20 px-3 py-1 text-xs font-semibold backdrop-blur-xs">
              Assessment Completed: {result.quiz_title}
            </span>
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight">
              {result.score >= 80 ? 'Outstanding Mastery! 🎉' : result.passed ? 'Great Job, Passed! 👍' : 'Needs Practice & Remediation 💪'}
            </h1>
            <p className="text-xs sm:text-sm text-white/90 max-w-lg">
              {result.passed
                ? 'You demonstrated solid conceptual comprehension. Your strong topics have been updated!'
                : 'Don’t worry! Our ML recommendation engine has diagnosed your weak areas and suggested targeted resources below.'}
            </p>
          </div>

          <div className="flex flex-col items-center justify-center rounded-2xl bg-white/10 p-5 backdrop-blur-md border border-white/20 min-w-[130px]">
            <span className="text-4xl font-black">{result.score}%</span>
            <span className="text-xs font-semibold text-white/80 mt-1">
              {result.correct_count} of {result.total_questions} Correct
            </span>
          </div>
        </div>
      </div>

      {/* Weak Topics Diagnosis Section */}
      {result.weak_topics_identified && result.weak_topics_identified.length > 0 && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50/70 p-5 shadow-xs">
          <div className="flex items-center gap-2 mb-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-rose-600 text-white">
              <AlertTriangle className="h-3.5 w-3.5" />
            </span>
            <h3 className="text-sm font-bold text-rose-950">
              Weak Topic Signals Detected & Ingested by ML Recommender
            </h3>
          </div>
          <p className="text-xs text-rose-800 mb-3">
            Your performance indicated confusion in the following areas. The system has automatically calibrated future 
            suggestions to reinforce these concepts:
          </p>
          <div className="flex flex-wrap gap-2">
            {result.weak_topics_identified.map((wt, i) => (
              <span key={i} className="rounded-lg bg-white border border-rose-300 px-3 py-1 text-xs font-bold text-rose-800 shadow-xs">
                ⚠️ {wt} (Remediation Priority)
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Immediate Targeted Recommendations */}
      {result.recommendations && result.recommendations.length > 0 && (
        <div>
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 mb-3">
            Targeted Remediation Resources (Synthesized for You)
          </h2>
          <RecommendationBanner
            recommendations={result.recommendations}
            onSelectResource={(res) => setSelectedResource(res)}
            onWatchResource={(res) => setWatchingResource(res)}
          />
        </div>
      )}

      {/* Question Review Section */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs space-y-6">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <h3 className="text-base font-bold text-slate-900">Detailed Question-by-Question Review</h3>
          <span className="text-xs text-slate-500">
            {result.correct_count} correct • {result.total_questions - result.correct_count} incorrect
          </span>
        </div>

        <div className="space-y-6">
          {result.review.map((item, idx) => {
            const isCorrect = item.is_correct;
            return (
              <div 
                key={idx} 
                className={`rounded-2xl border p-5 transition ${
                  isCorrect ? 'border-emerald-200 bg-emerald-50/20' : 'border-rose-200 bg-rose-50/20'
                }`}
              >
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex items-center gap-2">
                    {isCorrect ? (
                      <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
                    ) : (
                      <XCircle className="h-5 w-5 text-rose-600 shrink-0" />
                    )}
                    <span className="text-xs font-bold text-slate-700">Question {idx + 1}</span>
                    <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                      Topic: {item.topic}
                    </span>
                  </div>
                  <span className={`text-[11px] font-bold ${isCorrect ? 'text-emerald-700' : 'text-rose-700'}`}>
                    {isCorrect ? 'Correct (+20 pts)' : 'Incorrect (0 pts)'}
                  </span>
                </div>

                <p className="text-sm font-semibold text-slate-900 mb-4">
                  {item.question_text}
                </p>

                {/* Options List */}
                <div className="space-y-2 mb-4">
                  {item.options.map((opt, optIdx) => {
                    const isSelected = item.selected_option === optIdx;
                    const isAnswerKey = item.correct_option === optIdx;

                    let rowStyle = 'border-slate-200 bg-white text-slate-600';
                    if (isAnswerKey) {
                      rowStyle = 'border-emerald-400 bg-emerald-50 text-emerald-950 font-bold ring-1 ring-emerald-400';
                    } else if (isSelected && !isCorrect) {
                      rowStyle = 'border-rose-400 bg-rose-50 text-rose-950 font-medium';
                    }

                    return (
                      <div key={optIdx} className={`flex items-center justify-between rounded-xl border p-3 text-xs ${rowStyle}`}>
                        <span>{String.fromCharCode(65 + optIdx)}. {opt}</span>
                        {isAnswerKey && <span className="text-[10px] font-bold text-emerald-700 uppercase">Correct Answer</span>}
                        {isSelected && !isCorrect && <span className="text-[10px] font-bold text-rose-700 uppercase">Your Selection</span>}
                      </div>
                    );
                  })}
                </div>

                {/* Explanation Box */}
                <div className="rounded-xl bg-slate-50 p-3.5 border border-slate-200/80 text-xs text-slate-700">
                  <p className="font-semibold text-slate-900 mb-1">💡 Pedagogical Explanation:</p>
                  <p className="leading-relaxed">{item.explanation}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100">
          <button
            onClick={onRetake}
            className="flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Retake Assessment</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onNavigate('ai-assistant')}
              className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-700 shadow-xs transition"
            >
              <Sparkles className="h-4 w-4" />
              <span>Ask AI About Mistakes</span>
            </button>
            {moduleQuizContext ? (
              <button
                onClick={() => onNavigate('module-player', { courseId: moduleQuizContext.courseId, moduleId: moduleQuizContext.moduleId })}
                className="flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-indigo-700 shadow-xs transition"
              >
                <span>Back to Module</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                onClick={() => onNavigate('dashboard')}
                className="flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-indigo-700 shadow-xs transition"
              >
                <span>Back to Dashboard</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Video Player Modal */}
      {watchingResource && (
        <VideoModal
          resource={watchingResource}
          onClose={() => setWatchingResource(null)}
          onViewDetails={(res) => setSelectedResource(res)}
        />
      )}

      {/* Resource Detail View Modal */}
      {selectedResource && (
        <ResourceModal
          resource={selectedResource}
          onClose={() => setSelectedResource(null)}
          onTakeQuiz={onRetake}
        />
      )}
    </div>
  );
}
