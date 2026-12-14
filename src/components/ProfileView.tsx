import React, { useState } from 'react';
import {
  Bell,
  Check,
  Download,
  RotateCcw,
  Sliders,
  Volume2,
} from 'lucide-react';
import {
  LearningPreferences,
  PlatformState,
  UserProfile,
} from '../types/learning';
import { computeLevel } from '../lib/storage';
import { playTone } from '../lib/sound';

interface ProfileViewProps {
  state: PlatformState;
  onUpdateUser: (patch: Partial<UserProfile>) => void;
  onUpdatePreferences: (patch: Partial<LearningPreferences>) => void;
  onResetProgress: () => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  state,
  onUpdateUser,
  onUpdatePreferences,
  onResetProgress,
}) => {
  const { user } = state;
  const levelInfo = computeLevel(user.totalXp);

  const [name, setName] = useState(user.name);
  const [tagline, setTagline] = useState(user.tagline);
  const [email, setEmail] = useState(user.email);
  const [savedNotice, setSavedNotice] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim() || user.name;
    const initials = cleanName
      .split(/\s+/)
      .slice(0, 2)
      .map((s) => s[0]?.toUpperCase() || '')
      .join('');

    onUpdateUser({
      name: cleanName,
      tagline: tagline.trim(),
      email: email.trim() || user.email,
      avatarInitials: initials || 'RA',
    });
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2200);
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `trailingo-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <div className="space-y-1">
        <p className="text-xs font-medium text-slate-500">
          Account & Personalization
        </p>
        <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900">
          Profile & Preferences
        </h1>
      </div>

      {/* User Identity Card */}
      <section className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center gap-5 pb-6 border-b border-slate-100">
          <div className="w-16 h-16 rounded-2xl bg-blue-600 text-white font-display text-2xl font-bold flex items-center justify-center shrink-0">
            {user.avatarInitials}
          </div>
          <div className="space-y-1">
            <h2 className="font-display text-xl font-bold text-slate-900">
              {user.name}
            </h2>
            <p className="text-xs font-medium text-slate-500 tabular-nums">
              {user.handle} · Level {levelInfo.level} · {user.totalXp} XP ·{' '}
              {user.streakDays}-day streak
            </p>
          </div>
        </div>

        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="profile-name"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Display Name
              </label>
              <input
                id="profile-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-600/30 focus:border-blue-600"
              />
            </div>

            <div>
              <label
                htmlFor="profile-email"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Account Email
              </label>
              <input
                id="profile-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-600/30 focus:border-blue-600"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="profile-tagline"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Learning Bio / Focus Motto
            </label>
            <input
              id="profile-tagline"
              type="text"
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-600/30 focus:border-blue-600"
            />
          </div>

          <div className="flex items-center justify-between pt-2">
            <span className="text-xs text-emerald-700 font-semibold">
              {savedNotice ? 'Profile details saved.' : ''}
            </span>
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>Save Profile</span>
            </button>
          </div>
        </form>
      </section>

      {/* Learning Preferences */}
      <section className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
        <div className="flex items-center gap-2.5">
          <Sliders className="w-5 h-5 text-blue-600" />
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900">
              Learning Preferences
            </h2>
            <p className="text-xs text-slate-500">
              Adjust daily targets and how lessons adapt to your schedule
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {/* Daily XP Goal */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-700">
              Daily XP Goal
            </label>
            <div className="grid grid-cols-4 gap-2">
              {([30, 50, 100, 150] as const).map((xp) => (
                <button
                  key={xp}
                  type="button"
                  onClick={() => onUpdatePreferences({ dailyXpGoal: xp })}
                  className={`py-2 px-2 rounded-xl text-xs font-semibold tabular-nums border transition-colors cursor-pointer ${
                    user.preferences.dailyXpGoal === xp
                      ? 'bg-blue-600 border-blue-600 text-white'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-slate-300'
                  }`}
                >
                  {xp} XP
                </button>
              ))}
            </div>
          </div>

          {/* Daily Minutes */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-700">
              Daily Time Commitment
            </label>
            <div className="grid grid-cols-4 gap-2">
              {([10, 15, 30, 45] as const).map((mins) => (
                <button
                  key={mins}
                  type="button"
                  onClick={() => onUpdatePreferences({ dailyMinutesTarget: mins })}
                  className={`py-2 px-2 rounded-xl text-xs font-semibold tabular-nums border transition-colors cursor-pointer ${
                    user.preferences.dailyMinutesTarget === mins
                      ? 'bg-blue-600 border-blue-600 text-white'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-slate-300'
                  }`}
                >
                  {mins} min
                </button>
              ))}
            </div>
          </div>

          {/* Pace */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-700">
              Learning Pace
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['Relaxed', 'Balanced', 'Intensive'] as const).map((pace) => (
                <button
                  key={pace}
                  type="button"
                  onClick={() => onUpdatePreferences({ learningPace: pace })}
                  className={`py-2 px-3 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                    user.preferences.learningPace === pace
                      ? 'bg-slate-900 border-slate-900 text-white'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-slate-300'
                  }`}
                >
                  {pace}
                </button>
              ))}
            </div>
          </div>

          {/* Activity Focus */}
          <div className="space-y-2">
            <label
              htmlFor="preferred-focus"
              className="block text-xs font-semibold text-slate-700"
            >
              Preferred Activity Mix
            </label>
            <select
              id="preferred-focus"
              value={user.preferences.preferredFocus}
              onChange={(e) =>
                onUpdatePreferences({
                  preferredFocus: e.target.value as LearningPreferences['preferredFocus'],
                })
              }
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600/30"
            >
              <option value="Mixed">Balanced Mix (All 4 Formats)</option>
              <option value="Hands-on">Hands-on Exercises Priority</option>
              <option value="Visual & Conceptual">Visual & Conceptual First</option>
              <option value="Rapid Recall">Rapid Flashcard Recall</option>
            </select>
          </div>
        </div>
      </section>

      {/* Settings & Account Configuration */}
      <section className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-xs space-y-5">
        <h2 className="font-display text-lg font-bold text-slate-900">
          Settings & Account Configuration
        </h2>

        <div className="divide-y divide-slate-100">
          {/* Sound Effects */}
          <div className="py-4 flex items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <Volume2 className="w-5 h-5 text-slate-400 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-slate-900">
                  Interactive Sound Feedback
                </p>
                <p className="text-xs text-slate-500">
                  Play subtle audio cues for correct answers and completed units
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => playTone('correct', true)}
                className="text-xs font-semibold text-blue-600 hover:text-blue-700 cursor-pointer"
              >
                Test chime
              </button>
              <button
                type="button"
                role="switch"
                aria-checked={user.preferences.soundEffects}
                onClick={() =>
                  onUpdatePreferences({
                    soundEffects: !user.preferences.soundEffects,
                  })
                }
                className={`w-11 h-6 rounded-full transition-colors p-0.5 cursor-pointer ${
                  user.preferences.soundEffects ? 'bg-blue-600' : 'bg-slate-200'
                }`}
              >
                <span
                  className={`block w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                    user.preferences.soundEffects
                      ? 'translate-x-5'
                      : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Daily Reminders */}
          <div className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <Bell className="w-5 h-5 text-slate-400 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-slate-900">
                  Daily Practice Reminder
                </p>
                <p className="text-xs text-slate-500">
                  Keep your learning streak steady at your preferred hour
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <input
                type="time"
                value={user.preferences.reminderTime}
                disabled={!user.preferences.reminderEnabled}
                onChange={(e) =>
                  onUpdatePreferences({ reminderTime: e.target.value })
                }
                aria-label="Reminder time"
                className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono text-slate-800 disabled:opacity-50"
              />
              <button
                type="button"
                role="switch"
                aria-checked={user.preferences.reminderEnabled}
                onClick={() =>
                  onUpdatePreferences({
                    reminderEnabled: !user.preferences.reminderEnabled,
                  })
                }
                className={`w-11 h-6 rounded-full transition-colors p-0.5 cursor-pointer ${
                  user.preferences.reminderEnabled
                    ? 'bg-blue-600'
                    : 'bg-slate-200'
                }`}
              >
                <span
                  className={`block w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                    user.preferences.reminderEnabled
                      ? 'translate-x-5'
                      : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Auto-show hints */}
          <div className="py-4 flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-slate-900">
                Show Hints Automatically
              </p>
              <p className="text-xs text-slate-500">
                Display contextual hints right away on flashcards and exercises
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={user.preferences.autoShowHints}
              onClick={() =>
                onUpdatePreferences({
                  autoShowHints: !user.preferences.autoShowHints,
                })
              }
              className={`w-11 h-6 rounded-full transition-colors p-0.5 cursor-pointer shrink-0 ${
                user.preferences.autoShowHints ? 'bg-blue-600' : 'bg-slate-200'
              }`}
            >
              <span
                className={`block w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                  user.preferences.autoShowHints
                    ? 'translate-x-5'
                    : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Data Export & Reset */}
        <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded-xl transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Export Progress (JSON)</span>
          </button>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-white border border-rose-200 hover:bg-rose-50 text-rose-700 text-xs font-semibold rounded-xl transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset Demo Progress</span>
            </button>
          ) : (
            <div className="flex items-center gap-2 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
              <span className="text-xs font-medium text-rose-800">
                Restore starter journeys?
              </span>
              <button
                type="button"
                onClick={() => {
                  onResetProgress();
                  setConfirmReset(false);
                }}
                className="px-3 py-1 bg-rose-600 text-white text-xs font-semibold rounded-lg cursor-pointer"
              >
                Confirm
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-2 py-1 text-xs font-semibold text-slate-600 cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
