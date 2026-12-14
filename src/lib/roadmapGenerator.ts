import {
  DifficultyLevel,
  JourneyAccent,
  JourneyModule,
  LearningActivity,
  LearningCategory,
  LearningJourney,
  LearningUnit,
} from '../types/learning';

export interface CompanionConfig {
  goal: string;
  experience: string;
  dailyMinutes: number;
  focusStyle: string;
}

function detectCategory(goal: string): LearningCategory {
  const lower = goal.toLowerCase();
  if (
    /spanish|french|japanese|korean|mandarin|german|italian|language|speak|fluency|vocab/.test(
      lower
    )
  ) {
    return 'Languages';
  }
  if (
    /code|python|typescript|javascript|react|rust|sql|algorithm|software|web|api|programming|data/.test(
      lower
    )
  ) {
    return 'Programming';
  }
  if (
    /guitar|piano|music|draw|paint|sketch|design|photo|story|writing|creative|cello|sing/.test(
      lower
    )
  ) {
    return 'Creative';
  }
  if (
    /cook|bake|sourdough|coffee|espresso|woodwork|garden|fitness|yoga|practical|repair|knife/.test(
      lower
    )
  ) {
    return 'Practical';
  }
  if (
    /lead|manage|negotiat|product|strategy|present|public speaking|finance|excel|career|marketing/.test(
      lower
    )
  ) {
    return 'Professional';
  }
  return 'Academic';
}

function accentForCategory(category: LearningCategory): JourneyAccent {
  switch (category) {
    case 'Languages':
      return 'rose';
    case 'Programming':
      return 'cobalt';
    case 'Creative':
      return 'violet';
    case 'Practical':
      return 'amber';
    case 'Professional':
      return 'teal';
    default:
      return 'emerald';
  }
}

function cleanGoalTitle(goal: string): string {
  const trimmed = goal.trim().replace(/^(i want to |learn |master |study )/i, '');
  if (!trimmed) return 'Custom Mastery Journey';
  const capitalized = trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
  return capitalized.length > 56 ? `${capitalized.slice(0, 53)}...` : capitalized;
}

function makeStandardActivities(
  topic: string,
  unitTitle: string,
  category: LearningCategory
): LearningActivity[] {
  const shortTopic = topic.length > 34 ? `${topic.slice(0, 31)}...` : topic;
  return [
    {
      id: `act_exp_${Math.random().toString(36).slice(2, 8)}`,
      type: 'explanation',
      title: `Core Mental Model: ${unitTitle}`,
      subtitle: `Building a durable foundation for ${shortTopic}`,
      sections: [
        {
          heading: 'Why this matters first',
          body: `Every strong practitioner in ${shortTopic} begins by separating core mechanics from surface details. In "${unitTitle}", focus on recognizing the underlying pattern before trying to memorize exceptions.`,
          keyTakeaway:
            'Mastery comes from small, repeatable cycles of understanding followed immediately by active recall.',
        },
        {
          heading: 'Applied breakdown',
          body: `Break ${unitTitle.toLowerCase()} into three observable cues: setup, execution, and self-check. When you practice today, name each step aloud or write it down as you perform it.`,
          example:
            category === 'Programming'
              ? 'Define intent -> Express cleanly -> Verify edge cases'
              : category === 'Languages'
                ? 'Context -> Natural phrasing -> Rhythm & tone check'
                : 'Observe baseline -> Apply technique -> Evaluate outcome',
        },
      ],
    },
    {
      id: `act_fc_${Math.random().toString(36).slice(2, 8)}`,
      type: 'flashcard',
      title: 'Essential Concept Recall',
      instruction: 'Flip each card to check your understanding before grading yourself.',
      cards: [
        {
          id: 'fc_1',
          front: `What is the primary goal of ${unitTitle}?`,
          back: `To establish reliable control over the foundational patterns of ${shortTopic} without relying on guesswork.`,
          hint: 'Think about repeatability vs. memorization.',
        },
        {
          id: 'fc_2',
          front: 'What separates deliberate practice from passive review?',
          back: 'Testing recall or performing the skill before checking the reference, then adjusting immediately.',
          hint: 'Active retrieval creates stronger retention.',
        },
        {
          id: 'fc_3',
          front: 'How should you handle a mistake during early practice?',
          back: 'Slow down the tempo, isolate the single step that slipped, and repeat cleanly twice.',
          subtext: `Applied to: ${unitTitle}`,
        },
      ],
    },
    {
      id: `act_qz_${Math.random().toString(36).slice(2, 8)}`,
      type: 'quiz',
      title: 'Quick Concept Check',
      question: `When practicing "${unitTitle}", which approach leads to the fastest long-term retention?`,
      options: [
        'Reading notes three times in a row without pausing',
        'Alternating short explanations with active recall and real application',
        'Skipping fundamentals to attempt complex edge cases immediately',
        'Practicing once a month for several hours',
      ],
      correctIndex: 1,
      explanation:
        'Spacing short, focused practice sessions and combining explanation with immediate retrieval dramatically improves retention across every skill domain.',
    },
    {
      id: `act_ex_${Math.random().toString(36).slice(2, 8)}`,
      type: 'exercise',
      title: `Hands-on Lab: ${unitTitle}`,
      instruction: 'Arrange the learning workflow steps in the most effective practice order.',
      mode: 'sequence',
      scenario: `You are starting a 15-minute focused session on "${unitTitle}" for ${shortTopic}. Put the 4 practice steps in sequence:`,
      tokens: [
        'Review the core mental model',
        'Attempt a live example unaided',
        'Compare against reference & fix gaps',
        'Log one takeaway for tomorrow',
      ],
      correctSequence: [
        'Review the core mental model',
        'Attempt a live example unaided',
        'Compare against reference & fix gaps',
        'Log one takeaway for tomorrow',
      ],
      sampleSolution:
        '1. Review the core mental model -> 2. Attempt unaided -> 3. Compare & refine -> 4. Log one clear takeaway.',
      hint: 'Start with clarity, test yourself before looking at answers, then refine.',
    },
  ];
}

export function generatePersonalizedRoadmap(config: CompanionConfig): LearningJourney {
  const category = detectCategory(config.goal);
  const accent = accentForCategory(category);
  const title = cleanGoalTitle(config.goal);
  const difficulty: DifficultyLevel =
    config.experience.toLowerCase().includes('advanced') ||
    config.experience.toLowerCase().includes('experienced')
      ? 'Intermediate'
      : config.experience.toLowerCase().includes('some')
        ? 'Intermediate'
        : 'Beginner';

  const id = `journey_custom_${Date.now()}`;

  const moduleBlueprints: Array<{
    title: string;
    summary: string;
    milestoneTitle: string;
    units: Array<{ title: string; subtitle: string; kind: LearningUnit['kind']; mins: number }>;
  }> = getDomainBlueprints(category, title);

  const modules: JourneyModule[] = moduleBlueprints.map((bp, mIdx) => ({
    id: `${id}_mod_${mIdx + 1}`,
    index: mIdx + 1,
    title: bp.title,
    summary: bp.summary,
    accent,
    milestoneTitle: bp.milestoneTitle,
    units: bp.units.map((u, uIdx) => ({
      id: `${id}_u_${mIdx + 1}_${uIdx + 1}`,
      title: u.title,
      subtitle: u.subtitle,
      estimatedMinutes: Math.max(5, Math.min(config.dailyMinutes, u.mins)),
      xpReward: u.kind === 'milestone' ? 80 : u.kind === 'challenge' ? 60 : 40,
      kind: u.kind,
      status: mIdx === 0 && uIdx === 0 ? 'available' : 'locked',
      activities: makeStandardActivities(title, u.title, category),
    })),
  }));

  return {
    id,
    title,
    goalStatement: config.goal.trim(),
    category,
    difficulty,
    estimatedWeeks: difficulty === 'Beginner' ? 4 : 3,
    dailyMinutes: config.dailyMinutes || 15,
    accent,
    enrolled: true,
    isCustom: true,
    createdAt: new Date().toISOString(),
    modules,
  };
}

function getDomainBlueprints(category: LearningCategory, title: string) {
  if (category === 'Languages') {
    return [
      {
        title: 'Foundations & Sound Patterns',
        summary: 'Train your ear, core pronunciation, and high-frequency everyday expressions.',
        milestoneTitle: 'First 3-Minute Everyday Exchange',
        units: [
          { title: 'Essential Sounds & Rhythm', subtitle: 'Natural cadence and listening cues', kind: 'lesson' as const, mins: 8 },
          { title: 'Greetings & Polite Introductions', subtitle: 'Open conversations with confidence', kind: 'practice' as const, mins: 10 },
          { title: 'Core Survival Phrases', subtitle: 'Asking directions, ordering, and clarifying', kind: 'challenge' as const, mins: 12 },
        ],
      },
      {
        title: 'Real-World Conversations',
        summary: 'Connect ideas smoothly with practical sentence frames and active recall.',
        milestoneTitle: 'Cafe & Transit Roleplay Mastery',
        units: [
          { title: 'Connecting Thoughts Naturally', subtitle: 'Time, preferences, and follow-up questions', kind: 'lesson' as const, mins: 10 },
          { title: 'Listening Under Speed', subtitle: 'Picking out key verbs and intent', kind: 'practice' as const, mins: 12 },
          { title: 'Live Scenario Sprint', subtitle: 'Handle unexpected questions smoothly', kind: 'milestone' as const, mins: 15 },
        ],
      },
      {
        title: 'Fluency & Cultural Nuance',
        summary: 'Sound natural in social settings, storytelling, and subtle idioms.',
        milestoneTitle: 'Conversational Confidence Badge',
        units: [
          { title: 'Expressing Opinions & Stories', subtitle: 'Past events, nuance, and warmth', kind: 'lesson' as const, mins: 12 },
          { title: 'Cultural Register & Idioms', subtitle: 'Casual vs. formal phrasing', kind: 'milestone' as const, mins: 15 },
        ],
      },
    ];
  }

  if (category === 'Programming') {
    return [
      {
        title: 'Core Mental Models & Syntax',
        summary: `Build strong intuition for the core building blocks behind ${title}.`,
        milestoneTitle: 'First Clean Module Shipped',
        units: [
          { title: 'Data Flow & Core Primitives', subtitle: 'How values move and transform', kind: 'lesson' as const, mins: 10 },
          { title: 'Composing Clean Functions', subtitle: 'Predictable inputs, outputs, and boundaries', kind: 'practice' as const, mins: 12 },
          { title: 'Debugging Without Guessing', subtitle: 'Systematic hypothesis and trace skills', kind: 'challenge' as const, mins: 12 },
        ],
      },
      {
        title: 'Architecture & Real Patterns',
        summary: 'Apply modular patterns, state modeling, and resilient error handling.',
        milestoneTitle: 'Production-Ready Mini Project',
        units: [
          { title: 'Modeling State & Edge Cases', subtitle: 'Making invalid states unrepresentable', kind: 'lesson' as const, mins: 12 },
          { title: 'Refactoring Legacy Snippets', subtitle: 'Readability and maintainability drills', kind: 'practice' as const, mins: 14 },
          { title: 'End-to-End Integration Lab', subtitle: 'Wire components and verify behavior', kind: 'milestone' as const, mins: 18 },
        ],
      },
      {
        title: 'Performance & Mastery',
        summary: 'Optimize bottlenecks and build lasting engineering instincts.',
        milestoneTitle: 'Architect Capstone',
        units: [
          { title: 'Profiling & Bottlenecks', subtitle: 'Measure before optimizing', kind: 'lesson' as const, mins: 12 },
          { title: 'Capstone Design Challenge', subtitle: 'Synthesize everything into one solution', kind: 'milestone' as const, mins: 20 },
        ],
      },
    ];
  }

  if (category === 'Creative' || category === 'Practical') {
    return [
      {
        title: 'Tools, Posture & Fundamentals',
        summary: `Establish effortless technique and sensory awareness for ${title}.`,
        milestoneTitle: 'Clean Foundational Technique',
        units: [
          { title: 'Setup & Ergonomic Control', subtitle: 'Build comfort and repeatable mechanics', kind: 'lesson' as const, mins: 8 },
          { title: 'Slow Precision Drills', subtitle: 'Training muscle memory without tension', kind: 'practice' as const, mins: 10 },
          { title: 'Sensory Calibration Check', subtitle: 'Spotting subtle cues early', kind: 'challenge' as const, mins: 12 },
        ],
      },
      {
        title: 'Technique in Motion',
        summary: 'Combine individual skills into expressive, cohesive mini-pieces.',
        milestoneTitle: 'First Complete Piece / Recipe',
        units: [
          { title: 'Rhythm, Timing & Balance', subtitle: 'Coordinating flow from start to finish', kind: 'lesson' as const, mins: 12 },
          { title: 'Guided Creative Studio', subtitle: 'Adapt ratios and variations confidently', kind: 'practice' as const, mins: 15 },
          { title: 'Signature Project Milestone', subtitle: 'Execute a full run end to end', kind: 'milestone' as const, mins: 18 },
        ],
      },
      {
        title: 'Personal Voice & Improvisation',
        summary: 'Move beyond recipes into confident self-expression.',
        milestoneTitle: 'Independent Creator Milestone',
        units: [
          { title: 'Troubleshooting Live Mistakes', subtitle: 'Recover gracefully in real time', kind: 'lesson' as const, mins: 10 },
          { title: 'Original Creation Showcase', subtitle: 'Design and refine your own variation', kind: 'milestone' as const, mins: 20 },
        ],
      },
    ];
  }

  return [
    {
      title: 'First Principles & Vocabulary',
      summary: `Grasp the essential frameworks and vocabulary of ${title}.`,
      milestoneTitle: 'Core Framework Fluency',
      units: [
        { title: 'Key Concepts & Mental Map', subtitle: 'How the big ideas fit together', kind: 'lesson' as const, mins: 10 },
        { title: 'Distinguishing Core Cases', subtitle: 'Spotting nuances and common traps', kind: 'practice' as const, mins: 10 },
        { title: 'Rapid Recall Checkpoint', subtitle: 'Lock in foundational terminology', kind: 'challenge' as const, mins: 12 },
      ],
    },
    {
      title: 'Applied Analysis & Frameworks',
      summary: 'Move from theory into real-world scenarios and case decisions.',
      milestoneTitle: 'Case Study Mastery',
      units: [
        { title: 'Real-World Case Walkthrough', subtitle: 'Applying principles under constraints', kind: 'lesson' as const, mins: 12 },
        { title: 'Trade-off Decision Drills', subtitle: 'Evaluating competing options', kind: 'practice' as const, mins: 14 },
        { title: 'Applied Synthesis Lab', subtitle: 'Solve a multi-step practical scenario', kind: 'milestone' as const, mins: 16 },
      ],
    },
    {
      title: 'Mastery & Synthesis',
      summary: 'Teach back concepts clearly and apply them to novel situations.',
      milestoneTitle: 'Journey Mastery Certificate',
      units: [
        { title: 'Advanced Edge Scenarios', subtitle: 'Handling ambiguity with clarity', kind: 'lesson' as const, mins: 12 },
        { title: 'Final Mastery Challenge', subtitle: 'Demonstrate complete command', kind: 'milestone' as const, mins: 18 },
      ],
    },
  ];
}
