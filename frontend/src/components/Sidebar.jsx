import React from 'react';
import { 
  LayoutDashboard, 
  BookOpen, 
  GraduationCap, 
  HelpCircle, 
  Bot, 
  BarChart3, 
  Database, 
  Cpu, 
  Globe2, 
  Settings, 
  Layers, 
  ShieldAlert,
  X,
  Sparkles
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Sidebar({ isOpen, onClose, activePage, onNavigate }) {
  const { user } = useAuth();

  const studentNav = [
    { id: 'dashboard', label: 'Student Dashboard', icon: LayoutDashboard },
    { id: 'resources', label: 'Resource Library', icon: BookOpen },
    { id: 'courses', label: 'My Learning & Courses', icon: GraduationCap },
    { id: 'quizzes', label: 'Quizzes & Practice', icon: HelpCircle },
    { id: 'ai-assistant', label: 'SmartLearn AI Assistant', icon: Bot, highlight: true },
    { id: 'analytics', label: 'Learning Analytics', icon: BarChart3 },
    { id: 'bigdata', label: 'Big Data Analytics', icon: Database },
    { id: 'iot', label: 'Classroom IoT Telemetry', icon: Cpu },
    { id: 'sdg4', label: 'SDG 4: Quality Education', icon: Globe2 },
    { id: 'profile', label: 'Profile & Learning Goals', icon: Settings },
  ];

  const teacherNav = [
    { id: 'teacher-dashboard', label: 'Teacher Management', icon: Layers, highlight: true },
    { id: 'resources', label: 'Manage Resources', icon: BookOpen },
    { id: 'courses', label: 'Course Catalog', icon: GraduationCap },
    { id: 'quizzes', label: 'Quiz Assessments', icon: HelpCircle },
    { id: 'analytics', label: 'Student Analytics', icon: BarChart3 },
    { id: 'iot', label: 'Classroom Environment', icon: Cpu },
    { id: 'sdg4', label: 'SDG 4 Education', icon: Globe2 },
  ];

  const adminNav = [
    { id: 'admin-dashboard', label: 'Admin Control Center', icon: ShieldAlert, highlight: true },
    { id: 'bigdata', label: 'Big Data Pipeline', icon: Database },
    { id: 'resources', label: 'Resource Governance', icon: BookOpen },
    { id: 'iot', label: 'Campus IoT System', icon: Cpu },
    { id: 'analytics', label: 'Institutional Analytics', icon: BarChart3 },
    { id: 'sdg4', label: 'SDG 4 Compliance', icon: Globe2 },
  ];

  let navItems = studentNav;
  if (user?.role === 'teacher') navItems = teacherNav;
  if (user?.role === 'admin') navItems = adminNav;

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div 
          onClick={onClose}
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-xs md:hidden"
        />
      )}

      {/* Sidebar Panel */}
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform duration-200 ease-in-out md:static md:translate-x-0 ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        {/* Mobile Header */}
        <div className="flex h-16 items-center justify-between border-b border-slate-100 px-4 md:hidden">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-indigo-600" />
            <span className="font-bold text-slate-800">SmartLearn</span>
          </div>
          <button 
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* User Quick Info */}
        {user && (
          <div className="m-3 rounded-xl bg-slate-50 p-3 border border-slate-100">
            <div className="flex items-center gap-3">
              <img 
                src={user.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.full_name}`}
                alt={user.full_name}
                className="h-10 w-10 rounded-full border border-slate-200 object-cover"
              />
              <div className="overflow-hidden">
                <p className="truncate text-xs font-bold text-slate-800">{user.full_name}</p>
                <span className="inline-block rounded bg-indigo-100 px-1.5 py-0.2 text-[10px] font-semibold text-indigo-700 capitalize">
                  {user.role}
                </span>
              </div>
            </div>
            {user.role === 'student' && user.profile && (
              <div className="mt-2.5 pt-2 border-t border-slate-200/60 flex items-center justify-between text-[11px] text-slate-500">
                <span>Streak: 🔥 {user.profile.learning_streak_days} days</span>
                <span>Level: {user.profile.skill_level}</span>
              </div>
            )}
          </div>
        )}

        {/* Navigation Links */}
        <div className="flex-1 overflow-y-auto px-3 py-2 space-y-1">
          <p className="px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Navigation Menu
          </p>

          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  onNavigate(item.id);
                  onClose();
                }}
                className={`group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-medium transition-all ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-200'
                    : item.highlight
                    ? 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-200/60'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className={`h-4 w-4 shrink-0 transition ${
                  isActive ? 'text-white' : item.highlight ? 'text-emerald-600' : 'text-slate-400 group-hover:text-slate-700'
                }`} />
                <span className="truncate">{item.label}</span>
                {item.highlight && !isActive && (
                  <span className="ml-auto rounded-full bg-emerald-200 px-1.5 py-0.5 text-[9px] font-bold text-emerald-800">
                    AI
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Bottom SDG 4 Badge */}
        <div className="p-3 border-t border-slate-100">
          <div 
            onClick={() => onNavigate('sdg4')}
            className="flex cursor-pointer items-center gap-2.5 rounded-xl bg-gradient-to-r from-red-500/10 via-amber-500/10 to-emerald-500/10 p-2.5 border border-slate-200/60 hover:brightness-95 transition"
          >
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-red-600 text-white font-bold text-[10px]">
              4
            </div>
            <div>
              <p className="text-[11px] font-bold text-slate-800 leading-tight">UN SDG 4 Champion</p>
              <p className="text-[10px] text-slate-500">Quality Education For All</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
