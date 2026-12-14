import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Award,
  BookOpen,
  Check,
  Clock,
  Layers,
  Lock,
  Play,
  Trophy,
  X,
  Zap,
} from 'lucide-react';
import {
  LearningJourney,
  LearningUnit,
  UnitKind,
} from '../types/learning';
import { ACCENT_TOKENS, getJourneyStats } from '../lib/storage';

interface JourneyMapViewProps {
  journey: LearningJourney;
  allJourneys: LearningJourney[];
  onSelectJourney: (journeyId: string) => void;
  onStartUnit: (journeyId: string, unit: LearningUnit) => void;
  onEnrollJourney: (journeyId: string) => void;
  onBackHome: () => void;
}

function UnitIcon({ kind, className }: { kind: UnitKind; className?: string }) {
  switch (kind) {
    case 'lesson':
      return <BookOpen className={className} />;
    case 'practice':
      return <Layers className={className} />;
    case 'challenge':
      return <Zap className={className} />;
    case 'milestone':
      return <Trophy className={className} />;
  }
}

function statusLabel(status: LearningUnit['status']): string {
  switch (status) {
    case 'completed':
      return 'Completed';
    case 'in_progress':
      return 'In Progress';
    case 'available':
      return 'Available';
    case 'locked':
      return 'Locked';
  }
}

// Smooth S-curve X offsets (in px relative to center) for winding nodes
const WAVE_OFFSETS = [0, -68, -92, -32, 52, 92, 48, -24];

export const JourneyMapView: React.FC<JourneyMapViewProps> = ({
  journey,
  allJourneys,
  onSelectJourney,
  onStartUnit,
  onEnrollJourney,
  onBackHome,
}) => {
  const stats = useMemo(() => getJourneyStats(journey), [journey]);
  const accent = ACCENT_TOKENS[journey.accent];

  const [selectedUnit, setSelectedUnit] = useState<LearningUnit | null>(
    () => stats.nextUnit || journey.modules[0]?.units[0] || null
  );

  // Sync selected unit if journey changes
  const activeSelectedUnit = useMemo(() => {
    const allUnits = journey.modules.flatMap((m) => m.units);
    if (selectedUnit && allUnits.some((u) => u.id === selectedUnit.id)) {
      return allUnits.find((u) => u.id === selectedUnit.id) || null;
    }
    return stats.nextUnit || allUnits[0] || null;
  }, [journey, selectedUnit, stats.nextUnit]);

  const enrolledOrCurrent = allJourneys.filter(
    (j) => j.enrolled || j.id === journey.id
  );

  const completedMilestones = journey.modules.filter((m) =>
    m.units.every((u) => u.status === 'completed')
  ).length;

  return (
    <div className="space-y-6">
      {/* Top Breadcrumb & Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-slate-900 transition-colors self-start cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </button>

        {enrolledOrCurrent.length > 1 && (
          <div className="flex items-center gap-2">
            <label
              htmlFor="journey-switcher"
              className="text-xs font-medium text-slate-500 whitespace-nowrap"
            >
              Switch Journey:
            </label>
            <select
              id="journey-switcher"
              value={journey.id}
              onChange={(e) => onSelectJourney(e.target.value)}
              className="bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600/30"
            >
              {enrolledOrCurrent.map((j) => (
                <option key={j.id} value={j.id}>
                  {j.title}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Journey Overview Header Card */}
      <section className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-7 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="text-xs font-medium text-slate-500">
              {journey.category} · {journey.difficulty} ·{' '}
              <span className="tabular-nums">
                {completedMilestones}/{journey.modules.length} milestones
              </span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              {journey.title}
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              {journey.goalStatement}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-3 shrink-0 min-w-[230px]">
            <div className="w-full space-y-1.5">
              <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                <span className="tabular-nums">
                  {stats.completedUnits} of {stats.totalUnits} units complete
                </span>
                <span className="font-bold text-slate-800 tabular-nums">
                  {stats.percent}%
                </span>
              </div>
              <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${accent.bgSolid}`}
                  style={{ width: `${stats.percent}%` }}
                />
              </div>
            </div>

            {!journey.enrolled ? (
              <button
                type="button"
                onClick={() => onEnrollJourney(journey.id)}
                className="w-full sm:w-auto lg:w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Start This Journey</span>
              </button>
            ) : stats.nextUnit ? (
              <button
                type="button"
                onClick={() => onStartUnit(journey.id, stats.nextUnit!)}
                className="w-full sm:w-auto lg:w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Continue: {stats.nextUnit.title}</span>
              </button>
            ) : (
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-50 text-emerald-700 rounded-xl text-xs font-semibold">
                <Trophy className="w-4 h-4" />
                <span>Journey Mastered</span>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Main Signature Split: Visual Winding Map + Unit Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Winding Visual Map (Scrollable Path) */}
        <div className="lg:col-span-8 space-y-10">
          {journey.modules.map((mod) => {
            const modAccent = ACCENT_TOKENS[mod.accent];
            const modCompletedCount = mod.units.filter(
              (u) => u.status === 'completed'
            ).length;
            const modComplete =
              mod.units.length > 0 && modCompletedCount === mod.units.length;

            // Vertical spacing constants for SVG pathway connectors
            const rowHeight = 148;
            const svgHeight = Math.max(120, (mod.units.length - 1) * rowHeight + 80);

            return (
              <section
                key={mod.id}
                className="bg-white border border-slate-200/80 rounded-3xl overflow-hidden shadow-xs"
              >
                {/* Distinct Module Section Header */}
                <div
                  className={`${modAccent.bgSoft} border-b ${modAccent.border} px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3`}
                >
                  <div className="space-y-1">
                    <div className={`text-xs font-semibold ${modAccent.text}`}>
                      Module {String(mod.index).padStart(2, '0')} ·{' '}
                      <span className="tabular-nums">
                        {modCompletedCount}/{mod.units.length} completed
                      </span>
                    </div>
                    <h2 className="font-display text-xl font-bold text-slate-900">
                      {mod.title}
                    </h2>
                    <p className="text-sm text-slate-600">{mod.summary}</p>
                  </div>

                  <div className="shrink-0 flex items-center gap-2 bg-white/85 border border-black/5 rounded-2xl px-3.5 py-2 text-xs font-semibold text-slate-700">
                    <Award
                      className={`w-4 h-4 ${
                        modComplete ? 'text-emerald-600' : 'text-slate-400'
                      }`}
                    />
                    <span>{mod.milestoneTitle}</span>
                  </div>
                </div>

                {/* Organic Winding Pathway */}
                <div className="relative py-10 px-4 flex flex-col items-center">
                  {/* SVG Bezier Pathway Connector Layer */}
                  {mod.units.length > 1 && (
                    <svg
                      aria-hidden="true"
                      className="absolute top-10 left-1/2 -translate-x-1/2 pointer-events-none"
                      width="320"
                      height={svgHeight}
                      viewBox={`0 0 320 ${svgHeight}`}
                      fill="none"
                    >
                      {mod.units.slice(0, -1).map((unit, idx) => {
                        const x1 = 160 + WAVE_OFFSETS[idx % WAVE_OFFSETS.length];
                        const y1 = idx * rowHeight + 38;
                        const x2 = 160 + WAVE_OFFSETS[(idx + 1) % WAVE_OFFSETS.length];
                        const y2 = (idx + 1) * rowHeight + 38;
                        const midY = (y1 + y2) / 2;
                        const isPathActive = unit.status === 'completed';

                        return (
                          <path
                            key={`${unit.id}_path`}
                            d={`M ${x1} ${y1} C ${x1} ${midY}, ${x2} ${midY}, ${x2} ${y2}`}
                            stroke={isPathActive ? modAccent.stroke : '#CBD5E1'}
                            strokeWidth={isPathActive ? '5' : '4'}
                            strokeLinecap="round"
                            strokeDasharray={isPathActive ? undefined : '8 8'}
                            opacity={isPathActive ? 0.85 : 0.8}
                          />
                        );
                      })}
                    </svg>
                  )}

                  {/* Interactive Unit Nodes */}
                  <div className="relative z-10 w-full max-w-md flex flex-col items-center">
                    {mod.units.map((unit, idx) => {
                      const offset = WAVE_OFFSETS[idx % WAVE_OFFSETS.length];
                      const isSelected = activeSelectedUnit?.id === unit.id;
                      const isCurrentTarget =
                        unit.status === 'in_progress' ||
                        (unit.status === 'available' && stats.nextUnit?.id === unit.id);

                      let nodeStyle =
                        'bg-slate-100 border-2 border-slate-200 border-b-4 border-b-slate-300 text-slate-400';
                      if (unit.status === 'completed') {
                        nodeStyle =
                          'bg-emerald-500 border-2 border-emerald-600 border-b-4 border-b-emerald-700 text-white hover:bg-emerald-600';
                      } else if (unit.status === 'in_progress' || isCurrentTarget) {
                        nodeStyle = `${modAccent.bgSolid} ${modAccent.bgSolidHover} border-2 border-black/10 border-b-4 border-b-black/25 text-white ring-8 ${modAccent.ring}`;
                      } else if (unit.status === 'available') {
                        nodeStyle =
                          'bg-white border-2 border-slate-300 border-b-4 border-b-slate-400 text-slate-800 hover:border-blue-500';
                      }

                      return (
                        <div
                          key={unit.id}
                          style={{
                            height: idx < mod.units.length - 1 ? `${rowHeight}px` : 'auto',
                            transform: `translateX(${offset}px)`,
                          }}
                          className="relative flex flex-col items-center"
                        >
                          {/* Floating Start Callout on Current Focus Node */}
                          {isCurrentTarget && (
                            <div className="mb-2 px-3 py-1 bg-slate-900 text-white text-[11px] font-semibold rounded-lg shadow-sm whitespace-nowrap">
                              {unit.status === 'in_progress' ? 'Continue here' : 'Start next'}
                            </div>
                          )}

                          <button
                            type="button"
                            onClick={() => setSelectedUnit(unit)}
                            aria-label={`${unit.title} — ${statusLabel(unit.status)}`}
                            className={`w-[76px] h-[76px] rounded-full flex items-center justify-center transition-transform duration-150 active:translate-y-0.5 cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-600/40 ${nodeStyle} ${
                              isSelected ? 'scale-105' : 'hover:scale-[1.03]'
                            }`}
                          >
                            {unit.status === 'completed' ? (
                              <Check className="w-8 h-8 stroke-[2.75]" />
                            ) : unit.status === 'locked' ? (
                              <Lock className="w-6 h-6" />
                            ) : (
                              <UnitIcon kind={unit.kind} className="w-7 h-7" />
                            )}
                          </button>

                          {/* Clean Node Label */}
                          <div className="mt-2.5 text-center max-w-[170px]">
                            <p
                              className={`text-xs font-semibold leading-snug ${
                                unit.status === 'locked'
                                  ? 'text-slate-400'
                                  : 'text-slate-800'
                              }`}
                            >
                              {unit.title}
                            </p>
                            <p className="text-[11px] text-slate-400 tabular-nums mt-0.5">
                              {unit.estimatedMinutes} min · +{unit.xpReward} XP
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Module Milestone Footer Banner */}
                  <div
                    className={`mt-10 w-full max-w-md rounded-2xl border px-4 py-3.5 flex items-center justify-between gap-3 ${
                      modComplete
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                        : 'bg-slate-50 border-slate-200/80 text-slate-600'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                          modComplete
                            ? 'bg-emerald-600 text-white'
                            : 'bg-white border border-slate-200 text-slate-400'
                        }`}
                      >
                        <Trophy className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-[11px] font-medium opacity-75">
                          Module Milestone
                        </div>
                        <div className="text-sm font-bold truncate">
                          {mod.milestoneTitle}
                        </div>
                      </div>
                    </div>
                    <span className="text-xs font-semibold shrink-0">
                      {modComplete ? 'Earned' : 'Locked'}
                    </span>
                  </div>
                </div>
              </section>
            );
          })}
        </div>

        {/* Sticky Unit Details Inspector */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24">
          {activeSelectedUnit ? (
            <div className="bg-white border border-slate-200/80 rounded-3xl p-6 shadow-xs space-y-5">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="text-xs font-medium text-slate-500 capitalize">
                    {activeSelectedUnit.kind} · {statusLabel(activeSelectedUnit.status)}
                  </div>
                  <h3 className="font-display text-xl font-bold text-slate-900">
                    {activeSelectedUnit.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedUnit(null)}
                  aria-label="Clear selection"
                  className="lg:hidden p-1.5 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <p className="text-sm text-slate-600 leading-relaxed">
                {activeSelectedUnit.subtitle}
              </p>

              <div className="grid grid-cols-2 gap-3 py-3 border-y border-slate-100 text-xs">
                <div className="flex items-center gap-2 text-slate-600">
                  <Clock className="w-4 h-4 text-slate-400" />
                  <span className="tabular-nums font-medium">
                    ~{activeSelectedUnit.estimatedMinutes} minutes
                  </span>
                </div>
                <div className="flex items-center gap-2 text-slate-600">
                  <Award className="w-4 h-4 text-amber-500" />
                  <span className="tabular-nums font-semibold text-slate-800">
                    +{activeSelectedUnit.xpReward} XP reward
                  </span>
                </div>
              </div>

              {/* Activities Breakdown */}
              <div className="space-y-2.5">
                <p className="text-xs font-semibold text-slate-500">
                  Inside this unit ({activeSelectedUnit.activities.length} steps)
                </p>
                <div className="space-y-2">
                  {activeSelectedUnit.activities.map((act, index) => (
                    <div
                      key={act.id}
                      className="flex items-center justify-between gap-2 text-xs bg-slate-50 rounded-xl px-3.5 py-2.5"
                    >
                      <span className="font-medium text-slate-800 truncate">
                        {index + 1}. {act.title}
                      </span>
                      <span className="text-slate-500 capitalize shrink-0">
                        {act.type}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {activeSelectedUnit.status === 'locked' ? (
                <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-4 text-xs text-slate-600 leading-relaxed">
                  Complete the preceding unit along the pathway to unlock this lesson and earn its XP.
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => onStartUnit(journey.id, activeSelectedUnit)}
                  className="w-full py-3 px-5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl transition-colors inline-flex items-center justify-center gap-2 cursor-pointer shadow-xs"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>
                    {activeSelectedUnit.status === 'completed'
                      ? 'Review This Unit'
                      : activeSelectedUnit.status === 'in_progress'
                        ? 'Continue Session'
                        : 'Start Learning Session'}
                  </span>
                </button>
              )}
            </div>
          ) : (
            <div className="bg-white border border-slate-200/80 rounded-3xl p-6 text-center text-sm text-slate-500">
              Select any node on the journey map to inspect its activities and start learning.
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};
