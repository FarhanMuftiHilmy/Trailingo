import React from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Flame,
  Map,
  Play,
  Plus,
  Target,
} from 'lucide-react';
import {
  DailyMission,
  LearningJourney,
  LearningUnit,
  UserProfile,
} from '../types/learning';
import {
  ACCENT_TOKENS,
  computeLevel,
  getJourneyStats,
} from '../lib/storage';
import { JourneyCover } from './JourneyCover';

interface HomeViewProps {
  user: UserProfile;
  journeys: LearningJourney[];
  missions: DailyMission[];
  activeJourneyId: string;
  onOpenMap: (journeyId: string) => void;
  onStartUnit: (journeyId: string, unit: LearningUnit) => void;
  onEnrollJourney: (journeyId: string) => void;
  onGoToCreate: () => void;
  onGoToExplore: () => void;
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

export const HomeView: React.FC<HomeViewProps> = ({
  user,
  journeys,
  missions,
  activeJourneyId,
  onOpenMap,
  onStartUnit,
  onEnrollJourney,
  onGoToCreate,
  onGoToExplore,
}) => {
  const firstName = user.name.split(' ')[0] || user.name;
  const levelInfo = computeLevel(user.totalXp);
  const dailyPercent = Math.min(
    100,
    Math.round((user.dailyXpEarned / user.preferences.dailyXpGoal) * 100)
  );

  const enrolledJourneys = journeys.filter((j) => j.enrolled);
  const activeJourney =
    enrolledJourneys.find((j) => j.id === activeJourneyId) ||
    enrolledJourneys[0] ||
    null;

  const activeStats = activeJourney ? getJourneyStats(activeJourney) : null;
  const recommendedJourneys = journeys.filter((j) => !j.enrolled).slice(0, 3);

  return (
    <div className="space-y-8">
      {/* Greeting & Daily Metrics Row */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-1.5">
          <p className="text-sm font-medium text-slate-500">
            Learn anything. Your way.
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
            {getGreeting()}, {firstName}
          </h1>
        </div>

        {/* XP, Daily Goal, and Streak Indicators */}
        <div className="grid grid-cols-3 gap-3 sm:gap-4 w-full lg:w-auto">
          <div className="bg-white border border-slate-200/80 rounded-2xl px-4 py-3 flex items-center gap-3 shadow-xs">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
              <Flame className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-lg font-bold text-slate-900 tabular-nums leading-tight">
                {user.streakDays} days
              </div>
              <div className="text-xs text-slate-500 truncate">Active streak</div>
            </div>
          </div>

          <div className="bg-white border border-slate-200/80 rounded-2xl px-4 py-3 flex items-center gap-3 shadow-xs">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
              <Target className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-lg font-bold text-slate-900 tabular-nums leading-tight">
                {user.dailyXpEarned}/{user.preferences.dailyXpGoal} XP
              </div>
              <div className="text-xs text-slate-500 truncate">
                {dailyPercent}% daily goal
              </div>
            </div>
          </div>

          <div className="bg-white border border-slate-200/80 rounded-2xl px-4 py-3 flex items-center gap-3 shadow-xs">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <Award className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-lg font-bold text-slate-900 tabular-nums leading-tight">
                Level {levelInfo.level}
              </div>
              <div className="text-xs text-slate-500 tabular-nums truncate">
                {user.totalXp} total XP
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Primary Focus: Continue Learning + Daily Missions */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Continue Learning Spotlight (Dominant Anchor) */}
        <div className="lg:col-span-8 bg-white border border-slate-200/80 rounded-3xl overflow-hidden shadow-xs flex flex-col sm:flex-row">
          {activeJourney && activeStats ? (
            <>
              <div className="sm:w-2/5 shrink-0">
                <JourneyCover
                  title={activeJourney.title}
                  category={activeJourney.category}
                  accent={activeJourney.accent}
                  coverImage={activeJourney.coverImage}
                  className="h-52 sm:h-full w-full"
                />
              </div>

              <div className="flex-1 p-6 sm:p-7 flex flex-col justify-between gap-6">
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                    <span>Continue Learning</span>
                    <span aria-hidden="true">·</span>
                    <span>{activeJourney.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      {activeStats.completedUnits} of {activeStats.totalUnits} units
                    </span>
                  </div>

                  <h2 className="font-display text-2xl font-bold text-slate-900 leading-snug">
                    {activeJourney.title}
                  </h2>

                  {activeStats.nextUnit ? (
                    <div className="pt-1">
                      <div className="text-xs font-medium text-slate-500 mb-1">
                        Up next on your path
                      </div>
                      <p className="text-base font-semibold text-slate-800">
                        {activeStats.nextUnit.title}
                      </p>
                      <p className="text-sm text-slate-500 mt-0.5">
                        {activeStats.nextUnit.subtitle} ·{' '}
                        <span className="tabular-nums">
                          {activeStats.nextUnit.estimatedMinutes} min
                        </span>{' '}
                        ·{' '}
                        <span className="tabular-nums">
                          +{activeStats.nextUnit.xpReward} XP
                        </span>
                      </p>
                    </div>
                  ) : (
                    <p className="text-sm text-emerald-700 font-medium">
                      You have completed every unit in this journey.
                    </p>
                  )}
                </div>

                <div className="space-y-4">
                  {/* Mastery Progress Bar */}
                  <div>
                    <div className="flex items-center justify-between text-xs font-medium text-slate-500 mb-1.5">
                      <span>Journey Progress</span>
                      <span className="tabular-nums text-slate-700 font-semibold">
                        {activeStats.percent}%
                      </span>
                    </div>
                    <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          ACCENT_TOKENS[activeJourney.accent].bgSolid
                        }`}
                        style={{ width: `${activeStats.percent}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    {activeStats.nextUnit && (
                      <button
                        type="button"
                        onClick={() =>
                          onStartUnit(activeJourney.id, activeStats.nextUnit!)
                        }
                        className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer shadow-xs"
                      >
                        <Play className="w-4 h-4 fill-current" />
                        <span>Resume Lesson</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => onOpenMap(activeJourney.id)}
                      className="inline-flex items-center gap-2 px-4 py-2.5 bg-slate-100 hover:bg-slate-200/80 text-slate-800 text-sm font-semibold rounded-xl transition-colors cursor-pointer"
                    >
                      <Map className="w-4 h-4" />
                      <span>Open Journey Map</span>
                    </button>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="p-8 flex flex-col items-start justify-center gap-4 w-full">
              <h2 className="font-display text-2xl font-bold text-slate-900">
                Ready for your first learning journey?
              </h2>
              <p className="text-sm text-slate-600 max-w-lg">
                Tell our AI learning companion what you want to master, or pick a curated roadmap from Explore.
              </p>
              <button
                type="button"
                onClick={onGoToCreate}
                className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer"
              >
                Create Custom Journey
              </button>
            </div>
          )}
        </div>

        {/* Daily Missions Panel */}
        <div className="lg:col-span-4 bg-white border border-slate-200/80 rounded-3xl p-6 shadow-xs flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-slate-900">
              Daily Missions
            </h2>
            <span className="text-xs font-medium text-slate-500 tabular-nums">
              {missions.filter((m) => m.current >= m.target).length} / {missions.length} done
            </span>
          </div>

          <div className="space-y-4 flex-1 flex flex-col justify-center">
            {missions.map((mission) => {
              const done = mission.current >= mission.target;
              const pct = Math.min(
                100,
                Math.round((mission.current / mission.target) * 100)
              );
              return (
                <div key={mission.id} className="space-y-1.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-2.5 min-w-0">
                      <CheckCircle2
                        className={`w-4 h-4 mt-0.5 shrink-0 ${
                          done ? 'text-emerald-600' : 'text-slate-300'
                        }`}
                      />
                      <div className="min-w-0">
                        <p
                          className={`text-sm font-semibold leading-snug ${
                            done ? 'text-slate-500 line-through' : 'text-slate-800'
                          }`}
                        >
                          {mission.title}
                        </p>
                        <p className="text-xs text-slate-500">{mission.description}</p>
                      </div>
                    </div>
                    <span className="text-xs font-semibold text-amber-700 tabular-nums shrink-0">
                      +{mission.xpReward} XP
                    </span>
                  </div>
                  <div className="pl-6 flex items-center gap-2">
                    <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          done ? 'bg-emerald-500' : 'bg-blue-600'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="text-[11px] font-mono text-slate-500 tabular-nums">
                      {mission.current}/{mission.target}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Active Learning Journeys */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900">
              Your Active Journeys
            </h2>
            <p className="text-sm text-slate-500">
              Select any journey to explore its interactive roadmap
            </p>
          </div>
          <button
            type="button"
            onClick={onGoToCreate}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-semibold text-blue-600 hover:bg-blue-50 rounded-xl transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Create New</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {enrolledJourneys.map((journey) => {
            const stats = getJourneyStats(journey);
            const accent = ACCENT_TOKENS[journey.accent];
            return (
              <div
                key={journey.id}
                onClick={() => onOpenMap(journey.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onOpenMap(journey.id);
                  }
                }}
                className="group bg-white border border-slate-200/80 hover:border-slate-300 rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
              >
                <JourneyCover
                  title={journey.title}
                  category={journey.category}
                  accent={journey.accent}
                  coverImage={journey.coverImage}
                  className="h-36 w-full"
                />

                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="text-xs font-medium text-slate-500">
                      {journey.category} · {journey.difficulty} ·{' '}
                      <span className="tabular-nums">{journey.dailyMinutes} min/day</span>
                    </div>
                    <h3 className="font-display text-lg font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                      {journey.title}
                    </h3>
                    <p className="text-sm text-slate-600 line-clamp-2">
                      {journey.goalStatement}
                    </p>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                        <span className="tabular-nums">
                          {stats.completedUnits} / {stats.totalUnits} units
                        </span>
                        <span className="font-semibold text-slate-700 tabular-nums">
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

                    <div className="flex items-center justify-between pt-1 text-sm font-semibold text-slate-800">
                      <span>
                        {stats.nextUnit
                          ? `Next: ${stats.nextUnit.title}`
                          : 'Completed'}
                      </span>
                      <ArrowRight className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 group-hover:text-blue-600 transition-transform shrink-0" />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Recommended Learning Journeys */}
      {recommendedJourneys.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-xl font-bold text-slate-900">
                Recommended for You
              </h2>
              <p className="text-sm text-slate-500">
                Branch out into creative, academic, and professional skills
              </p>
            </div>
            <button
              type="button"
              onClick={onGoToExplore}
              className="text-sm font-semibold text-slate-600 hover:text-slate-900 inline-flex items-center gap-1 cursor-pointer"
            >
              <span>View all</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {recommendedJourneys.map((journey) => {
              const stats = getJourneyStats(journey);
              return (
                <div
                  key={journey.id}
                  className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2">
                    <div className="text-xs font-medium text-slate-500">
                      {journey.category} · {journey.difficulty} ·{' '}
                      <span className="tabular-nums">{stats.totalUnits} units</span>
                    </div>
                    <h3 className="font-display text-lg font-bold text-slate-900">
                      {journey.title}
                    </h3>
                    <p className="text-sm text-slate-600 line-clamp-2">
                      {journey.goalStatement}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => onEnrollJourney(journey.id)}
                      className="flex-1 py-2 px-3 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-xl transition-colors cursor-pointer"
                    >
                      Start Journey
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenMap(journey.id)}
                      className="py-2 px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition-colors cursor-pointer"
                    >
                      Preview Map
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
};
