import React, { useMemo } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  Flame,
  Trophy,
} from 'lucide-react';
import {
  Achievement,
  LearningJourney,
  UserProfile,
} from '../types/learning';
import {
  ACCENT_TOKENS,
  ALL_CATEGORIES,
  computeLevel,
  getJourneyStats,
} from '../lib/storage';

interface ProgressViewProps {
  user: UserProfile;
  journeys: LearningJourney[];
  achievements: Achievement[];
  onOpenMap: (journeyId: string) => void;
}

export const ProgressView: React.FC<ProgressViewProps> = ({
  user,
  journeys,
  achievements,
  onOpenMap,
}) => {
  const levelInfo = computeLevel(user.totalXp);

  const enrolledJourneys = journeys.filter((j) => j.enrolled);
  const completedJourneys = journeys.filter((j) => getJourneyStats(j).isCompleted);

  // Build 84-day (12-week) streak calendar grid
  const calendarWeeks = useMemo(() => {
    const today = new Date();
    const days: Array<{ date: string; xp: number; label: string }> = [];

    for (let i = 83; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const iso = d.toISOString().slice(0, 10);
      const xp = user.dailyXpHistory[iso] || (user.activeDates.includes(iso) ? 30 : 0);
      const label = d.toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
      });
      days.push({ date: iso, xp, label });
    }

    const weeks: Array<typeof days> = [];
    for (let w = 0; w < days.length; w += 7) {
      weeks.push(days.slice(w, w + 7));
    }
    return weeks;
  }, [user.activeDates, user.dailyXpHistory]);

  // Competency breakdown across all 6 domains
  const competencies = useMemo(() => {
    return ALL_CATEGORIES.map((category) => {
      const catJourneys = journeys.filter((j) => j.category === category);
      const allUnits = catJourneys.flatMap((j) =>
        j.modules.flatMap((m) => m.units)
      );
      const completed = allUnits.filter((u) => u.status === 'completed').length;
      const enrolledCount = catJourneys.filter((j) => j.enrolled).length;
      const total = allUnits.length;
      const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
      const tier =
        completed >= 4
          ? 'Practitioner'
          : completed >= 1
            ? 'Developing'
            : enrolledCount > 0
              ? 'Started'
              : 'Unexplored';

      return { category, completed, total, pct, tier };
    });
  }, [journeys]);

  return (
    <div className="space-y-8">
      <div className="space-y-1">
        <p className="text-xs font-medium text-slate-500">
          Growth & Mastery Overview
        </p>
        <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900">
          Your Learning Progress
        </h1>
      </div>

      {/* Top Statistics Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Total Experience</span>
            <Award className="w-4 h-4 text-blue-600" />
          </div>
          <div className="font-display text-2xl font-bold text-slate-900 tabular-nums">
            {user.totalXp} XP
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px] text-slate-500 tabular-nums">
              <span>Level {levelInfo.level}</span>
              <span>
                {levelInfo.currentLevelXp}/{levelInfo.nextLevelSpan} XP
              </span>
            </div>
            <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-600 rounded-full"
                style={{ width: `${levelInfo.progressPercent}%` }}
              />
            </div>
          </div>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Active Streak</span>
            <Flame className="w-4 h-4 text-amber-600" />
          </div>
          <div className="font-display text-2xl font-bold text-slate-900 tabular-nums">
            {user.streakDays} days
          </div>
          <p className="text-xs text-slate-500 tabular-nums">
            Longest streak: {user.longestStreak} days
          </p>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Units Completed</span>
            <BookOpen className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="font-display text-2xl font-bold text-slate-900 tabular-nums">
            {user.unitsCompletedTotal}
          </div>
          <p className="text-xs text-slate-500 tabular-nums">
            {completedJourneys.length} full journeys mastered
          </p>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Focused Study Time</span>
            <Clock className="w-4 h-4 text-violet-600" />
          </div>
          <div className="font-display text-2xl font-bold text-slate-900 tabular-nums">
            {Math.floor(user.minutesLearnedTotal / 60)}h{' '}
            {user.minutesLearnedTotal % 60}m
          </div>
          <p className="text-xs text-slate-500 tabular-nums">
            {user.exercisesCompletedTotal} exercises solved
          </p>
        </div>
      </section>

      {/* Streak Calendar + Competency Progress */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* 12-Week Learning Streak Calendar */}
        <div className="lg:col-span-7 bg-white border border-slate-200/80 rounded-3xl p-6 shadow-xs flex flex-col justify-between gap-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-slate-400" />
                <span>Learning Streak Calendar</span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Last 12 weeks of daily activity ({user.activeDates.length} active days)
              </p>
            </div>
            <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
              <span>Less</span>
              <span className="w-3 h-3 rounded-sm bg-slate-100 border border-slate-200" />
              <span className="w-3 h-3 rounded-sm bg-emerald-200" />
              <span className="w-3 h-3 rounded-sm bg-emerald-400" />
              <span className="w-3 h-3 rounded-sm bg-emerald-600" />
              <span>More</span>
            </div>
          </div>

          <div className="overflow-x-auto pb-1">
            <div className="grid grid-cols-12 gap-2 min-w-[440px]">
              {calendarWeeks.map((week, wIdx) => (
                <div key={wIdx} className="grid grid-rows-7 gap-1.5">
                  {week.map((day) => {
                    let cellCls = 'bg-slate-100 border border-slate-200/60';
                    if (day.xp >= 70) {
                      cellCls = 'bg-emerald-600';
                    } else if (day.xp >= 45) {
                      cellCls = 'bg-emerald-400';
                    } else if (day.xp > 0) {
                      cellCls = 'bg-emerald-200';
                    }
                    return (
                      <div
                        key={day.date}
                        title={`${day.label}: ${day.xp} XP`}
                        className={`h-5 rounded-md transition-transform hover:scale-110 ${cellCls}`}
                      />
                    );
                  })}
                </div>
              ))}
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
            <span>
              Today’s progress:{' '}
              <strong className="text-slate-800 tabular-nums">
                {user.dailyXpEarned} / {user.preferences.dailyXpGoal} XP
              </strong>
            </span>
            <span>Daily goal streak builds long-term recall</span>
          </div>
        </div>

        {/* Competency Progress */}
        <div className="lg:col-span-5 bg-white border border-slate-200/80 rounded-3xl p-6 shadow-xs space-y-4">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900">
              Competency Progress
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Mastery distribution across universal skill domains
            </p>
          </div>

          <div className="space-y-3.5">
            {competencies.map((comp) => (
              <div key={comp.category} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-800">
                    {comp.category}
                  </span>
                  <span className="text-slate-500 tabular-nums">
                    {comp.tier} · {comp.completed}/{comp.total} units
                  </span>
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-blue-600 rounded-full transition-all duration-300"
                    style={{ width: `${Math.max(comp.pct, comp.completed > 0 ? 8 : 0)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Active & Completed Journeys */}
      <section className="bg-white border border-slate-200/80 rounded-3xl p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900">
              Journeys & Milestones
            </h2>
            <p className="text-xs text-slate-500">
              Progress across your enrolled learning roadmaps
            </p>
          </div>
          <span className="text-xs font-medium text-slate-500 tabular-nums">
            {enrolledJourneys.length} enrolled · {completedJourneys.length} completed
          </span>
        </div>

        <div className="divide-y divide-slate-100">
          {enrolledJourneys.map((journey) => {
            const stats = getJourneyStats(journey);
            const accent = ACCENT_TOKENS[journey.accent];
            return (
              <div
                key={journey.id}
                className="py-4 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1 min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span>{journey.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{journey.difficulty}</span>
                    {stats.isCompleted && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-emerald-700 font-semibold">
                          Completed
                        </span>
                      </>
                    )}
                  </div>
                  <h3 className="font-display text-base font-bold text-slate-900 truncate">
                    {journey.title}
                  </h3>
                </div>

                <div className="flex items-center gap-4 sm:w-72">
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center justify-between text-xs text-slate-500 tabular-nums">
                      <span>
                        {stats.completedUnits}/{stats.totalUnits} units
                      </span>
                      <span className="font-semibold text-slate-800">
                        {stats.percent}%
                      </span>
                    </div>
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${accent.bgSolid}`}
                        style={{ width: `${stats.percent}%` }}
                      />
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenMap(journey.id)}
                    className="inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold text-blue-600 hover:bg-blue-50 rounded-xl transition-colors cursor-pointer shrink-0"
                  >
                    <span>Map</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Achievements */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900">
              Achievements
            </h2>
            <p className="text-sm text-slate-500">
              Milestones earned through consistency and curiosity
            </p>
          </div>
          <span className="text-xs font-semibold text-slate-600 tabular-nums">
            {achievements.filter((a) => a.unlocked).length} / {achievements.length}{' '}
            unlocked
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {achievements.map((ach) => {
            const pct = Math.min(
              100,
              Math.round((ach.progress / Math.max(1, ach.target)) * 100)
            );
            return (
              <div
                key={ach.id}
                className={`rounded-2xl border p-5 flex flex-col justify-between gap-4 transition-colors ${
                  ach.unlocked
                    ? 'bg-white border-emerald-200 shadow-xs'
                    : 'bg-slate-50/70 border-slate-200/80 text-slate-500'
                }`}
              >
                <div className="flex items-start gap-3.5">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                      ach.unlocked
                        ? 'bg-emerald-50 text-emerald-600'
                        : 'bg-slate-200/70 text-slate-400'
                    }`}
                  >
                    {ach.unlocked ? (
                      <Trophy className="w-5 h-5" />
                    ) : (
                      <CheckCircle2 className="w-5 h-5" />
                    )}
                  </div>
                  <div className="space-y-1 min-w-0">
                    <div className="text-[11px] font-medium text-slate-500">
                      {ach.category} · {ach.unlocked ? 'Unlocked' : 'In Progress'}
                    </div>
                    <h3 className="font-display text-base font-bold text-slate-900">
                      {ach.title}
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {ach.description}
                    </p>
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[11px] text-slate-500 tabular-nums">
                    <span>Progress</span>
                    <span>
                      {Math.min(ach.progress, ach.target)} / {ach.target}
                    </span>
                  </div>
                  <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        ach.unlocked ? 'bg-emerald-500' : 'bg-slate-400'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
