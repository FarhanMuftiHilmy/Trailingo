import {
  User,
  Deck,
  Flashcard,
  Boss,
  CombatState,
  Rating,
  InventoryItem,
  DuelMatch,
  ReviewLog,
} from '@repo/types';

const API_BASE = '/api';

export async function fetchHealth(): Promise<{ status: string; service: string }> {
  const res = await fetch(`${API_BASE}/health`);
  return res.json();
}

export async function fetchProfile(): Promise<User> {
  const res = await fetch(`${API_BASE}/profile`);
  return res.json();
}

export async function resetProfileStats(): Promise<{ success: boolean; user: User }> {
  const res = await fetch(`${API_BASE}/profile/reset`, { method: 'POST' });
  return res.json();
}

export async function fetchDecks(): Promise<Deck[]> {
  const res = await fetch(`${API_BASE}/decks`);
  return res.json();
}

export async function createDeck(data: Partial<Deck>): Promise<Deck> {
  const res = await fetch(`${API_BASE}/decks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function fetchDeckCards(deckId: string): Promise<Flashcard[]> {
  const res = await fetch(`${API_BASE}/decks/${deckId}/cards`);
  return res.json();
}

export async function addCardToDeck(
  deckId: string,
  cardData: { front: string; back: string; hint?: string; tags?: string[]; category?: string }
): Promise<Flashcard> {
  const res = await fetch(`${API_BASE}/decks/${deckId}/cards`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(cardData),
  });
  return res.json();
}

export async function deleteCardFromDeck(deckId: string, cardId: string): Promise<{ success: boolean }> {
  const res = await fetch(`${API_BASE}/decks/${deckId}/cards/${cardId}`, {
    method: 'DELETE',
  });
  return res.json();
}

export async function submitFSRSReview(
  cardId: string,
  deckId: string,
  rating: Rating,
  isBossBattle?: boolean
): Promise<{
  success: boolean;
  card: Flashcard;
  log: ReviewLog;
  rewards: {
    damageDealt: number;
    isCrit: boolean;
    xpGained: number;
    goldGained: number;
    leveledUp: boolean;
    newLevel: number;
  };
  nextIntervals: Record<Rating, string>;
  user: User;
}> {
  const res = await fetch(`${API_BASE}/review/submit`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ cardId, deckId, rating, isBossBattle }),
  });
  return res.json();
}

export async function fetchActiveBoss(): Promise<CombatState> {
  const res = await fetch(`${API_BASE}/boss/active`);
  return res.json();
}

export async function castBossSkill(
  skillType: 'recall_strike' | 'chrono_burst' | 'aegis_shield' | 'heal_potion'
): Promise<CombatState> {
  const res = await fetch(`${API_BASE}/boss/attack`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ skillType }),
  });
  return res.json();
}

export async function resetBossRaid(): Promise<CombatState> {
  const res = await fetch(`${API_BASE}/boss/reset`, { method: 'POST' });
  return res.json();
}

export async function queueDuelMatch(): Promise<DuelMatch> {
  const res = await fetch(`${API_BASE}/duel/queue`, { method: 'POST' });
  return res.json();
}

export async function equipItem(itemId: string): Promise<{ success: boolean; equippedItems: any; inventory: InventoryItem[] }> {
  const res = await fetch(`${API_BASE}/inventory/equip`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ itemId }),
  });
  return res.json();
}

export async function buyShopItem(item: InventoryItem): Promise<{ success: boolean; gold: number; inventory: InventoryItem[] }> {
  const res = await fetch(`${API_BASE}/inventory/buy`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ item }),
  });
  return res.json();
}
