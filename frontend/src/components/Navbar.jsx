import React, { useState } from 'react';
import { 
  Bell, 
  Search, 
  User, 
  LogOut, 
  Sparkles, 
  Menu, 
  ShieldCheck, 
  GraduationCap, 
  Briefcase,
  ChevronDown
} from 'lucide-react';
import { useAuth, DEMO_CREDENTIALS } from '../context/AuthContext';

export default function Navbar({ onToggleSidebar, activePage, onNavigate }) {
  const { user, logout, quickLogin } = useAuth();
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showRoleSwitcher, setShowRoleSwitcher] = useState(false);

  const getRoleBadge = (role) => {
    switch (role) {
      case 'admin':
        return { label: 'Administrator', bg: 'bg-rose-100 text-rose-700 border-rose-200', icon: ShieldCheck };
      case 'teacher':
        return { label: 'Teacher / Instructor', bg: 'bg-amber-100 text-amber-700 border-amber-200', icon: Briefcase };
      default:
        return { label: 'Student', bg: 'bg-indigo-100 text-indigo-700 border-indigo-200', icon: GraduationCap };
    }
  };

  const badge = user ? getRoleBadge(user.role) : null;
  const RoleIcon = badge ? badge.icon : GraduationCap;

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur-md sm:px-6">
      {/* Left section: Hamburger & Platform Brand */}
      <div className="flex items-center gap-3">
        <button 
          onClick={onToggleSidebar}
          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-700 md:hidden"
          title="Toggle Navigation"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div 
          onClick={() => onNavigate(user ? 'dashboard' : 'landing')} 
          className="flex cursor-pointer items-center gap-2.5 transition hover:opacity-90"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-emerald-400 text-white shadow-md shadow-indigo-100">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-xl font-bold tracking-tight text-slate-900">SmartLearn</span>
              <span className="rounded bg-indigo-600/10 px-1.5 py-0.5 text-[10px] font-semibold tracking-wider text-indigo-600 uppercase">
                AI SaaS
              </span>
            </div>
            <p className="hidden text-[11px] font-medium text-slate-400 sm:block">
              AI-Powered Learning • ML Recommendations • Adaptive Education
            </p>
          </div>
        </div>
      </div>

      {/* Middle: Active context indicator */}
      <div className="hidden lg:flex items-center gap-2 text-sm text-slate-500">
        <span className="capitalize font-medium text-slate-800">
          {activePage.replace('-', ' ')}
        </span>
      </div>

      {/* Right Section: Role Switcher Demo, Notifications, Profile */}
      <div className="flex items-center gap-3">
        {user ? (
          <>
            {/* Quick Demo Role Switcher Dropdown */}
            <div className="relative">
              <button 
                onClick={() => setShowRoleSwitcher(!showRoleSwitcher)}
                className={`flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold shadow-xs transition hover:brightness-95 ${badge.bg}`}
                title="Switch demo persona for testing"
              >
                <RoleIcon className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{badge.label}</span>
                <span className="sm:hidden capitalize">{user.role}</span>
                <ChevronDown className="h-3 w-3 opacity-60" />
              </button>

              {showRoleSwitcher && (
                <div 
                  className="absolute right-0 mt-2 w-64 rounded-xl border border-slate-200 bg-white p-2 shadow-xl z-50 animate-in fade-in slide-in-from-top-2"
                  onMouseLeave={() => setShowRoleSwitcher(false)}
                >
                  <div className="px-3 py-2 border-b border-slate-100">
                    <p className="text-xs font-semibold text-slate-800">Switch Demo Persona</p>
                    <p className="text-[11px] text-slate-400">Instantly test role-based dashboards</p>
                  </div>
                  <div className="mt-1 space-y-1">
                    <button
                      onClick={() => { quickLogin('student'); setShowRoleSwitcher(false); }}
                      className={`w-full flex items-center justify-between rounded-lg px-3 py-2 text-xs font-medium transition ${user.role === 'student' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-700 hover:bg-slate-50'}`}
                    >
                      <div className="flex items-center gap-2">
                        <GraduationCap className="h-4 w-4 text-indigo-600" />
                        <span>Student (Alex Rivera)</span>
                      </div>
                      {user.role === 'student' && <span className="h-2 w-2 rounded-full bg-indigo-600"></span>}
                    </button>

                    <button
                      onClick={() => { quickLogin('teacher'); setShowRoleSwitcher(false); }}
                      className={`w-full flex items-center justify-between rounded-lg px-3 py-2 text-xs font-medium transition ${user.role === 'teacher' ? 'bg-amber-50 text-amber-700' : 'text-slate-700 hover:bg-slate-50'}`}
                    >
                      <div className="flex items-center gap-2">
                        <Briefcase className="h-4 w-4 text-amber-600" />
                        <span>Teacher (Dr. Elena Vance)</span>
                      </div>
                      {user.role === 'teacher' && <span className="h-2 w-2 rounded-full bg-amber-600"></span>}
                    </button>

                    <button
                      onClick={() => { quickLogin('admin'); setShowRoleSwitcher(false); }}
                      className={`w-full flex items-center justify-between rounded-lg px-3 py-2 text-xs font-medium transition ${user.role === 'admin' ? 'bg-rose-50 text-rose-700' : 'text-slate-700 hover:bg-slate-50'}`}
                    >
                      <div className="flex items-center gap-2">
                        <ShieldCheck className="h-4 w-4 text-rose-600" />
                        <span>Admin (Sarah Connor)</span>
                      </div>
                      {user.role === 'admin' && <span className="h-2 w-2 rounded-full bg-rose-600"></span>}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* SmartLearn AI quick trigger button */}
            <button
              onClick={() => onNavigate('ai-assistant')}
              className="hidden sm:flex items-center gap-1.5 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 transition border border-emerald-200"
              title="Open SmartLearn AI"
            >
              <Sparkles className="h-3.5 w-3.5 text-emerald-600" />
              <span>SmartLearn AI</span>
            </button>

            {/* Notifications */}
            <button 
              onClick={() => alert("Notification: The ML engine has recalculated your recommendations based on your recent quiz!")}
              className="relative rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-700"
              title="Notifications"
            >
              <Bell className="h-5 w-5" />
              <span className="absolute top-1.5 right-1.5 flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-indigo-400 opacity-75"></span>
                <span className="relative inline-flex h-2 w-2 rounded-full bg-indigo-600"></span>
              </span>
            </button>

            {/* User Profile avatar dropdown */}
            <div className="relative">
              <button 
                onClick={() => setShowProfileMenu(!showProfileMenu)}
                className="flex items-center gap-2 rounded-full focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
              >
                <img 
                  src={user.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.full_name}`}
                  alt={user.full_name} 
                  className="h-9 w-9 rounded-full object-cover border-2 border-indigo-200"
                />
              </button>

              {showProfileMenu && (
                <div 
                  className="absolute right-0 mt-2 w-56 rounded-xl border border-slate-200 bg-white p-2 shadow-xl z-50 animate-in fade-in slide-in-from-top-2"
                  onMouseLeave={() => setShowProfileMenu(false)}
                >
                  <div className="border-b border-slate-100 px-3 py-2">
                    <p className="text-sm font-semibold text-slate-900">{user.full_name}</p>
                    <p className="text-xs text-slate-500 truncate">{user.email}</p>
                  </div>
                  <div className="mt-1 space-y-0.5">
                    <button
                      onClick={() => { onNavigate('profile'); setShowProfileMenu(false); }}
                      className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      <User className="h-4 w-4 text-slate-400" />
                      <span>Profile & Learning Goals</span>
                    </button>
                    <button
                      onClick={() => { logout(); setShowProfileMenu(false); onNavigate('landing'); }}
                      className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50"
                    >
                      <LogOut className="h-4 w-4" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="flex items-center gap-2">
            <button
              onClick={() => onNavigate('login')}
              className="rounded-lg px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition"
            >
              Sign In
            </button>
            <button
              onClick={() => onNavigate('signup')}
              className="rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs hover:bg-indigo-700 transition"
            >
              Get Started
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
