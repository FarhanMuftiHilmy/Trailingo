import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Edit3,
  Plus,
  RotateCcw,
  Send,
  Trash2,
} from 'lucide-react';
import {
  DifficultyLevel,
  LearningJourney,
} from '../types/learning';
import { generatePersonalizedRoadmap } from '../lib/roadmapGenerator';
import { ACCENT_TOKENS } from '../lib/storage';

interface CreateJourneyViewProps {
  onLaunchJourney: (journey: LearningJourney) => void;
}

interface ChatMessage {
  id: string;
  sender: 'companion' | 'user';
  text: string;
}

const GOAL_SUGGESTIONS = [
  'Speak conversational Spanish for an upcoming trip to Madrid',
  'Master Python data structures and technical interviews',
  'Play acoustic fingerstyle guitar chords and rhythm smoothly',
  'Bake artisanal naturally leavened sourdough bread at home',
  'Improve executive storytelling and public speaking confidence',
];

const EXPERIENCE_OPTIONS = [
  'Complete beginner — starting from zero',
  'Some familiarity — know the basics',
  'Intermediate — want structured mastery',
];

const PACE_OPTIONS = [
  { label: '10 min / day · Gentle', mins: 10 },
  { label: '15 min / day · Balanced', mins: 15 },
  { label: '25 min / day · Focused', mins: 25 },
];

export const CreateJourneyView: React.FC<CreateJourneyViewProps> = ({
  onLaunchJourney,
}) => {
  const [step, setStep] = useState<'goal' | 'experience' | 'pace' | 'ready'>('goal');
  const [goalInput, setGoalInput] = useState('');
  const [selectedGoal, setSelectedGoal] = useState('');
  const [selectedExperience, setSelectedExperience] = useState('');
  const [selectedMinutes, setSelectedMinutes] = useState(15);
  const [isGenerating, setIsGenerating] = useState(false);

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'm_welcome',
      sender: 'companion',
      text: 'What would you like to learn next? Describe a skill, language, creative craft, or personal goal in your own words.',
    },
  ]);

  const [draftJourney, setDraftJourney] = useState<LearningJourney | null>(null);
  const [newUnitTitle, setNewUnitTitle] = useState('');
  const [addingToModuleId, setAddingToModuleId] = useState<string | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isGenerating]);

  const handleReset = () => {
    setStep('goal');
    setGoalInput('');
    setSelectedGoal('');
    setSelectedExperience('');
    setSelectedMinutes(15);
    setDraftJourney(null);
    setMessages([
      {
        id: 'm_welcome',
        sender: 'companion',
        text: 'What would you like to learn next? Describe a skill, language, creative craft, or personal goal in your own words.',
      },
    ]);
  };

  const submitGoal = (goalText: string) => {
    const clean = goalText.trim();
    if (!clean) return;

    setSelectedGoal(clean);
    setGoalInput('');

    setMessages((prev) => [
      ...prev,
      { id: `u_${Date.now()}`, sender: 'user', text: clean },
      {
        id: `c_exp_${Date.now()}`,
        sender: 'companion',
        text: `Great choice — "${clean}". Where are you starting from so I can calibrate the first module?`,
      },
    ]);
    setStep('experience');
  };

  const submitExperience = (expText: string) => {
    setSelectedExperience(expText);
    setMessages((prev) => [
      ...prev,
      { id: `u_exp_${Date.now()}`, sender: 'user', text: expText },
      {
        id: `c_pace_${Date.now()}`,
        sender: 'companion',
        text: 'Got it. How much time can you realistically dedicate on most days?',
      },
    ]);
    setStep('pace');
  };

  const submitPace = (label: string, mins: number) => {
    setSelectedMinutes(mins);
    setMessages((prev) => [
      ...prev,
      { id: `u_pace_${Date.now()}`, sender: 'user', text: label },
    ]);
    setIsGenerating(true);

    window.setTimeout(() => {
      const generated = generatePersonalizedRoadmap({
        goal: selectedGoal,
        experience: selectedExperience,
        dailyMinutes: mins,
        focusStyle: 'Mixed',
      });
      setDraftJourney(generated);
      setIsGenerating(false);
      setStep('ready');
      setMessages((prev) => [
        ...prev,
        {
          id: `c_done_${Date.now()}`,
          sender: 'companion',
          text: `Your personalized roadmap "${generated.title}" is ready on the right (${generated.modules.length} modules). Feel free to rename modules, adjust daily time, or add custom units before starting.`,
        },
      ]);
    }, 550);
  };

  const handleRenameModule = (moduleId: string, newTitle: string) => {
    if (!draftJourney) return;
    setDraftJourney({
      ...draftJourney,
      modules: draftJourney.modules.map((m) =>
        m.id === moduleId ? { ...m, title: newTitle } : m
      ),
    });
  };

  const handleRemoveModule = (moduleId: string) => {
    if (!draftJourney || draftJourney.modules.length <= 1) return;
    const filtered = draftJourney.modules
      .filter((m) => m.id !== moduleId)
      .map((m, idx) => ({
        ...m,
        index: idx + 1,
        units: m.units.map((u, uIdx) => ({
          ...u,
          status:
            idx === 0 && uIdx === 0 ? ('available' as const) : ('locked' as const),
        })),
      }));
    setDraftJourney({ ...draftJourney, modules: filtered });
  };

  const handleAddUnitToModule = (moduleId: string) => {
    if (!draftJourney || !newUnitTitle.trim()) return;
    const firstUnitTemplate = draftJourney.modules[0]?.units[0];
    if (!firstUnitTemplate) return;

    setDraftJourney({
      ...draftJourney,
      modules: draftJourney.modules.map((m) => {
        if (m.id !== moduleId) return m;
        return {
          ...m,
          units: [
            ...m.units,
            {
              ...firstUnitTemplate,
              id: `${moduleId}_custom_${Date.now()}`,
              title: newUnitTitle.trim(),
              subtitle: 'Custom practice unit added by you',
              kind: 'practice',
              status: 'locked',
            },
          ],
        };
      }),
    });
    setNewUnitTitle('');
    setAddingToModuleId(null);
  };

  const handleFreeformFollowup = (text: string) => {
    const clean = text.trim();
    if (!clean) return;

    if (step === 'goal') {
      submitGoal(clean);
      return;
    }
    if (step === 'experience') {
      submitExperience(clean);
      return;
    }
    if (step === 'pace') {
      const parsedMins = parseInt(clean, 10);
      submitPace(clean, Number.isFinite(parsedMins) ? Math.min(60, Math.max(5, parsedMins)) : 15);
      return;
    }

    // Refinement after roadmap is generated
    setGoalInput('');
    setMessages((prev) => [
      ...prev,
      { id: `u_ref_${Date.now()}`, sender: 'user', text: clean },
    ]);

    if (draftJourney) {
      const lower = clean.toLowerCase();
      let updated = { ...draftJourney };
      let reply = `Updated your roadmap preferences based on "${clean}". You can fine-tune titles directly in the preview.`;

      if (lower.includes('shorter') || lower.includes('quick') || lower.includes('10')) {
        updated = { ...updated, dailyMinutes: 10, estimatedWeeks: Math.max(2, updated.estimatedWeeks - 1) };
        reply = 'Adjusted daily sessions to 10 minutes per day for a lighter rhythm.';
      } else if (lower.includes('harder') || lower.includes('advanced') || lower.includes('deep')) {
        updated = { ...updated, difficulty: 'Intermediate' };
        reply = 'Shifted difficulty to Intermediate with deeper applied challenges.';
      }

      setDraftJourney(updated);
      setMessages((prev) => [
        ...prev,
        { id: `c_ref_${Date.now()}`, sender: 'companion', text: reply },
      ]);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-500">
            Learning Companion · Roadmap Designer
          </p>
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900">
            Create your learning journey
          </h1>
        </div>
        {messages.length > 1 && (
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 bg-white border border-slate-200 rounded-xl transition-colors self-start cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Start Over</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Conversational Companion */}
        <section className="lg:col-span-5 bg-white border border-slate-200/80 rounded-3xl shadow-xs flex flex-col min-h-[540px] max-h-[680px]">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h2 className="font-display text-base font-bold text-slate-900">
                Learning Companion
              </h2>
              <p className="text-xs text-slate-500">
                Tell me your goal and preferred rhythm
              </p>
            </div>
            <span className="text-xs font-medium text-slate-500 tabular-nums">
              {step === 'goal'
                ? 'Step 1 of 3'
                : step === 'experience'
                  ? 'Step 2 of 3'
                  : step === 'pace'
                    ? 'Step 3 of 3'
                    : 'Roadmap ready'}
            </span>
          </div>

          {/* Messages Stream */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${
                  msg.sender === 'user' ? 'justify-end' : 'justify-start'
                }`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-blue-600 text-white rounded-br-sm'
                      : 'bg-slate-100 text-slate-800 rounded-bl-sm'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}

            {isGenerating && (
              <div className="flex justify-start">
                <div className="bg-slate-100 text-slate-600 rounded-2xl rounded-bl-sm px-4 py-3 text-sm">
                  Structuring modules, milestones, and hands-on units...
                </div>
              </div>
            )}

            {/* Suggested Contextual Responses */}
            {step === 'goal' && (
              <div className="pt-2 space-y-2">
                <p className="text-xs font-medium text-slate-500">
                  Try one of these goals or type your own below:
                </p>
                <div className="flex flex-col gap-2">
                  {GOAL_SUGGESTIONS.map((suggestion) => (
                    <button
                      key={suggestion}
                      type="button"
                      onClick={() => submitGoal(suggestion)}
                      className="text-left px-3.5 py-2.5 bg-white hover:bg-blue-50/70 border border-slate-200 hover:border-blue-300 rounded-xl text-xs font-medium text-slate-700 hover:text-blue-700 transition-colors cursor-pointer"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {step === 'experience' && (
              <div className="pt-2 flex flex-col gap-2">
                {EXPERIENCE_OPTIONS.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => submitExperience(opt)}
                    className="text-left px-3.5 py-2.5 bg-white hover:bg-blue-50/70 border border-slate-200 hover:border-blue-300 rounded-xl text-xs font-semibold text-slate-700 hover:text-blue-700 transition-colors cursor-pointer"
                  >
                    {opt}
                  </button>
                ))}
              </div>
            )}

            {step === 'pace' && (
              <div className="pt-2 flex flex-col gap-2">
                {PACE_OPTIONS.map((opt) => (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => submitPace(opt.label, opt.mins)}
                    className="text-left px-3.5 py-2.5 bg-white hover:bg-blue-50/70 border border-slate-200 hover:border-blue-300 rounded-xl text-xs font-semibold text-slate-700 hover:text-blue-700 transition-colors cursor-pointer"
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}

            {step === 'ready' && (
              <div className="pt-1 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => handleFreeformFollowup('Make daily sessions shorter (10 min)')}
                  className="px-3 py-1.5 bg-white border border-slate-200 hover:border-blue-300 rounded-xl text-xs font-medium text-slate-700 cursor-pointer"
                >
                  Make daily sessions shorter
                </button>
                <button
                  type="button"
                  onClick={() => handleFreeformFollowup('Make the difficulty more advanced')}
                  className="px-3 py-1.5 bg-white border border-slate-200 hover:border-blue-300 rounded-xl text-xs font-medium text-slate-700 cursor-pointer"
                >
                  Raise difficulty level
                </button>
              </div>
            )}

            <div ref={chatEndRef} />
          </div>

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleFreeformFollowup(goalInput);
            }}
            className="p-4 border-t border-slate-100 flex items-center gap-2"
          >
            <input
              type="text"
              value={goalInput}
              onChange={(e) => setGoalInput(e.target.value)}
              placeholder={
                step === 'goal'
                  ? 'e.g., Learn watercolor sketching or Rust async...'
                  : 'Type a response or tweak your roadmap...'
              }
              className="flex-1 px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-600/30 focus:border-blue-600"
            />
            <button
              type="submit"
              disabled={!goalInput.trim()}
              aria-label="Send message"
              className="p-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-200 disabled:text-slate-400 text-white rounded-xl transition-colors cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </section>

        {/* Right: Roadmap Preview & Customization Studio */}
        <section className="lg:col-span-7 bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-7 shadow-xs">
          {!draftJourney ? (
            <div className="min-h-[480px] flex flex-col items-center justify-center text-center px-6 space-y-5">
              <div className="w-16 h-16 rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center">
                <Edit3 className="w-7 h-7" />
              </div>
              <div className="space-y-2 max-w-md">
                <h2 className="font-display text-xl font-bold text-slate-900">
                  Your roadmap preview will appear here
                </h2>
                <p className="text-sm text-slate-500 leading-relaxed">
                  Share what you want to learn on the left. Once your journey is generated, you can customize titles, adjust difficulty, and add or remove modules before launching.
                </p>
              </div>
              {selectedGoal && (
                <div className="text-xs font-medium text-blue-700 bg-blue-50 px-4 py-2 rounded-xl">
                  Drafting goal: {selectedGoal}
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-6">
              {/* Editable Journey Header */}
              <div className="space-y-4 pb-5 border-b border-slate-100">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-slate-500">
                  <span>
                    {draftJourney.category} · {draftJourney.modules.length} modules ·{' '}
                    <span className="tabular-nums">
                      {draftJourney.modules.reduce((acc, m) => acc + m.units.length, 0)} units
                    </span>
                  </span>
                  <span className="text-emerald-700 font-semibold inline-flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Ready to customize & launch
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1">
                    Journey Title
                  </label>
                  <input
                    type="text"
                    value={draftJourney.title}
                    onChange={(e) =>
                      setDraftJourney({ ...draftJourney, title: e.target.value })
                    }
                    className="w-full font-display text-xl font-bold text-slate-900 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-600/30 focus:border-blue-600"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">
                      Difficulty Level
                    </label>
                    <select
                      value={draftJourney.difficulty}
                      onChange={(e) =>
                        setDraftJourney({
                          ...draftJourney,
                          difficulty: e.target.value as DifficultyLevel,
                        })
                      }
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600/30"
                    >
                      <option value="Beginner">Beginner</option>
                      <option value="Intermediate">Intermediate</option>
                      <option value="Advanced">Advanced</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">
                      Daily Target (minutes)
                    </label>
                    <select
                      value={draftJourney.dailyMinutes}
                      onChange={(e) =>
                        setDraftJourney({
                          ...draftJourney,
                          dailyMinutes: Number(e.target.value),
                        })
                      }
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600/30"
                    >
                      <option value={10}>10 minutes / day</option>
                      <option value={15}>15 minutes / day</option>
                      <option value={25}>25 minutes / day</option>
                      <option value={40}>40 minutes / day</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Editable Modules Preview */}
              <div className="space-y-4">
                {draftJourney.modules.map((mod) => {
                  const accent = ACCENT_TOKENS[mod.accent];
                  return (
                    <div
                      key={mod.id}
                      className="border border-slate-200 rounded-2xl p-4 space-y-3 bg-slate-50/50"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5 flex-1 min-w-0">
                          <span
                            className={`w-7 h-7 rounded-lg ${accent.bgSolid} text-white text-xs font-bold flex items-center justify-center shrink-0 tabular-nums`}
                          >
                            {mod.index}
                          </span>
                          <input
                            type="text"
                            value={mod.title}
                            onChange={(e) =>
                              handleRenameModule(mod.id, e.target.value)
                            }
                            aria-label={`Module ${mod.index} title`}
                            className="flex-1 min-w-0 font-display text-base font-bold text-slate-900 bg-transparent border-b border-transparent hover:border-slate-300 focus:border-blue-600 focus:outline-none py-0.5"
                          />
                        </div>
                        {draftJourney.modules.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveModule(mod.id)}
                            title="Remove module"
                            className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>

                      <p className="text-xs text-slate-500 pl-9">{mod.summary}</p>

                      <div className="pl-9 space-y-1.5">
                        {mod.units.map((u, uIdx) => (
                          <div
                            key={u.id}
                            className="flex items-center justify-between gap-2 bg-white border border-slate-200/70 rounded-xl px-3 py-2 text-xs"
                          >
                            <div className="min-w-0">
                              <span className="font-semibold text-slate-800">
                                {uIdx + 1}. {u.title}
                              </span>
                              <span className="text-slate-400 mx-1.5">·</span>
                              <span className="text-slate-500 capitalize">
                                {u.kind}
                              </span>
                            </div>
                            <span className="text-slate-500 tabular-nums shrink-0">
                              {u.estimatedMinutes} min
                            </span>
                          </div>
                        ))}

                        {addingToModuleId === mod.id ? (
                          <div className="flex items-center gap-2 pt-1">
                            <input
                              type="text"
                              value={newUnitTitle}
                              onChange={(e) => setNewUnitTitle(e.target.value)}
                              placeholder="New unit title..."
                              className="flex-1 px-3 py-1.5 bg-white border border-slate-300 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-600/30"
                            />
                            <button
                              type="button"
                              onClick={() => handleAddUnitToModule(mod.id)}
                              className="px-3 py-1.5 bg-slate-900 text-white text-xs font-semibold rounded-lg cursor-pointer"
                            >
                              Add
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setAddingToModuleId(null);
                                setNewUnitTitle('');
                              }}
                              className="px-2 py-1.5 text-xs text-slate-500 cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setAddingToModuleId(mod.id)}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700 pt-1 cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Add custom unit</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Primary Launch CTA */}
              <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p className="text-xs text-slate-500">
                  Launch to open your interactive visual journey map.
                </p>
                <button
                  type="button"
                  onClick={() => onLaunchJourney(draftJourney)}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer shadow-xs"
                >
                  <span>Launch Learning Journey</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
