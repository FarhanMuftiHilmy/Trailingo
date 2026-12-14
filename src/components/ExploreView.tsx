import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  Clock,
  Compass,
  Layers,
  Search,
} from 'lucide-react';
import { HERO_BANNER_IMAGE } from '../data/mockPlatform';
import {
  DifficultyLevel,
  LearningCategory,
  LearningJourney,
} from '../types/learning';
import { ALL_CATEGORIES, getJourneyStats } from '../lib/storage';
import { JourneyCover } from './JourneyCover';

interface ExploreViewProps {
  journeys: LearningJourney[];
  onOpenMap: (journeyId: string) => void;
  onEnrollJourney: (journeyId: string) => void;
  onGoToCreate: () => void;
}

export const ExploreView: React.FC<ExploreViewProps> = ({
  journeys,
  onOpenMap,
  onEnrollJourney,
  onGoToCreate,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'All' | LearningCategory>('All');
  const [selectedDifficulty, setSelectedDifficulty] = useState<'All' | DifficultyLevel>('All');

  const filteredJourneys = useMemo(() => {
    return journeys.filter((j) => {
      if (selectedCategory !== 'All' && j.category !== selectedCategory) return false;
      if (selectedDifficulty !== 'All' && j.difficulty !== selectedDifficulty) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          j.title.toLowerCase().includes(q) ||
          j.goalStatement.toLowerCase().includes(q) ||
          j.category.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [journeys, searchQuery, selectedCategory, selectedDifficulty]);

  return (
    <div className="space-y-8">
      {/* Editorial Explore Banner */}
      <section className="bg-white border border-slate-200/80 rounded-3xl overflow-hidden shadow-xs grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-center gap-4">
          <div className="text-xs font-medium text-slate-500">
            Universal Library · 6 Skill Domains
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
            Explore paths across any craft or discipline
          </h1>
          <p className="text-sm sm:text-base text-slate-600 max-w-xl leading-relaxed">
            Browse curated learning roadmaps across languages, engineering, culinary craft, music, and strategy—or ask the companion to build one tailored to your exact goal.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={onGoToCreate}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer"
            >
              <Compass className="w-4 h-4" />
              <span>Create Custom Roadmap</span>
            </button>
          </div>
        </div>
        <div className="lg:col-span-5 min-h-[200px] bg-slate-100">
          <img
            src={HERO_BANNER_IMAGE}
            alt="Stepping stones pathway illustrating universal learning"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
      </section>

      {/* Search & Filter Controls */}
      <section className="space-y-4">
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search topics, skills, or goals..."
              className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-blue-600"
            />
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl self-start md:self-auto">
            {(['All', 'Beginner', 'Intermediate', 'Advanced'] as const).map((level) => (
              <button
                key={level}
                type="button"
                onClick={() => setSelectedDifficulty(level)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedDifficulty === level
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {level}
              </button>
            ))}
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setSelectedCategory('All')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              selectedCategory === 'All'
                ? 'bg-slate-900 text-white'
                : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900'
            }`}
          >
            All Domains
          </button>
          {ALL_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-2 text-xs font-semibold rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-slate-900 text-white'
                  : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </section>

      {/* Journey Catalog Grid */}
      {filteredJourneys.length === 0 ? (
        <div className="bg-white border border-slate-200/80 rounded-3xl p-10 text-center space-y-4">
          <h2 className="font-display text-xl font-bold text-slate-900">
            No matching curated journeys found
          </h2>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            You can generate a custom interactive roadmap for "{searchQuery || selectedCategory}" in under 15 seconds.
          </p>
          <button
            type="button"
            onClick={onGoToCreate}
            className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer"
          >
            Build This Journey Instead
          </button>
        </div>
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredJourneys.map((journey) => {
            const stats = getJourneyStats(journey);
            return (
              <article
                key={journey.id}
                className="group bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col"
              >
                <JourneyCover
                  title={journey.title}
                  category={journey.category}
                  accent={journey.accent}
                  coverImage={journey.coverImage}
                  className="h-44 w-full"
                />

                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <div className="text-xs font-medium text-slate-500">
                      {journey.category} · {journey.difficulty} ·{' '}
                      <span className="tabular-nums">{journey.estimatedWeeks} weeks</span>
                    </div>
                    <h2 className="font-display text-lg font-bold text-slate-900">
                      {journey.title}
                    </h2>
                    <p className="text-sm text-slate-600 line-clamp-2">
                      {journey.goalStatement}
                    </p>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center gap-4 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Layers className="w-3.5 h-3.5" />
                        {journey.modules.length} modules · {stats.totalUnits} units
                      </span>
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Clock className="w-3.5 h-3.5" />
                        {journey.dailyMinutes} min/day
                      </span>
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      {journey.enrolled ? (
                        <button
                          type="button"
                          onClick={() => onOpenMap(journey.id)}
                          className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-semibold rounded-xl transition-colors cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>In Progress · Open Map</span>
                        </button>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => onEnrollJourney(journey.id)}
                            className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-4 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl transition-colors cursor-pointer"
                          >
                            <span>Start Journey</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onOpenMap(journey.id)}
                            className="py-2.5 px-3.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition-colors cursor-pointer"
                          >
                            Preview
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
};
