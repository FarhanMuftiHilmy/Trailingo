/**
 * Shared TypeScript definitions for Recall Arena
 */

// ==========================================
// 1. Spaced Repetition (FSRS) Types
// ==========================================

export enum Rating {
  Again = 1,
  Hard = 2,
  Good = 3,
  Easy = 4,
}

export enum State {
  New = 0,
  Learning = 1,
  Review = 2,
  Relearning = 3,
}

export interface FSRSCard {
  due: string; // ISO date string
  stability: number; // Days the memory can remain retrievable
  difficulty: number; // Scale 1 (easiest) to 10 (hardest)
  elapsed_days: number;
  scheduled_days: number;
  reps: number;
  lapses: number;
  state: State;
  last_review?: string; // ISO date string
}

export interface ReviewLog {
  id: string;
  cardId: string;
  deckId: string;
  rating: Rating;
  state: State;
  due: string;
  stability: number;
  difficulty: number;
  elapsed_days: number;
  last_elapsed_days: number;
  scheduled_days: number;
  reviewDate: string;
  damageDealt?: number;
  xpEarned?: number;
}

export interface Flashcard extends FSRSCard {
  id: string;
  deckId: string;
  front: string;
  back: string;
  hint?: string;
  category?: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Deck {
  id: string;
  title: string;
  description: string;
  category: string;
  iconName: string;
  color: string;
  cardsCount: number;
  dueCount: number;
  newCount: number;
  learningCount: number;
  masteredCount: number;
  createdAt: string;
}

// ==========================================
// 2. User & RPG Progression Types
// ==========================================

export type PlayerClass = 'Spellweaver' | 'BladeScholar' | 'Chronoguard' | 'ShadowArchivist';

export interface PlayerStats {
  recallPower: number; // Base attack damage multiplier
  critRate: number; // Chance to critically answer cards (2x damage)
  critMultiplier: number;
  maxHp: number;
  currentHp: number;
  maxMana: number;
  currentMana: number;
  shield: number;
  timeBonusSeconds: number; // Extra time in timed duels
}

export interface User {
  id: string;
  username: string;
  title: string;
  playerClass: PlayerClass;
  level: number;
  currentXp: number;
  nextLevelXp: number;
  gold: number;
  gems: number;
  streakDays: number;
  lastActiveDate: string;
  totalReviews: number;
  bossesDefeated: number;
  pvpWins: number;
  pvpLosses: number;
  arenaRating: number; // ELO rating
  stats: PlayerStats;
  equippedItems: {
    weaponId?: string;
    armorId?: string;
    artifactId?: string;
    relicId?: string;
  };
  inventory: InventoryItem[];
}

// ==========================================
// 3. Inventory & Equipment Types
// ==========================================

export type ItemRarity = 'Common' | 'Uncommon' | 'Rare' | 'Epic' | 'Legendary';
export type ItemType = 'weapon' | 'armor' | 'artifact' | 'potion' | 'relic';

export interface InventoryItem {
  id: string;
  name: string;
  description: string;
  type: ItemType;
  rarity: ItemRarity;
  icon: string;
  statBonus: Partial<PlayerStats>;
  bonusDescription: string;
  goldCost?: number;
  gemCost?: number;
  isEquipped?: boolean;
  quantity?: number;
}

// ==========================================
// 4. Boss Raid & Combat Types
// ==========================================

export type BossElement = 'Void' | 'Chronos' | 'Inferno' | 'Frost' | 'Lightning';

export interface BossSpecialMove {
  name: string;
  description: string;
  cooldownTurns: number;
  damage: number;
  effects: string[]; // e.g. "Time Warp - Shuffles Cards", "Brain Fog - Hides Hint"
}

export interface Boss {
  id: string;
  name: string;
  title: string;
  avatarUrl: string;
  themeColor: string;
  element: BossElement;
  maxHp: number;
  currentHp: number;
  baseAttack: number;
  defense: number;
  enraged: boolean;
  enrageTurn: number;
  phase: number;
  rewardXp: number;
  rewardGold: number;
  lootDropChance: number;
  specialMoves: BossSpecialMove[];
  flavorText: string;
}

export interface CombatLogEntry {
  id: string;
  turn: number;
  timestamp: string;
  source: 'player' | 'boss' | 'opponent' | 'system';
  message: string;
  damage?: number;
  heal?: number;
  isCrit?: boolean;
  type?: 'attack' | 'skill' | 'status' | 'reward';
}

export interface CombatState {
  battleId: string;
  turn: number;
  playerHp: number;
  playerMaxHp: number;
  playerMana: number;
  playerMaxMana: number;
  playerShield: number;
  comboCount: number;
  highestCombo: number;
  boss: Boss;
  isVictory: boolean;
  isDefeat: boolean;
  logs: CombatLogEntry[];
  activeEffects: Array<{
    name: string;
    remainingTurns: number;
    description: string;
  }>;
}

// ==========================================
// 5. 1v1 Arena Duel Types
// ==========================================

export type DuelStatus = 'waiting' | 'active' | 'finished';

export interface DuelOpponent {
  id: string;
  name: string;
  title: string;
  level: number;
  arenaRating: number;
  playerClass: PlayerClass;
  avatar: string;
  currentHp: number;
  maxHp: number;
  score: number;
  isAi: boolean;
}

export interface DuelRound {
  roundNumber: number;
  card: Flashcard;
  timeLimitSeconds: number;
  playerAnswered?: boolean;
  playerGrade?: Rating;
  playerTimeSeconds?: number;
  playerDamage?: number;
  opponentGrade?: Rating;
  opponentTimeSeconds?: number;
  opponentDamage?: number;
}

export interface DuelMatch {
  matchId: string;
  status: DuelStatus;
  player: {
    id: string;
    name: string;
    currentHp: number;
    maxHp: number;
    score: number;
  };
  opponent: DuelOpponent;
  currentRound: number;
  totalRounds: number;
  rounds: DuelRound[];
  winnerId?: string;
  rewardXp?: number;
  rewardRatingDelta?: number;
}
