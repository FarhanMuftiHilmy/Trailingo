import { INITIAL_PLATFORM_STATE } from '../data/mockPlatform';
import {
  JourneyAccent,
  LearningCategory,
  LearningJourney,
  LearningUnit,
  PlatformState,
  SessionCompletionResult,
} from '../types/learning';

const STORAGE_KEY = 'recall_arena_universal_v1';

export function loadPlatformState(): PlatformState {
  if (typeof window === 'undefined') return INITIAL_PLATFORM_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_PLATFORM_STATE;
    const parsed = JSON.parse(raw) as PlatformState;
    if (!parsed || !parsed.user || !Array.isArray(parsed.journeys)) {
      return INITIAL_PLATFORM_STATE;
    }
    return parsed;
  } catch {
    return INITIAL_PLATFORM_STATE;
  }
}

export function savePlatformState(state: PlatformState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors
  }
}

export function resetPlatformState(): PlatformState {
  if (typeof window !== 'undefined') {
    window.localStorage.removeItem(STORAGE_KEY);
  }
  return INITIAL_PLATFORM_STATE;
}

export function computeLevel(totalXp: number): {
  level: number;
  currentLevelXp: number;
  nextLevelSpan: number;
  progressPercent: number;
} {
  const span = 150;
  const level = Math.floor(totalXp / span) + 1;
  const currentLevelXp = totalXp % span;
  const progressPercent = Math.round((currentLevelXp / span) * 100);
  return { level, currentLevelXp, nextLevelSpan: span, progressPercent };
}

export function getJourneyStats(journey: LearningJourney): {
  totalUnits: number;
  completedUnits: number;
  percent: number;
  nextUnit: LearningUnit | null;
  totalMinutesRemaining: number;
  isCompleted: boolean;
} {
  const allUnits = journey.modules.flatMap((m) => m.units);
  const totalUnits = allUnits.length;
  const completedUnits = allUnits.filter((u) => u.status === 'completed').length;
  const percent = totalUnits > 0 ? Math.round((completedUnits / totalUnits) * 100) : 0;

  const nextUnit =
    allUnits.find((u) => u.status === 'in_progress') ||
    allUnits.find((u) => u.status === 'available') ||
    null;

  const totalMinutesRemaining = allUnits
    .filter((u) => u.status !== 'completed')
    .reduce((sum, u) => sum + u.estimatedMinutes, 0);

  return {
    totalUnits,
    completedUnits,
    percent,
    nextUnit,
    totalMinutesRemaining,
    isCompleted: totalUnits > 0 && completedUnits === totalUnits,
  };
}

export function completeUnitInState(
  prev: PlatformState,
  result: SessionCompletionResult
): PlatformState {
  const todayIso = new Date().toISOString().slice(0, 10);

  let unitJustCompleted = false;

  const updatedJourneys = prev.journeys.map((journey) => {
    if (journey.id !== result.journeyId) return journey;

    const flatUnits = journey.modules.flatMap((m) => m.units);
    const targetIdx = flatUnits.findIndex((u) => u.id === result.unitId);
    if (targetIdx === -1) return journey;

    const wasAlreadyCompleted = flatUnits[targetIdx].status === 'completed';
    if (!wasAlreadyCompleted) {
      unitJustCompleted = true;
    }

    const nextUnitId =
      targetIdx + 1 < flatUnits.length ? flatUnits[targetIdx + 1].id : null;

    return {
      ...journey,
      enrolled: true,
      lastStudiedAt: new Date().toISOString(),
      modules: journey.modules.map((mod) => ({
        ...mod,
        units: mod.units.map((unit) => {
          if (unit.id === result.unitId) {
            return { ...unit, status: 'completed' as const };
          }
          if (unit.id === nextUnitId && unit.status === 'locked') {
            return { ...unit, status: 'available' as const };
          }
          return unit;
        }),
      })),
    };
  });

  const newTotalXp = prev.user.totalXp + result.xpEarned;
  const newDailyXp = prev.user.dailyXpEarned + result.xpEarned;
  const hasToday = prev.user.activeDates.includes(todayIso);
  const updatedActiveDates = hasToday
    ? prev.user.activeDates
    : [...prev.user.activeDates, todayIso];

  const updatedDailyHistory = {
    ...prev.user.dailyXpHistory,
    [todayIso]: (prev.user.dailyXpHistory[todayIso] || 0) + result.xpEarned,
  };

  const newUnitsTotal =
    prev.user.unitsCompletedTotal + (unitJustCompleted ? 1 : 0);
  const newExercisesTotal =
    prev.user.exercisesCompletedTotal + result.exercisesCompleted;

  // Update missions
  const updatedMissions = prev.missions.map((m) => {
    if (m.kind === 'xp') {
      return { ...m, current: Math.min(m.target, newDailyXp) };
    }
    if (m.kind === 'units') {
      return {
        ...m,
        current: Math.min(m.target, m.current + (unitJustCompleted ? 1 : 0)),
      };
    }
    if (m.kind === 'exercises') {
      return {
        ...m,
        current: Math.min(m.target, m.current + result.exercisesCompleted),
      };
    }
    return m;
  });

  // Update achievements
  const completedJourneysCount = updatedJourneys.filter(
    (j) => getJourneyStats(j).isCompleted
  ).length;
  const enrolledCategories = new Set(
    updatedJourneys.filter((j) => j.enrolled).map((j) => j.category)
  ).size;
  const customJourneysCount = updatedJourneys.filter((j) => j.isCustom).length;

  const updatedAchievements = prev.achievements.map((ach) => {
    let progress = ach.progress;
    if (ach.id === 'ach_first_step') progress = newUnitsTotal;
    if (ach.id === 'ach_week_streak') progress = prev.user.streakDays;
    if (ach.id === 'ach_polymath') progress = enrolledCategories;
    if (ach.id === 'ach_architect') progress = customJourneysCount;
    if (ach.id === 'ach_500_xp') progress = newTotalXp;
    if (ach.id === 'ach_journey_done') progress = completedJourneysCount;

    const unlocked = ach.unlocked || progress >= ach.target;
    return {
      ...ach,
      progress,
      unlocked,
      unlockedAt: unlocked && !ach.unlocked ? todayIso : ach.unlockedAt,
    };
  });

  return {
    ...prev,
    activeJourneyId: result.journeyId,
    journeys: updatedJourneys,
    missions: updatedMissions,
    achievements: updatedAchievements,
    user: {
      ...prev.user,
      totalXp: newTotalXp,
      dailyXpEarned: newDailyXp,
      unitsCompletedTotal: newUnitsTotal,
      exercisesCompletedTotal: newExercisesTotal,
      minutesLearnedTotal: prev.user.minutesLearnedTotal + result.minutesSpent,
      activeDates: updatedActiveDates,
      dailyXpHistory: updatedDailyHistory,
    },
  };
}

export function enrollInJourney(
  prev: PlatformState,
  journeyId: string
): PlatformState {
  const updatedJourneys = prev.journeys.map((j) =>
    j.id === journeyId ? { ...j, enrolled: true } : j
  );
  const enrolledCategories = new Set(
    updatedJourneys.filter((j) => j.enrolled).map((j) => j.category)
  ).size;

  return {
    ...prev,
    activeJourneyId: journeyId,
    journeys: updatedJourneys,
    achievements: prev.achievements.map((a) =>
      a.id === 'ach_polymath'
        ? {
            ...a,
            progress: enrolledCategories,
            unlocked: a.unlocked || enrolledCategories >= a.target,
          }
        : a
    ),
  };
}

export const ACCENT_TOKENS: Record<
  JourneyAccent,
  {
    bgSoft: string;
    bgSolid: string;
    bgSolidHover: string;
    text: string;
    border: string;
    ring: string;
    stroke: string;
  }
> = {
  cobalt: {
    bgSoft: 'bg-blue-50',
    bgSolid: 'bg-blue-600',
    bgSolidHover: 'hover:bg-blue-700',
    text: 'text-blue-700',
    border: 'border-blue-200',
    ring: 'ring-blue-500/25',
    stroke: '#2563EB',
  },
  emerald: {
    bgSoft: 'bg-emerald-50',
    bgSolid: 'bg-emerald-600',
    bgSolidHover: 'hover:bg-emerald-700',
    text: 'text-emerald-700',
    border: 'border-emerald-200',
    ring: 'ring-emerald-500/25',
    stroke: '#059669',
  },
  amber: {
    bgSoft: 'bg-amber-50',
    bgSolid: 'bg-amber-600',
    bgSolidHover: 'hover:bg-amber-700',
    text: 'text-amber-800',
    border: 'border-amber-200',
    ring: 'ring-amber-500/25',
    stroke: '#D97706',
  },
  violet: {
    bgSoft: 'bg-violet-50',
    bgSolid: 'bg-violet-600',
    bgSolidHover: 'hover:bg-violet-700',
    text: 'text-violet-700',
    border: 'border-violet-200',
    ring: 'ring-violet-500/25',
    stroke: '#7C3AED',
  },
  rose: {
    bgSoft: 'bg-rose-50',
    bgSolid: 'bg-rose-600',
    bgSolidHover: 'hover:bg-rose-700',
    text: 'text-rose-700',
    border: 'border-rose-200',
    ring: 'ring-rose-500/25',
    stroke: '#E11D48',
  },
  teal: {
    bgSoft: 'bg-teal-50',
    bgSolid: 'bg-teal-600',
    bgSolidHover: 'hover:bg-teal-700',
    text: 'text-teal-700',
    border: 'border-teal-200',
    ring: 'ring-teal-500/25',
    stroke: '#0D9488',
  },
};

export const ALL_CATEGORIES: LearningCategory[] = [
  'Languages',
  'Programming',
  'Academic',
  'Professional',
  'Creative',
  'Practical',
];
