import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';

// Pages
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import StudentDashboard from './pages/StudentDashboard';
import ResourceLibrary from './pages/ResourceLibrary';
import CoursesPage from './pages/CoursesPage';
import ModulePlayer from './pages/ModulePlayer';
import QuizHub from './pages/QuizHub';
import QuizPlayer from './pages/QuizPlayer';
import QuizResults from './pages/QuizResults';
import AIAssistant from './pages/AIAssistant';
import AnalyticsPage from './pages/AnalyticsPage';
import TeacherDashboard from './pages/TeacherDashboard';
import AdminDashboard from './pages/AdminDashboard';
import ProfilePage from './pages/ProfilePage';

/** Role guard: redirects unauthorised users to their home page */
function RoleGuard({ allowedRoles, user, children, onNavigate }) {
  if (!user) {
    return null; // loading or logged out — handled elsewhere
  }
  if (!allowedRoles.includes(user.role)) {
    // silently redirect instead of crashing
    const home = user.role === 'admin' ? 'admin-dashboard'
      : user.role === 'teacher' ? 'teacher-dashboard'
      : 'dashboard';
    React.useEffect(() => { onNavigate(home); }, []);
    return (
      <div className="flex h-96 items-center justify-center text-slate-500 text-sm font-semibold">
        Access denied. Redirecting…
      </div>
    );
  }
  return children;
}

function AppContent() {
  const { user, loading } = useAuth();
  const [activePage, setActivePage] = useState('landing');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // State for active quiz taking & results
  const [activeQuizId, setActiveQuizId] = useState(null);
  const [quizResult, setQuizResult] = useState(null);

  // State for module player
  const [moduleContext, setModuleContext] = useState({ courseId: null, moduleId: null });

  // State for module-quiz linking (when quiz is taken from within a module)
  const [moduleQuizContext, setModuleQuizContext] = useState(null); // { quizId, courseId, moduleId }

  // If user is logged in and still on landing page, redirect
  React.useEffect(() => {
    if (user && (activePage === 'landing' || activePage === 'login' || activePage === 'signup')) {
      if (user.role === 'teacher') setActivePage('teacher-dashboard');
      else if (user.role === 'admin') setActivePage('admin-dashboard');
      else setActivePage('dashboard');
    }
  }, [user]);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent"></div>
          <p className="text-xs font-bold text-slate-600">Initializing SmartLearn Platform...</p>
        </div>
      </div>
    );
  }

  const navigateTo = (page, data) => {
    if (page === 'module-player' && data) {
      setModuleContext({ courseId: data.courseId, moduleId: data.moduleId });
    }
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartQuiz = (quizId, courseId, moduleId) => {
    setActiveQuizId(quizId);
    if (courseId && moduleId) {
      setModuleQuizContext({ quizId, courseId, moduleId });
    } else {
      setModuleQuizContext(null);
    }
    setActivePage('quiz-player');
  };

  const handleQuizFinished = (resultPayload) => {
    setQuizResult({
      ...resultPayload,
      _moduleQuizContext: moduleQuizContext
    });
    setActivePage('quiz-results');
  };

  // Render Page Content
  const renderPage = () => {
    switch (activePage) {
      case 'landing':
        return <LandingPage onNavigate={navigateTo} />;
      case 'login':
        return <LoginPage onNavigate={navigateTo} />;
      case 'signup':
        return <SignupPage onNavigate={navigateTo} />;

      // ── Student pages ─────────────────────────────────────────────────
      case 'dashboard':
        return <StudentDashboard onNavigate={navigateTo} />;
      case 'resources':
        return <ResourceLibrary onNavigate={navigateTo} />;
      case 'courses':
        return <CoursesPage onNavigate={navigateTo} />;
      case 'module-player':
        return (
          <ModulePlayer
            courseId={moduleContext.courseId}
            moduleId={moduleContext.moduleId}
            onBack={() => navigateTo('courses')}
            onStartQuiz={(quizId, courseId, moduleId) => handleStartQuiz(quizId, courseId, moduleId)}
            onNavigate={navigateTo}
          />
        );
      case 'quizzes':
        return <QuizHub onStartQuiz={(quizId) => handleStartQuiz(quizId)} onNavigate={navigateTo} />;
      case 'quiz-player':
        return (
          <QuizPlayer
            quizId={activeQuizId}
            moduleQuizContext={moduleQuizContext}
            onQuizFinished={handleQuizFinished}
            onCancel={() => {
              if (moduleQuizContext) {
                navigateTo('module-player', { courseId: moduleQuizContext.courseId, moduleId: moduleQuizContext.moduleId });
              } else {
                navigateTo('quizzes');
              }
            }}
          />
        );
      case 'quiz-results':
        return (
          <QuizResults
            result={quizResult}
            onRetake={() => {
              if (moduleQuizContext) {
                handleStartQuiz(moduleQuizContext.quizId, moduleQuizContext.courseId, moduleQuizContext.moduleId);
              } else if (activeQuizId) {
                handleStartQuiz(activeQuizId);
              }
            }}
            onNavigate={navigateTo}
            onSelectResource={() => navigateTo('resources')}
            moduleQuizContext={quizResult?._moduleQuizContext}
          />
        );
      case 'ai-assistant':
        return <AIAssistant onNavigate={navigateTo} />;
      case 'analytics':
        return <AnalyticsPage onNavigate={navigateTo} />;
      case 'profile':
        return <ProfilePage onNavigate={navigateTo} />;

      // ── Teacher pages (role-guarded) ──────────────────────────────────
      case 'teacher-dashboard':
        return user && (user.role === 'teacher' || user.role === 'admin')
          ? <TeacherDashboard onNavigate={navigateTo} />
          : <AccessDenied onNavigate={navigateTo} user={user} />;

      // ── Admin pages (role-guarded) ────────────────────────────────────
      case 'admin-dashboard':
        return user && user.role === 'admin'
          ? <AdminDashboard onNavigate={navigateTo} />
          : <AccessDenied onNavigate={navigateTo} user={user} />;

      default:
        // Redirect to role-appropriate home
        if (user?.role === 'admin') return <AdminDashboard onNavigate={navigateTo} />;
        if (user?.role === 'teacher') return <TeacherDashboard onNavigate={navigateTo} />;
        return <StudentDashboard onNavigate={navigateTo} />;
    }
  };

  const isPublicPage = activePage === 'landing' || activePage === 'login' || activePage === 'signup';

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col antialiased">
      <Navbar
        onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
        activePage={activePage}
        onNavigate={navigateTo}
      />

      <div className="flex flex-1">
        {user && (
          <Sidebar
            isOpen={sidebarOpen}
            onClose={() => setSidebarOpen(false)}
            activePage={activePage}
            onNavigate={navigateTo}
          />
        )}

        <main className={`flex-1 overflow-x-hidden ${isPublicPage && !user ? 'p-0' : 'p-4 sm:p-6 lg:p-8'}`}>
          <div className="mx-auto max-w-7xl">
            {renderPage()}
          </div>
        </main>
      </div>
    </div>
  );
}

function AccessDenied({ onNavigate, user }) {
  React.useEffect(() => {
    const timer = setTimeout(() => {
      if (!user) return;
      if (user.role === 'admin') onNavigate('admin-dashboard');
      else if (user.role === 'teacher') onNavigate('teacher-dashboard');
      else onNavigate('dashboard');
    }, 1500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="flex h-96 flex-col items-center justify-center gap-4 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-rose-100">
        <svg className="h-8 w-8 text-rose-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M12 3a9 9 0 100 18A9 9 0 0012 3z" />
        </svg>
      </div>
      <div>
        <h2 className="text-lg font-bold text-slate-800">Access Denied</h2>
        <p className="text-sm text-slate-500 mt-1">You don't have permission to view this page.</p>
        <p className="text-xs text-slate-400 mt-1">Redirecting you back…</p>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
