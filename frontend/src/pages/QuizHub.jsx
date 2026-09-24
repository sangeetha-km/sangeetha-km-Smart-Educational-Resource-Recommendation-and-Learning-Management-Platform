import React, { useEffect, useState } from 'react';
import { HelpCircle, Clock, CheckCircle2, AlertCircle, ArrowRight, Trophy, RotateCcw } from 'lucide-react';
import { api } from '../api/client';

export default function QuizHub({ onStartQuiz, onNavigate }) {
  const [quizzes, setQuizzes] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [qList, hList] = await Promise.all([
          api.getQuizzes(),
          api.getQuizHistory()
        ]);
        setQuizzes(qList);
        setHistory(hList);
      } catch (err) {
        console.error("Failed to load quizzes:", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Quiz & Assessment Center
        </h1>
        <p className="mt-1 text-xs text-slate-500">
          Assess your comprehension. Quiz results feed directly into our Machine Learning engine to diagnose weak topics!
        </p>
      </div>

      {/* Available Quizzes Grid */}
      <div>
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 mb-3">
          Available Topic Assessments
        </h2>

        {loading ? (
          <div className="flex h-32 items-center justify-center">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent"></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {quizzes.map((quiz) => (
              <div 
                key={quiz.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs hover:border-indigo-300 hover:shadow-md transition"
              >
                <div>
                  <div className="flex items-center justify-between text-[11px] mb-2">
                    <span className="rounded bg-indigo-100 px-2 py-0.5 font-bold text-indigo-700">
                      {quiz.subject}
                    </span>
                    <span className="rounded bg-slate-100 px-2 py-0.5 font-semibold text-slate-600">
                      {quiz.difficulty}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-slate-900 leading-snug">
                    {quiz.title}
                  </h3>
                  <p className="mt-2 text-xs text-slate-500 line-clamp-2 leading-relaxed">
                    {quiz.description}
                  </p>

                  <div className="mt-4 flex items-center gap-4 text-xs text-slate-500 pt-3 border-t border-slate-100">
                    <span className="flex items-center gap-1 font-medium">
                      <HelpCircle className="h-3.5 w-3.5 text-slate-400" />
                      {quiz.question_count} Questions
                    </span>
                    <span className="flex items-center gap-1 font-medium">
                      <Clock className="h-3.5 w-3.5 text-slate-400" />
                      {quiz.time_limit_minutes} Mins
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => onStartQuiz(quiz.id)}
                  className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-indigo-700 transition"
                >
                  <span>Start Assessment</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Attempts History */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <h2 className="text-sm font-bold text-slate-900 mb-1">Previous Attempts & Weak Topic Signals</h2>
        <p className="text-xs text-slate-500 mb-4">
          How your assessments influenced your personal ML recommendations
        </p>

        {history.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500 border-b border-slate-100">
                <tr>
                  <th className="py-2.5 px-3">Assessment Title</th>
                  <th className="py-2.5 px-3">Date</th>
                  <th className="py-2.5 px-3">Score</th>
                  <th className="py-2.5 px-3">Identified Weak Topics</th>
                  <th className="py-2.5 px-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {history.map((att) => (
                  <tr key={att.id} className="hover:bg-slate-50/50">
                    <td className="py-3 px-3 font-semibold text-slate-900">{att.quiz_title}</td>
                    <td className="py-3 px-3 text-slate-400">
                      {new Date(att.completed_at).toLocaleDateString()}
                    </td>
                    <td className="py-3 px-3">
                      <span className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-bold ${
                        att.passed ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                      }`}>
                        {att.score}% {att.passed ? '✓' : '⚠️'}
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      {att.weak_topics_identified && att.weak_topics_identified.length > 0 ? (
                        <div className="flex flex-wrap gap-1">
                          {att.weak_topics_identified.map((wt, i) => (
                            <span key={i} className="rounded bg-rose-50 border border-rose-200 px-1.5 py-0.5 text-[10px] font-semibold text-rose-700">
                              {wt}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-[11px] text-emerald-600 font-medium">None (High Mastery)</span>
                      )}
                    </td>
                    <td className="py-3 px-3">
                      <button
                        onClick={() => onStartQuiz(att.quiz_id)}
                        className="flex items-center gap-1 text-[11px] font-semibold text-indigo-600 hover:text-indigo-800"
                      >
                        <RotateCcw className="h-3 w-3" />
                        <span>Retake</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-xs text-slate-400 text-center py-4">No quiz attempts yet. Start one above!</p>
        )}
      </div>
    </div>
  );
}
