export type NavDestination =
  | 'home'
  | 'explore'
  | 'create'
  | 'progress'
  | 'profile';

export type LearningCategory =
  | 'Languages'
  | 'Programming'
  | 'Academic'
  | 'Professional'
  | 'Creative'
  | 'Practical';

export type JourneyAccent =
  | 'cobalt'
  | 'emerald'
  | 'amber'
  | 'violet'
  | 'rose'
  | 'teal';

export type DifficultyLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type UnitStatus = 'completed' | 'in_progress' | 'available' | 'locked';

export type UnitKind = 'lesson' | 'practice' | 'milestone' | 'challenge';

export type ActivityType = 'explanation' | 'flashcard' | 'quiz' | 'exercise';

export interface ExplanationSection {
  heading: string;
  body: string;
  example?: string;
  keyTakeaway?: string;
}

export interface ExplanationActivity {
  id: string;
  type: 'explanation';
  title: string;
  subtitle: string;
  sections: ExplanationSection[];
}

export interface FlashcardItem {
  id: string;
  front: string;
  back: string;
  hint?: string;
  subtext?: string;
}

export interface FlashcardActivity {
  id: string;
  type: 'flashcard';
  title: string;
  instruction: string;
  cards: FlashcardItem[];
}

export interface QuizActivity {
  id: string;
  type: 'quiz';
  title: string;
  question: string;
  context?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface ExerciseActivity {
  id: string;
  type: 'exercise';
  title: string;
  instruction: string;
  mode: 'sequence' | 'checklist';
  scenario: string;
  // For 'sequence' mode: user clicks tokens in order
  tokens?: string[];
  correctSequence?: string[];
  // For 'checklist' mode: practical action items + sample solution
  steps?: string[];
  sampleSolution: string;
  hint: string;
}

export type LearningActivity =
  | ExplanationActivity
  | FlashcardActivity
  | QuizActivity
  | ExerciseActivity;

export interface LearningUnit {
  id: string;
  title: string;
  subtitle: string;
  estimatedMinutes: number;
  xpReward: number;
  kind: UnitKind;
  status: UnitStatus;
  activities: LearningActivity[];
}

export interface JourneyModule {
  id: string;
  index: number;
  title: string;
  summary: string;
  accent: JourneyAccent;
  milestoneTitle: string;
  units: LearningUnit[];
}

export interface LearningJourney {
  id: string;
  title: string;
  goalStatement: string;
  category: LearningCategory;
  difficulty: DifficultyLevel;
  estimatedWeeks: number;
  dailyMinutes: number;
  coverImage?: string;
  accent: JourneyAccent;
  enrolled: boolean;
  isCustom?: boolean;
  createdAt: string;
  lastStudiedAt?: string;
  modules: JourneyModule[];
}

export interface DailyMission {
  id: string;
  title: string;
  description: string;
  current: number;
  target: number;
  xpReward: number;
  kind: 'xp' | 'units' | 'exercises' | 'streak';
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  category: 'Consistency' | 'Mastery' | 'Exploration' | 'Craft';
  unlocked: boolean;
  unlockedAt?: string;
  progress: number;
  target: number;
}

export interface LearningPreferences {
  dailyXpGoal: 30 | 50 | 100 | 150;
  dailyMinutesTarget: 10 | 15 | 30 | 45;
  learningPace: 'Relaxed' | 'Balanced' | 'Intensive';
  preferredFocus: 'Mixed' | 'Hands-on' | 'Visual & Conceptual' | 'Rapid Recall';
  soundEffects: boolean;
  reminderEnabled: boolean;
  reminderTime: string;
  autoShowHints: boolean;
}

export interface UserProfile {
  name: string;
  handle: string;
  email: string;
  tagline: string;
  avatarInitials: string;
  totalXp: number;
  streakDays: number;
  longestStreak: number;
  dailyXpEarned: number;
  unitsCompletedTotal: number;
  exercisesCompletedTotal: number;
  minutesLearnedTotal: number;
  activeDates: string[]; // YYYY-MM-DD
  dailyXpHistory: Record<string, number>;
  preferences: LearningPreferences;
}

export interface PlatformState {
  user: UserProfile;
  journeys: LearningJourney[];
  missions: DailyMission[];
  achievements: Achievement[];
  activeJourneyId: string;
}

export interface SessionCompletionResult {
  journeyId: string;
  unitId: string;
  xpEarned: number;
  accuracyPercent: number;
  minutesSpent: number;
  exercisesCompleted: number;
}
