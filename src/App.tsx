import React, { useEffect, useState } from 'react';
import {
  LearningJourney,
  LearningPreferences,
  LearningUnit,
  NavDestination,
  PlatformState,
  SessionCompletionResult,
  UserProfile,
} from './types/learning';
import {
  completeUnitInState,
  enrollInJourney,
  getJourneyStats,
  loadPlatformState,
  resetPlatformState,
  savePlatformState,
} from './lib/storage';
import { AppShell } from './components/AppShell';
import { HomeView } from './components/HomeView';
import { ExploreView } from './components/ExploreView';
import { CreateJourneyView } from './components/CreateJourneyView';
import { JourneyMapView } from './components/JourneyMapView';
import { LearningSessionView } from './components/LearningSessionView';
import { ProgressView } from './components/ProgressView';
import { ProfileView } from './components/ProfileView';

type AppView =
  | { kind: 'nav'; dest: NavDestination }
  | { kind: 'map'; journeyId: string }
  | { kind: 'session'; journeyId: string; unit: LearningUnit };

export default function App() {
  const [platformState, setPlatformState] = useState<PlatformState>(() =>
    loadPlatformState()
  );
  const [view, setView] = useState<AppView>({ kind: 'nav', dest: 'home' });

  useEffect(() => {
    savePlatformState(platformState);
  }, [platformState]);

  const activeJourney =
    platformState.journeys.find(
      (j) => j.id === platformState.activeJourneyId
    ) ||
    platformState.journeys.find((j) => j.enrolled) ||
    platformState.journeys[0];

  const activeStats = activeJourney ? getJourneyStats(activeJourney) : null;

  const handleNavigate = (dest: NavDestination) => {
    setView({ kind: 'nav', dest });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenMap = (journeyId: string) => {
    setPlatformState((prev) => ({
      ...prev,
      activeJourneyId: journeyId,
    }));
    setView({ kind: 'map', journeyId });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartUnit = (journeyId: string, unit: LearningUnit) => {
    setPlatformState((prev) => ({
      ...prev,
      activeJourneyId: journeyId,
    }));
    setView({ kind: 'session', journeyId, unit });
    window.scrollTo({ top: 0 });
  };

  const handleQuickContinue = () => {
    if (activeJourney && activeStats?.nextUnit) {
      handleStartUnit(activeJourney.id, activeStats.nextUnit);
    } else if (activeJourney) {
      handleOpenMap(activeJourney.id);
    } else {
      handleNavigate('create');
    }
  };

  const handleEnrollJourney = (journeyId: string) => {
    setPlatformState((prev) => enrollInJourney(prev, journeyId));
    setView({ kind: 'map', journeyId });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLaunchCustomJourney = (newJourney: LearningJourney) => {
    setPlatformState((prev) => {
      const updatedJourneys = [newJourney, ...prev.journeys];
      const customCount = updatedJourneys.filter((j) => j.isCustom).length;
      const todayIso = new Date().toISOString().slice(0, 10);

      return {
        ...prev,
        activeJourneyId: newJourney.id,
        journeys: updatedJourneys,
        achievements: prev.achievements.map((a) =>
          a.id === 'ach_architect'
            ? {
                ...a,
                progress: customCount,
                unlocked: true,
                unlockedAt: a.unlockedAt || todayIso,
              }
            : a
        ),
      };
    });
    setView({ kind: 'map', journeyId: newJourney.id });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCompleteSession = (result: SessionCompletionResult) => {
    setPlatformState((prev) => completeUnitInState(prev, result));
  };

  const handleUpdateUser = (patch: Partial<UserProfile>) => {
    setPlatformState((prev) => ({
      ...prev,
      user: { ...prev.user, ...patch },
    }));
  };

  const handleUpdatePreferences = (patch: Partial<LearningPreferences>) => {
    setPlatformState((prev) => ({
      ...prev,
      user: {
        ...prev.user,
        preferences: { ...prev.user.preferences, ...patch },
      },
    }));
  };

  const handleResetProgress = () => {
    const fresh = resetPlatformState();
    setPlatformState(fresh);
    setView({ kind: 'nav', dest: 'home' });
  };

  // Focused Learning Session replaces the outer navigation shell
  if (view.kind === 'session') {
    const sessionJourney =
      platformState.journeys.find((j) => j.id === view.journeyId) ||
      activeJourney;

    if (sessionJourney) {
      return (
        <LearningSessionView
          journey={sessionJourney}
          unit={view.unit}
          soundEnabled={platformState.user.preferences.soundEffects}
          autoShowHints={platformState.user.preferences.autoShowHints}
          onToggleSound={() =>
            handleUpdatePreferences({
              soundEffects: !platformState.user.preferences.soundEffects,
            })
          }
          onExit={() => setView({ kind: 'map', journeyId: sessionJourney.id })}
          onCompleteSession={handleCompleteSession}
        />
      );
    }
  }

  const currentNav: NavDestination =
    view.kind === 'nav' ? view.dest : 'home';

  const mapJourney =
    view.kind === 'map'
      ? platformState.journeys.find((j) => j.id === view.journeyId) ||
        activeJourney
      : null;

  return (
    <AppShell
      activeNav={currentNav}
      onNavigate={handleNavigate}
      onQuickContinue={handleQuickContinue}
      hasActiveSession={Boolean(activeStats?.nextUnit)}
    >
      {view.kind === 'map' && mapJourney && (
        <JourneyMapView
          journey={mapJourney}
          allJourneys={platformState.journeys}
          onSelectJourney={(id) => setView({ kind: 'map', journeyId: id })}
          onStartUnit={handleStartUnit}
          onEnrollJourney={handleEnrollJourney}
          onBackHome={() => handleNavigate('home')}
        />
      )}

      {view.kind === 'nav' && view.dest === 'home' && (
        <HomeView
          user={platformState.user}
          journeys={platformState.journeys}
          missions={platformState.missions}
          activeJourneyId={platformState.activeJourneyId}
          onOpenMap={handleOpenMap}
          onStartUnit={handleStartUnit}
          onEnrollJourney={handleEnrollJourney}
          onGoToCreate={() => handleNavigate('create')}
          onGoToExplore={() => handleNavigate('explore')}
        />
      )}

      {view.kind === 'nav' && view.dest === 'explore' && (
        <ExploreView
          journeys={platformState.journeys}
          onOpenMap={handleOpenMap}
          onEnrollJourney={handleEnrollJourney}
          onGoToCreate={() => handleNavigate('create')}
        />
      )}

      {view.kind === 'nav' && view.dest === 'create' && (
        <CreateJourneyView onLaunchJourney={handleLaunchCustomJourney} />
      )}

      {view.kind === 'nav' && view.dest === 'progress' && (
        <ProgressView
          user={platformState.user}
          journeys={platformState.journeys}
          achievements={platformState.achievements}
          onOpenMap={handleOpenMap}
        />
      )}

      {view.kind === 'nav' && view.dest === 'profile' && (
        <ProfileView
          state={platformState}
          onUpdateUser={handleUpdateUser}
          onUpdatePreferences={handleUpdatePreferences}
          onResetProgress={handleResetProgress}
        />
      )}
    </AppShell>
  );
}
