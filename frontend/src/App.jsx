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
import QuizHub from './pages/QuizHub';
import QuizPlayer from './pages/QuizPlayer';
import QuizResults from './pages/QuizResults';
import AIAssistant from './pages/AIAssistant';
import AnalyticsPage from './pages/AnalyticsPage';
import BigDataPage from './pages/BigDataPage';
import IoTMonitoring from './pages/IoTMonitoring';
import TeacherDashboard from './pages/TeacherDashboard';
import AdminDashboard from './pages/AdminDashboard';
import SDG4Page from './pages/SDG4Page';
import ProfilePage from './pages/ProfilePage';

function AppContent() {
  const { user, loading } = useAuth();
  const [activePage, setActivePage] = useState('landing');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  
  // State for active quiz taking & results
  const [activeQuizId, setActiveQuizId] = useState(null);
  const [quizResult, setQuizResult] = useState(null);

  // If user is logged in and still on landing page, redirect to appropriate home dashboard
  React.useEffect(() => {
    if (user && activePage === 'landing') {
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

  const navigateTo = (page) => {
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartQuiz = (quizId) => {
    setActiveQuizId(quizId);
    setActivePage('quiz-player');
  };

  const handleQuizFinished = (resultPayload) => {
    setQuizResult(resultPayload);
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
      case 'dashboard':
        return <StudentDashboard onNavigate={navigateTo} />;
      case 'resources':
        return <ResourceLibrary onNavigate={navigateTo} />;
      case 'courses':
        return <CoursesPage onNavigate={navigateTo} />;
      case 'quizzes':
        return <QuizHub onStartQuiz={handleStartQuiz} onNavigate={navigateTo} />;
      case 'quiz-player':
        return (
          <QuizPlayer
            quizId={activeQuizId}
            onQuizFinished={handleQuizFinished}
            onCancel={() => navigateTo('quizzes')}
          />
        );
      case 'quiz-results':
        return (
          <QuizResults
            result={quizResult}
            onRetake={() => activeQuizId && handleStartQuiz(activeQuizId)}
            onNavigate={navigateTo}
            onSelectResource={() => navigateTo('resources')}
          />
        );
      case 'ai-assistant':
        return <AIAssistant onNavigate={navigateTo} />;
      case 'analytics':
        return <AnalyticsPage onNavigate={navigateTo} />;
      case 'bigdata':
        return <BigDataPage onNavigate={navigateTo} />;
      case 'iot':
        return <IoTMonitoring onNavigate={navigateTo} />;
      case 'teacher-dashboard':
        return <TeacherDashboard onNavigate={navigateTo} />;
      case 'admin-dashboard':
        return <AdminDashboard onNavigate={navigateTo} />;
      case 'sdg4':
        return <SDG4Page onNavigate={navigateTo} />;
      case 'profile':
        return <ProfilePage onNavigate={navigateTo} />;
      default:
        return <StudentDashboard onNavigate={navigateTo} />;
    }
  };

  const isPublicPage = activePage === 'landing' || activePage === 'login' || activePage === 'signup';

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col antialiased">
      {/* Top Navbar */}
      <Navbar
        onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
        activePage={activePage}
        onNavigate={navigateTo}
      />

      <div className="flex flex-1">
        {/* Sidebar only shown when logged in or non-pure landing */}
        {user && (
          <Sidebar
            isOpen={sidebarOpen}
            onClose={() => setSidebarOpen(false)}
            activePage={activePage}
            onNavigate={navigateTo}
          />
        )}

        {/* Main Content Area */}
        <main className={`flex-1 overflow-x-hidden ${isPublicPage && !user ? 'p-0' : 'p-4 sm:p-6 lg:p-8'}`}>
          <div className="mx-auto max-w-7xl">
            {renderPage()}
          </div>
        </main>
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
