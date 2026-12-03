import React, { useEffect, useState } from 'react';
import { Clock, AlertCircle, ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';
import { api } from '../api/client';

export default function QuizPlayer({ quizId, moduleQuizContext, onQuizFinished, onCancel }) {
  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    async function loadQuiz() {
      try {
        const data = await api.getQuizDetail(quizId);
        setQuiz(data);
        setTimeLeft(data.time_limit_minutes * 60);
      } catch (err) {
        alert("Failed to load quiz: " + err.message);
        onCancel();
      } finally {
        setLoading(false);
      }
    }
    loadQuiz();
  }, [quizId]);

  // Countdown timer
  useEffect(() => {
    if (timeLeft <= 0 || loading || submitting) return;
    const interval = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(interval);
          handleSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [timeLeft, loading, submitting]);

  const handleSelectOption = (questionId, optionIndex) => {
    setSelectedAnswers(prev => ({
      ...prev,
      [questionId]: optionIndex
    }));
  };

  const handleSubmit = async () => {
    if (submitting) return;
    setSubmitting(true);
    try {
      const moduleId = moduleQuizContext?.moduleId || null;
      const result = await api.submitQuiz(quizId, selectedAnswers, moduleId);

      // If this is a module quiz, also record the result on ModuleProgress
      if (moduleQuizContext) {
        try {
          await api.recordModuleQuizPassed(
            moduleQuizContext.courseId,
            moduleQuizContext.moduleId,
            result.score
          );
        } catch (err) {
          console.error("Failed to record module quiz result:", err);
        }
      }

      onQuizFinished(result);
    } catch (err) {
      alert("Submission error: " + err.message);
      setSubmitting(false);
    }
  };

  if (loading || !quiz) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent"></div>
      </div>
    );
  }

  const questions = quiz.questions || [];
  const currentQ = questions[currentIndex];
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const answeredCount = Object.keys(selectedAnswers).length;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Top Bar with Timer and Progress */}
      <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <div>
          <button
            onClick={onCancel}
            className="flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-800"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>{moduleQuizContext ? 'Back to Module' : 'Exit Assessment'}</span>
          </button>
          <h2 className="text-base font-bold text-slate-900 mt-1">{quiz.title}</h2>
          {moduleQuizContext && (
            <p className="text-[10px] text-indigo-600 font-semibold mt-0.5">Module Quiz — Pass ≥ 60% to complete module</p>
          )}
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5 rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700">
            <Clock className={`h-4 w-4 ${timeLeft < 120 ? 'text-rose-600 animate-pulse' : 'text-indigo-600'}`} />
            <span>{String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}</span>
          </div>

          <button
            onClick={handleSubmit}
            disabled={submitting}
            className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-indigo-700 transition disabled:opacity-50"
          >
            {submitting ? 'Scoring...' : `Submit (${answeredCount}/${questions.length})`}
          </button>
        </div>
      </div>

      {/* Question Card */}
      {currentQ && (
        <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-6">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
              Question {currentIndex + 1} of {questions.length}
            </span>
            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
              Sub-Topic: {currentQ.topic}
            </span>
          </div>

          {/* Question Text */}
          <h3 className="text-lg font-bold text-slate-900 leading-snug">
            {currentQ.question_text}
          </h3>

          {/* Options */}
          <div className="mt-6 space-y-3">
            {currentQ.options.map((opt, idx) => {
              const isSelected = selectedAnswers[currentQ.id] === idx;
              return (
                <div
                  key={idx}
                  onClick={() => handleSelectOption(currentQ.id, idx)}
                  className={`flex items-center gap-3.5 rounded-2xl border p-4 text-xs sm:text-sm font-medium transition cursor-pointer ${
                    isSelected
                      ? 'border-indigo-600 bg-indigo-50/70 text-indigo-950 ring-2 ring-indigo-500/20 shadow-xs'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <div className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold border ${
                    isSelected
                      ? 'border-indigo-600 bg-indigo-600 text-white'
                      : 'border-slate-300 text-slate-500'
                  }`}>
                    {String.fromCharCode(65 + idx)}
                  </div>
                  <span className="flex-1">{opt}</span>
                </div>
              );
            })}
          </div>

          {/* Navigation Controls */}
          <div className="mt-8 flex items-center justify-between pt-4 border-t border-slate-100">
            <button
              onClick={() => setCurrentIndex(prev => Math.max(0, prev - 1))}
              disabled={currentIndex === 0}
              className="flex items-center gap-1 rounded-xl px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 disabled:opacity-40"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Previous</span>
            </button>

            {/* Question Quick Circles */}
            <div className="flex items-center gap-1.5 overflow-x-auto px-2">
              {questions.map((q, idx) => {
                const isAnswered = selectedAnswers[q.id] !== undefined;
                const isCurrent = currentIndex === idx;
                return (
                  <button
                    key={q.id}
                    onClick={() => setCurrentIndex(idx)}
                    className={`h-7 w-7 rounded-lg text-xs font-bold transition ${
                      isCurrent
                        ? 'bg-indigo-600 text-white shadow-xs'
                        : isAnswered
                        ? 'bg-indigo-100 text-indigo-800'
                        : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>

            {currentIndex < questions.length - 1 ? (
              <button
                onClick={() => setCurrentIndex(prev => Math.min(questions.length - 1, prev + 1))}
                className="flex items-center gap-1 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
              >
                <span>Next</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={submitting}
                className="flex items-center gap-1 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 shadow-md shadow-indigo-100"
              >
                <span>Finish & Submit</span>
                <CheckCircle2 className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
