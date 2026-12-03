import React, { useEffect, useState } from 'react';
import { api } from '../api/client';
import { CheckCircle2, XCircle, ClipboardList } from 'lucide-react';

export default function PendingQuizzes() {
  const [quizzes, setQuizzes] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const perPage = 10;
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null); // quiz id being processed

  const loadQuizzes = async () => {
    setLoading(true);
    try {
      const data = await api.getPendingQuizzes({ page, per_page: perPage });
      setQuizzes(data.items || []);
      setTotal(data.total || 0);
    } catch (err) {
      console.error('Failed to load pending quizzes', err);
      setQuizzes([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadQuizzes();
  }, [page]);

  const approve = async (id) => {
    setActionLoading(id);
    try {
      await api.reviewQuiz(id, 'approved');
      await loadQuizzes();
    } catch (err) {
      alert('Approval failed: ' + err.message);
    } finally {
      setActionLoading(null);
    }
  };

  const reject = async (id) => {
    const reason = window.prompt('Enter rejection reason (optional):');
    if (reason === null) return; // cancelled
    setActionLoading(id);
    try {
      await api.reviewQuiz(id, 'rejected', reason || '');
      await loadQuizzes();
    } catch (err) {
      alert('Rejection failed: ' + err.message);
    } finally {
      setActionLoading(null);
    }
  };

  const totalPages = Math.max(1, Math.ceil(total / perPage));

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-100 text-amber-700">
            <ClipboardList className="h-4 w-4" />
          </span>
          <div>
            <h3 className="text-sm font-bold text-slate-900">Pending Teacher Quizzes</h3>
            <p className="text-xs text-slate-500">Review and approve or reject teacher-submitted quizzes</p>
          </div>
        </div>
        {total > 0 && (
          <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-800">
            {total} pending
          </span>
        )}
      </div>

      {loading ? (
        <div className="flex justify-center py-8">
          <div className="h-6 w-6 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent"></div>
        </div>
      ) : quizzes.length === 0 ? (
        <div className="rounded-xl bg-emerald-50 border border-emerald-100 p-6 text-center">
          <CheckCircle2 className="h-8 w-8 text-emerald-400 mx-auto mb-2" />
          <p className="text-sm font-semibold text-emerald-700">All caught up!</p>
          <p className="text-xs text-emerald-600 mt-1">No quizzes awaiting approval right now.</p>
        </div>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500 border-b border-slate-100">
                <tr>
                  <th className="py-2.5 px-3">Title</th>
                  <th className="py-2.5 px-3">Subject</th>
                  <th className="py-2.5 px-3">Topic</th>
                  <th className="py-2.5 px-3">Difficulty</th>
                  <th className="py-2.5 px-3">Questions</th>
                  <th className="py-2.5 px-3">Created By</th>
                  <th className="py-2.5 px-3">Date</th>
                  <th className="py-2.5 px-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {quizzes.map((q) => (
                  <tr key={q.id} className="hover:bg-slate-50/50">
                    <td className="py-3 px-3 font-medium text-slate-900">{q.title}</td>
                    <td className="py-3 px-3">{q.subject}</td>
                    <td className="py-3 px-3">{q.topic}</td>
                    <td className="py-3 px-3">
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        q.difficulty === 'Beginner' ? 'bg-emerald-100 text-emerald-800'
                          : q.difficulty === 'Intermediate' ? 'bg-amber-100 text-amber-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}>
                        {q.difficulty}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-center">{q.question_count ?? '—'}</td>
                    <td className="py-3 px-3 text-slate-600">{q.creator_name || `#${q.created_by}`}</td>
                    <td className="py-3 px-3 text-slate-400 font-mono text-[10px]">
                      {new Date(q.created_at).toLocaleDateString()}
                    </td>
                    <td className="py-3 px-3 space-x-2">
                      <button
                        disabled={actionLoading === q.id}
                        className="rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50 transition"
                        onClick={() => approve(q.id)}
                      >
                        {actionLoading === q.id ? '…' : 'Approve'}
                      </button>
                      <button
                        disabled={actionLoading === q.id}
                        className="rounded-lg bg-rose-600 px-2.5 py-1 text-xs font-bold text-white hover:bg-rose-700 disabled:opacity-50 transition"
                        onClick={() => reject(q.id)}
                      >
                        {actionLoading === q.id ? '…' : 'Reject'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex justify-between items-center mt-4 text-xs text-slate-600">
            <span>Page {page} of {totalPages} ({total} total)</span>
            <div className="space-x-2">
              <button
                className="rounded px-2 py-1 border border-slate-300 disabled:opacity-40 hover:bg-slate-50"
                disabled={page <= 1}
                onClick={() => setPage(page - 1)}
              >← Prev</button>
              <button
                className="rounded px-2 py-1 border border-slate-300 disabled:opacity-40 hover:bg-slate-50"
                disabled={page >= totalPages}
                onClick={() => setPage(page + 1)}
              >Next →</button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
