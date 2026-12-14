import React, { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  ArrowRight,
  Award,
  Check,
  CheckCircle2,
  Eye,
  HelpCircle,
  Lightbulb,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
  XCircle,
} from 'lucide-react';
import {
  ExerciseActivity,
  FlashcardActivity,
  LearningJourney,
  LearningUnit,
  QuizActivity,
  SessionCompletionResult,
} from '../types/learning';
import { playTone } from '../lib/sound';

interface LearningSessionViewProps {
  journey: LearningJourney;
  unit: LearningUnit;
  soundEnabled: boolean;
  autoShowHints: boolean;
  onToggleSound: () => void;
  onExit: () => void;
  onCompleteSession: (result: SessionCompletionResult) => void;
}

export const LearningSessionView: React.FC<LearningSessionViewProps> = ({
  journey,
  unit,
  soundEnabled,
  autoShowHints,
  onToggleSound,
  onExit,
  onCompleteSession,
}) => {
  const activities = unit.activities;
  const [stepIndex, setStepIndex] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);

  // Scoring / Metrics
  const [correctCount, setCorrectCount] = useState(0);
  const [gradedCount, setGradedCount] = useState(0);
  const [exercisesDone, setExercisesDone] = useState(0);

  // Flashcard sub-state
  const [cardQueue, setCardQueue] = useState<number[]>([]);
  const [isFlipped, setIsFlipped] = useState(false);
  const [showCardHint, setShowCardHint] = useState(autoShowHints);

  // Quiz sub-state
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [quizChecked, setQuizChecked] = useState(false);

  // Exercise sub-state
  const [selectedTokens, setSelectedTokens] = useState<string[]>([]);
  const [checkedSteps, setCheckedSteps] = useState<Record<number, boolean>>({});
  const [exerciseChecked, setExerciseChecked] = useState(false);
  const [exerciseSuccess, setExerciseSuccess] = useState(false);
  const [showHint, setShowHint] = useState(autoShowHints);
  const [showSolution, setShowSolution] = useState(false);

  const currentActivity = activities[stepIndex];

  // Reset activity-local state whenever stepIndex changes
  useEffect(() => {
    const act = activities[stepIndex];
    if (!act) return;

    setIsFlipped(false);
    setShowCardHint(autoShowHints);
    setSelectedOption(null);
    setQuizChecked(false);
    setSelectedTokens([]);
    setCheckedSteps({});
    setExerciseChecked(false);
    setExerciseSuccess(false);
    setShowHint(autoShowHints);
    setShowSolution(false);

    if (act.type === 'flashcard') {
      setCardQueue(act.cards.map((_, i) => i));
    }
  }, [stepIndex, activities, autoShowHints]);

  // Keyboard shortcuts 1-4 for Quiz options
  useEffect(() => {
    if (!currentActivity || currentActivity.type !== 'quiz' || quizChecked) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const idx = Number(e.key) - 1;
      if (idx >= 0 && idx < currentActivity.options.length) {
        setSelectedOption(idx);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentActivity, quizChecked]);

  const finishSession = (finalCorrect: number, finalGraded: number, finalExercises: number) => {
    setIsCompleted(true);
    playTone('complete', soundEnabled);
    try {
      confetti({
        particleCount: 70,
        spread: 65,
        origin: { y: 0.65 },
      });
    } catch {
      // Ignore confetti canvas fallback
    }

    const accuracyPercent =
      finalGraded > 0 ? Math.round((finalCorrect / finalGraded) * 100) : 100;

    onCompleteSession({
      journeyId: journey.id,
      unitId: unit.id,
      xpEarned: unit.xpReward,
      accuracyPercent,
      minutesSpent: unit.estimatedMinutes,
      exercisesCompleted: finalExercises,
    });
  };

  const advanceStep = (
    addedCorrect = 0,
    addedGraded = 0,
    addedExercises = 0
  ) => {
    const nextCorrect = correctCount + addedCorrect;
    const nextGraded = gradedCount + addedGraded;
    const nextExercises = exercisesDone + addedExercises;

    setCorrectCount(nextCorrect);
    setGradedCount(nextGraded);
    setExercisesDone(nextExercises);

    if (stepIndex + 1 < activities.length) {
      setStepIndex(stepIndex + 1);
    } else {
      finishSession(nextCorrect, nextGraded, nextExercises);
    }
  };

  if (isCompleted) {
    const finalAccuracy =
      gradedCount > 0 ? Math.round((correctCount / gradedCount) * 100) : 100;

    return (
      <div className="min-h-screen bg-[#F7F8FC] flex items-center justify-center p-4">
        <div className="w-full max-w-lg bg-white border border-slate-200/80 rounded-3xl p-8 shadow-sm text-center space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
            <Award className="w-9 h-9" />
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold text-emerald-700">
              Unit Completed · {journey.title}
            </p>
            <h1 className="font-display text-3xl font-bold text-slate-900">
              {unit.title}
            </h1>
            <p className="text-sm text-slate-600">
              Great work. The next stepping stone on your journey map is now unlocked.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 py-2">
            <div className="bg-amber-50 border border-amber-100 rounded-2xl p-3.5">
              <div className="font-display text-2xl font-bold text-amber-700 tabular-nums">
                +{unit.xpReward}
              </div>
              <div className="text-xs font-medium text-amber-800/80 mt-0.5">
                XP Earned
              </div>
            </div>
            <div className="bg-blue-50 border border-blue-100 rounded-2xl p-3.5">
              <div className="font-display text-2xl font-bold text-blue-700 tabular-nums">
                {finalAccuracy}%
              </div>
              <div className="text-xs font-medium text-blue-800/80 mt-0.5">
                Accuracy
              </div>
            </div>
            <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-3.5">
              <div className="font-display text-2xl font-bold text-emerald-700 tabular-nums">
                {unit.estimatedMinutes}m
              </div>
              <div className="text-xs font-medium text-emerald-800/80 mt-0.5">
                Focused Time
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onExit}
            className="w-full py-3.5 px-6 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer shadow-xs"
          >
            Return to Journey Map
          </button>
        </div>
      </div>
    );
  }

  const progressPercent = Math.round(
    ((stepIndex + 0.2) / Math.max(1, activities.length)) * 100
  );

  return (
    <div className="min-h-screen bg-[#F7F8FC] flex flex-col">
      {/* Focused Session Header */}
      <header className="bg-white border-b border-slate-200/80 sticky top-0 z-20">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 h-16 flex items-center gap-4">
          <button
            type="button"
            onClick={onExit}
            aria-label="Exit learning session"
            className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex-1 space-y-1">
            <div className="flex items-center justify-between text-xs font-medium text-slate-500">
              <span className="truncate">{unit.title}</span>
              <span className="tabular-nums shrink-0 ml-2">
                Step {stepIndex + 1} of {activities.length}
              </span>
            </div>
            <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-600 rounded-full transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
            className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
          >
            {soundEnabled ? (
              <Volume2 className="w-5 h-5" />
            ) : (
              <VolumeX className="w-5 h-5" />
            )}
          </button>
        </div>
      </header>

      {/* Main Focused Activity Stage */}
      <main className="flex-1 flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-2xl">
          {/* 1. Explanation Activity */}
          {currentActivity.type === 'explanation' && (
            <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
              <div className="space-y-1.5">
                <div className="text-xs font-semibold text-blue-600">
                  Concept Guide
                </div>
                <h2 className="font-display text-2xl font-bold text-slate-900">
                  {currentActivity.title}
                </h2>
                <p className="text-sm text-slate-500">
                  {currentActivity.subtitle}
                </p>
              </div>

              <div className="space-y-5">
                {currentActivity.sections.map((sec, idx) => (
                  <div
                    key={idx}
                    className="rounded-2xl bg-slate-50 border border-slate-200/70 p-5 space-y-3"
                  >
                    <h3 className="font-display text-base font-bold text-slate-900">
                      {sec.heading}
                    </h3>
                    <p className="text-sm text-slate-700 leading-relaxed">
                      {sec.body}
                    </p>
                    {sec.example && (
                      <div className="bg-white border border-slate-200 rounded-xl px-4 py-3 font-mono text-xs sm:text-sm text-slate-800 overflow-x-auto">
                        {sec.example}
                      </div>
                    )}
                    {sec.keyTakeaway && (
                      <div className="flex items-start gap-2.5 text-xs text-amber-900 bg-amber-50/90 border border-amber-200/80 rounded-xl px-3.5 py-2.5">
                        <Lightbulb className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                        <span>{sec.keyTakeaway}</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={() => {
                    playTone('tap', soundEnabled);
                    advanceStep(0, 0, 0);
                  }}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer"
                >
                  <span>Continue</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* 2. Flashcard Activity */}
          {currentActivity.type === 'flashcard' && (
            <FlashcardStage
              activity={currentActivity}
              cardQueue={cardQueue}
              isFlipped={isFlipped}
              showHint={showCardHint}
              onFlip={() => {
                playTone('tap', soundEnabled);
                setIsFlipped((f) => !f);
              }}
              onToggleHint={() => setShowCardHint((h) => !h)}
              onGrade={(gotIt) => {
                if (gotIt) {
                  playTone('correct', soundEnabled);
                  const remaining = cardQueue.slice(1);
                  if (remaining.length === 0) {
                    advanceStep(1, 1, 0);
                  } else {
                    setCardQueue(remaining);
                    setIsFlipped(false);
                    setShowCardHint(autoShowHints);
                  }
                } else {
                  playTone('tap', soundEnabled);
                  const [first, ...rest] = cardQueue;
                  setCardQueue([...rest, first]);
                  setIsFlipped(false);
                  setShowCardHint(autoShowHints);
                }
              }}
            />
          )}

          {/* 3. Multiple-Choice Quiz Activity */}
          {currentActivity.type === 'quiz' && (
            <QuizStage
              activity={currentActivity}
              selectedOption={selectedOption}
              checked={quizChecked}
              onSelect={(idx) => {
                if (!quizChecked) {
                  playTone('tap', soundEnabled);
                  setSelectedOption(idx);
                }
              }}
              onCheck={() => {
                if (selectedOption === null) return;
                const isRight = selectedOption === currentActivity.correctIndex;
                playTone(isRight ? 'correct' : 'wrong', soundEnabled);
                setQuizChecked(true);
              }}
              onContinue={() => {
                const isRight = selectedOption === currentActivity.correctIndex;
                advanceStep(isRight ? 1 : 0, 1, 1);
              }}
            />
          )}

          {/* 4. Practical Exercise Activity */}
          {currentActivity.type === 'exercise' && (
            <ExerciseStage
              activity={currentActivity}
              selectedTokens={selectedTokens}
              checkedSteps={checkedSteps}
              checked={exerciseChecked}
              success={exerciseSuccess}
              showHint={showHint}
              showSolution={showSolution}
              onAddToken={(token) => {
                if (exerciseChecked) return;
                playTone('tap', soundEnabled);
                setSelectedTokens((prev) => [...prev, token]);
              }}
              onRemoveToken={(idx) => {
                if (exerciseChecked) return;
                setSelectedTokens((prev) => prev.filter((_, i) => i !== idx));
              }}
              onResetTokens={() => {
                setSelectedTokens([]);
                setExerciseChecked(false);
                setExerciseSuccess(false);
              }}
              onToggleStep={(idx) =>
                setCheckedSteps((prev) => ({ ...prev, [idx]: !prev[idx] }))
              }
              onToggleHint={() => setShowHint((h) => !h)}
              onToggleSolution={() => setShowSolution((s) => !s)}
              onCheck={() => {
                if (currentActivity.mode === 'sequence') {
                  const target = currentActivity.correctSequence || [];
                  const ok =
                    selectedTokens.length === target.length &&
                    selectedTokens.every((t, i) => t === target[i]);
                  setExerciseSuccess(ok);
                  setExerciseChecked(true);
                  playTone(ok ? 'correct' : 'wrong', soundEnabled);
                } else {
                  setExerciseSuccess(true);
                  setExerciseChecked(true);
                  playTone('correct', soundEnabled);
                }
              }}
              onContinue={() => advanceStep(exerciseSuccess ? 1 : 0, 1, 1)}
            />
          )}
        </div>
      </main>
    </div>
  );
};

/* --- Sub-components for Clean Activity Stages --- */

const FlashcardStage: React.FC<{
  activity: FlashcardActivity;
  cardQueue: number[];
  isFlipped: boolean;
  showHint: boolean;
  onFlip: () => void;
  onToggleHint: () => void;
  onGrade: (gotIt: boolean) => void;
}> = ({
  activity,
  cardQueue,
  isFlipped,
  showHint,
  onFlip,
  onToggleHint,
  onGrade,
}) => {
  const currentIdx = cardQueue[0] ?? 0;
  const card = activity.cards[currentIdx] || activity.cards[0];

  return (
    <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
      <div className="flex items-center justify-between gap-2">
        <div>
          <div className="text-xs font-semibold text-violet-600">
            Active Recall Flashcards
          </div>
          <h2 className="font-display text-2xl font-bold text-slate-900">
            {activity.title}
          </h2>
        </div>
        <span className="text-xs font-medium text-slate-500 tabular-nums">
          {cardQueue.length} remaining
        </span>
      </div>

      <p className="text-sm text-slate-500">{activity.instruction}</p>

      {/* Card Surface */}
      <button
        type="button"
        onClick={onFlip}
        className={`w-full min-h-[220px] rounded-2xl border-2 p-6 sm:p-8 flex flex-col items-center justify-center text-center transition-all cursor-pointer ${
          isFlipped
            ? 'bg-slate-900 border-slate-900 text-white'
            : 'bg-slate-50 border-slate-200 hover:border-blue-400 text-slate-900'
        }`}
      >
        <span
          className={`text-xs font-medium mb-3 ${
            isFlipped ? 'text-slate-400' : 'text-slate-500'
          }`}
        >
          {isFlipped ? 'Answer' : 'Prompt — Tap to reveal'}
        </span>
        <p className="font-display text-xl sm:text-2xl font-bold leading-snug max-w-md">
          {isFlipped ? card.back : card.front}
        </p>
        {card.subtext && isFlipped && (
          <p className="text-xs text-slate-300 mt-3">{card.subtext}</p>
        )}
      </button>

      {/* Hint or Grading Controls */}
      {!isFlipped ? (
        <div className="flex items-center justify-between gap-3">
          {card.hint ? (
            <button
              type="button"
              onClick={onToggleHint}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
            >
              <HelpCircle className="w-4 h-4" />
              <span>{showHint ? card.hint : 'Show hint'}</span>
            </button>
          ) : (
            <span />
          )}

          <button
            type="button"
            onClick={onFlip}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer"
          >
            <Eye className="w-4 h-4" />
            <span>Reveal Answer</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => onGrade(false)}
            className="py-3 px-4 bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-semibold rounded-xl transition-colors cursor-pointer"
          >
            Review Again
          </button>
          <button
            type="button"
            onClick={() => onGrade(true)}
            className="py-3 px-4 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-xl transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <Check className="w-4 h-4" />
            <span>Got It</span>
          </button>
        </div>
      )}
    </div>
  );
};

const QuizStage: React.FC<{
  activity: QuizActivity;
  selectedOption: number | null;
  checked: boolean;
  onSelect: (idx: number) => void;
  onCheck: () => void;
  onContinue: () => void;
}> = ({ activity, selectedOption, checked, onSelect, onCheck, onContinue }) => {
  const isCorrect = selectedOption === activity.correctIndex;

  return (
    <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
      <div className="space-y-1.5">
        <div className="text-xs font-semibold text-amber-700">
          Knowledge Check
        </div>
        <h2 className="font-display text-2xl font-bold text-slate-900">
          {activity.question}
        </h2>
        {activity.context && (
          <p className="text-sm text-slate-500">{activity.context}</p>
        )}
      </div>

      <div className="space-y-3">
        {activity.options.map((opt, idx) => {
          const isSelected = selectedOption === idx;
          const isAnswer = idx === activity.correctIndex;

          let cls =
            'bg-white border-slate-200 hover:border-blue-400 text-slate-800';
          if (checked) {
            if (isAnswer) {
              cls = 'bg-emerald-50 border-emerald-500 text-emerald-950';
            } else if (isSelected && !isAnswer) {
              cls = 'bg-rose-50 border-rose-400 text-rose-950';
            } else {
              cls = 'bg-slate-50 border-slate-200 text-slate-400';
            }
          } else if (isSelected) {
            cls = 'bg-blue-50 border-blue-600 text-blue-950 ring-2 ring-blue-600/15';
          }

          return (
            <button
              key={idx}
              type="button"
              disabled={checked}
              onClick={() => onSelect(idx)}
              className={`w-full text-left px-4 py-3.5 rounded-2xl border-2 transition-all flex items-center justify-between gap-3 cursor-pointer ${cls}`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-7 h-7 rounded-lg bg-slate-100 text-slate-700 text-xs font-bold flex items-center justify-center shrink-0 tabular-nums">
                  {idx + 1}
                </span>
                <span className="text-sm font-medium">{opt}</span>
              </div>
              {checked && isAnswer && (
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              )}
              {checked && isSelected && !isAnswer && (
                <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
              )}
            </button>
          );
        })}
      </div>

      {checked && (
        <div
          className={`rounded-2xl p-4 border text-sm leading-relaxed ${
            isCorrect
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-amber-50 border-amber-200 text-amber-950'
          }`}
        >
          <p className="font-bold mb-1">
            {isCorrect ? 'Correct!' : 'Not quite — here is why:'}
          </p>
          <p>{activity.explanation}</p>
        </div>
      )}

      <div className="flex justify-end">
        {!checked ? (
          <button
            type="button"
            disabled={selectedOption === null}
            onClick={onCheck}
            className="px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-200 disabled:text-slate-400 text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer"
          >
            Check Answer
          </button>
        ) : (
          <button
            type="button"
            onClick={onContinue}
            className="inline-flex items-center gap-2 px-6 py-3 bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer"
          >
            <span>Continue</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};

const ExerciseStage: React.FC<{
  activity: ExerciseActivity;
  selectedTokens: string[];
  checkedSteps: Record<number, boolean>;
  checked: boolean;
  success: boolean;
  showHint: boolean;
  showSolution: boolean;
  onAddToken: (t: string) => void;
  onRemoveToken: (idx: number) => void;
  onResetTokens: () => void;
  onToggleStep: (idx: number) => void;
  onToggleHint: () => void;
  onToggleSolution: () => void;
  onCheck: () => void;
  onContinue: () => void;
}> = ({
  activity,
  selectedTokens,
  checkedSteps,
  checked,
  success,
  showHint,
  showSolution,
  onAddToken,
  onRemoveToken,
  onResetTokens,
  onToggleStep,
  onToggleHint,
  onToggleSolution,
  onCheck,
  onContinue,
}) => {
  const availableTokens = (activity.tokens || []).filter(
    (tok) => !selectedTokens.includes(tok)
  );
  const allStepsChecked =
    activity.mode === 'checklist' &&
    (activity.steps || []).every((_, i) => checkedSteps[i]);

  return (
    <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
      <div className="space-y-1.5">
        <div className="text-xs font-semibold text-emerald-700">
          Practical Exercise
        </div>
        <h2 className="font-display text-2xl font-bold text-slate-900">
          {activity.title}
        </h2>
        <p className="text-sm text-slate-600">{activity.instruction}</p>
      </div>

      <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 text-sm text-slate-800">
        {activity.scenario}
      </div>

      {activity.mode === 'sequence' ? (
        <div className="space-y-4">
          {/* Answer Construction Tray */}
          <div className="min-h-[76px] p-4 rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/60 flex flex-wrap items-center gap-2">
            {selectedTokens.length === 0 ? (
              <span className="text-xs text-slate-400">
                Tap pieces below in the correct order...
              </span>
            ) : (
              selectedTokens.map((tok, idx) => (
                <button
                  key={`${tok}_${idx}`}
                  type="button"
                  disabled={checked}
                  onClick={() => onRemoveToken(idx)}
                  className="px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs sm:text-sm font-semibold text-slate-900 shadow-xs hover:border-rose-400 transition-colors cursor-pointer"
                >
                  <span className="text-slate-400 mr-1.5 tabular-nums">
                    {idx + 1}.
                  </span>
                  {tok}
                </button>
              ))
            )}
          </div>

          {/* Available Token Bank */}
          <div className="flex flex-wrap gap-2">
            {availableTokens.map((tok) => (
              <button
                key={tok}
                type="button"
                disabled={checked}
                onClick={() => onAddToken(tok)}
                className="px-3.5 py-2 bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-900 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
              >
                {tok}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-2.5">
          {(activity.steps || []).map((stepText, idx) => {
            const done = Boolean(checkedSteps[idx]);
            return (
              <button
                key={idx}
                type="button"
                onClick={() => onToggleStep(idx)}
                className={`w-full text-left px-4 py-3.5 rounded-2xl border-2 transition-colors flex items-start gap-3 cursor-pointer ${
                  done
                    ? 'bg-emerald-50 border-emerald-400 text-emerald-950'
                    : 'bg-white border-slate-200 hover:border-slate-300 text-slate-800'
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 mt-0.5 ${
                    done
                      ? 'bg-emerald-600 border-emerald-600 text-white'
                      : 'border-slate-300 bg-white'
                  }`}
                >
                  {done && <Check className="w-3.5 h-3.5" />}
                </div>
                <span className="text-sm font-medium">{stepText}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Hint & Sample Solution */}
      <div className="flex flex-wrap items-center gap-4">
        <button
          type="button"
          onClick={onToggleHint}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
        >
          <HelpCircle className="w-4 h-4" />
          <span>{showHint ? 'Hide hint' : 'Show hint'}</span>
        </button>

        <button
          type="button"
          onClick={onToggleSolution}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
        >
          <Eye className="w-4 h-4" />
          <span>{showSolution ? 'Hide sample solution' : 'View sample solution'}</span>
        </button>
      </div>

      {showHint && (
        <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-xs text-amber-900">
          {activity.hint}
        </div>
      )}

      {showSolution && (
        <div className="rounded-xl bg-slate-900 text-slate-100 px-4 py-3 font-mono text-xs">
          {activity.sampleSolution}
        </div>
      )}

      {checked && (
        <div
          className={`rounded-2xl p-4 border text-sm ${
            success
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-rose-50 border-rose-200 text-rose-900'
          }`}
        >
          {success ? (
            <span className="font-semibold">
              Well executed! You completed this practical lab cleanly.
            </span>
          ) : (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <span>
                The sequence doesn’t quite match yet. Try resetting or peek at the hint.
              </span>
              <button
                type="button"
                onClick={onResetTokens}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-rose-300 rounded-lg text-xs font-semibold text-rose-800 cursor-pointer shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Try Again</span>
              </button>
            </div>
          )}
        </div>
      )}

      <div className="flex justify-end gap-3">
        {!checked || !success ? (
          <button
            type="button"
            disabled={
              activity.mode === 'sequence'
                ? selectedTokens.length === 0
                : !allStepsChecked
            }
            onClick={onCheck}
            className="px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-200 disabled:text-slate-400 text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer"
          >
            {activity.mode === 'sequence' ? 'Verify Sequence' : 'Complete Practice'}
          </button>
        ) : (
          <button
            type="button"
            onClick={onContinue}
            className="inline-flex items-center gap-2 px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer"
          >
            <span>Finish Unit</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};
