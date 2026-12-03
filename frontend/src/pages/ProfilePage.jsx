import React, { useState } from 'react';
import { User, Mail, Shield, Check, Flame, Clock, Award, Save, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../api/client';

export default function ProfilePage() {
  const { user, refreshProfile } = useAuth();
  const profile = user?.profile;

  const [fullName, setFullName] = useState(user?.full_name || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [skillLevel, setSkillLevel] = useState(profile?.skill_level || 'Beginner');
  const [interests, setInterests] = useState(profile?.interests || ['Machine Learning', 'Artificial Intelligence']);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  const allInterests = [
    'Machine Learning',
    'Artificial Intelligence',
    'Deep Learning',
    'Python Programming',
    'Data Science',
    'Cloud Computing',
    'Computer Vision',
    'Natural Language Processing',
  ];

  const toggleInterest = (item) => {
    if (interests.includes(item)) {
      setInterests(interests.filter(i => i !== item));
    } else {
      setInterests([...interests, item]);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSuccessMsg('');
    try {
      await api.updateProfile({
        full_name: fullName,
        bio: bio,
        skill_level: skillLevel,
        interests: interests
      });
      await refreshProfile();
      setSuccessMsg('✓ Profile and learning preferences saved! Your ML recommendations have been recomputed.');
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      alert("Save failed: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          User Profile & Recommendation Preferences
        </h1>
        <p className="mt-1 text-xs text-slate-500">
          Tailor your declared interests and skill target to immediately steer the ML recommendation engine.
        </p>
      </div>

      {successMsg && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs font-semibold text-emerald-800 animate-in fade-in">
          {successMsg}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left Column: Avatar & Learning Stats */}
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs text-center space-y-4">
          <div className="mx-auto relative h-24 w-24">
            <img 
              src={user?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.full_name}`}
              alt={user?.full_name}
              className="h-24 w-24 rounded-full object-cover border-4 border-indigo-100 shadow-md"
            />
            <span className="absolute bottom-0 right-0 rounded-full bg-emerald-500 p-1.5 ring-2 ring-white" />
          </div>

          <div>
            <h2 className="text-lg font-bold text-slate-900">{user?.full_name}</h2>
            <p className="text-xs text-slate-400">{user?.email}</p>
            <span className="mt-2 inline-block rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-bold text-indigo-700 capitalize">
              {user?.role} Portal
            </span>
          </div>

          {user?.role === 'student' && profile && (
            <div className="mt-4 pt-4 border-t border-slate-100 space-y-3 text-left">
              <div className="flex items-center justify-between text-xs text-slate-600">
                <span className="flex items-center gap-1.5">
                  <Flame className="h-4 w-4 text-rose-500" />
                  Learning Streak:
                </span>
                <span className="font-bold text-slate-900">{profile.learning_streak_days} Days</span>
              </div>
              <div className="flex items-center justify-between text-xs text-slate-600">
                <span className="flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-indigo-600" />
                  Study Hours Logged:
                </span>
                <span className="font-bold text-slate-900">{Math.round(profile.total_study_minutes / 60 * 10) / 10}h</span>
              </div>
              <div className="flex items-center justify-between text-xs text-slate-600">
                <span className="flex items-center gap-1.5">
                  <Award className="h-4 w-4 text-amber-500" />
                  Skill Target:
                </span>
                <span className="font-bold text-indigo-600">{skillLevel}</span>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Preferences Form */}
        <div className="md:col-span-2 rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs">
          <form onSubmit={handleSave} className="space-y-5">
            <div>
              <label className="block text-xs font-semibold text-slate-700">Display Name</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-xs focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">Bio & Educational Background</label>
              <textarea
                rows={2}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Share your technical interests, degree, or learning targets..."
                className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-xs focus:border-indigo-500 focus:outline-none"
              />
            </div>

            {user?.role === 'student' && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Skill Level</label>
                  <div className="grid grid-cols-3 gap-2">
                    {['Beginner', 'Intermediate', 'Advanced'].map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => setSkillLevel(lvl)}
                        className={`rounded-xl border py-2 text-xs font-semibold transition ${
                          skillLevel === lvl
                            ? 'border-indigo-600 bg-indigo-50 text-indigo-700 shadow-xs'
                            : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="flex items-center gap-1.5 mb-1.5">
                    <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
                    <label className="block text-xs font-semibold text-slate-700">
                      Recommendation Interest Signals (Directly tunes TF-IDF engine):
                    </label>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {allInterests.map((item) => {
                      const isSel = interests.includes(item);
                      return (
                        <button
                          key={item}
                          type="button"
                          onClick={() => toggleInterest(item)}
                          className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition ${
                            isSel
                              ? 'bg-indigo-600 text-white shadow-xs'
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          }`}
                        >
                          {isSel && <Check className="h-3.5 w-3.5" />}
                          <span>{item}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            )}

            <div className="border-t border-slate-100 pt-4 flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-indigo-100 hover:bg-indigo-700 transition disabled:opacity-50"
              >
                <Save className="h-4 w-4" />
                <span>{saving ? 'Updating...' : 'Save & Recalculate Recommendations'}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
