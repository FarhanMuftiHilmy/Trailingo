import express, { Request, Response, Router } from 'express';
import cors from 'cors';
import {
  User,
  Flashcard,
  Deck,
  Boss,
  CombatState,
  Rating,
  State,
  InventoryItem,
  DuelMatch,
  CombatLogEntry,
} from '@repo/types';
import { fsrs } from '@repo/fsrs';

export function createApiRouter(): Router {
  const router = express.Router();

  // Middleware
  router.use(cors({ origin: true, credentials: true }));
  router.use(express.json());

  // In-memory state store (seeds initial mock-persisted data for Recall Arena)
  let user: User = {
    id: 'user_scholar_1',
    username: 'Archmage Vance',
    title: 'Grand Chronomancer',
    playerClass: 'Spellweaver',
    level: 14,
    currentXp: 1840,
    nextLevelXp: 2500,
    gold: 1450,
    gems: 32,
    streakDays: 9,
    lastActiveDate: new Date().toISOString().split('T')[0],
    totalReviews: 342,
    bossesDefeated: 7,
    pvpWins: 24,
    pvpLosses: 6,
    arenaRating: 1485,
    stats: {
      recallPower: 125,
      critRate: 0.28,
      critMultiplier: 2.2,
      maxHp: 550,
      currentHp: 550,
      maxMana: 300,
      currentMana: 300,
      shield: 40,
      timeBonusSeconds: 4,
    },
    equippedItems: {
      weaponId: 'item_starlight_staff',
      armorId: 'item_aegis_tome_robe',
      artifactId: 'item_fsrs_chronometer',
      relicId: 'item_mnemonic_prism',
    },
    inventory: [
      {
        id: 'item_starlight_staff',
        name: 'Staff of Accelerated Recall',
        description: 'Focuses mnemonic energy. Boosts Recall Power by +35.',
        type: 'weapon',
        rarity: 'Epic',
        icon: 'Wand2',
        statBonus: { recallPower: 35, critMultiplier: 0.3 },
        bonusDescription: '+35 Recall Power, +30% Crit Damage',
        isEquipped: true,
      },
      {
        id: 'item_aegis_tome_robe',
        name: 'Robe of Spaced Memory',
        description: 'Woven with threads of retention. Grants +120 Max HP and +30 Shield.',
        type: 'armor',
        rarity: 'Rare',
        icon: 'ShieldAlert',
        statBonus: { maxHp: 120, shield: 30 },
        bonusDescription: '+120 HP, +30 Starting Shield',
        isEquipped: true,
      },
      {
        id: 'item_fsrs_chronometer',
        name: 'FSRS Chronometer v5',
        description: 'Optimizes forgetting curves. Grants +15% Critical Recall rate.',
        type: 'artifact',
        rarity: 'Legendary',
        icon: 'Hourglass',
        statBonus: { critRate: 0.15 },
        bonusDescription: '+15% Crit Rate on Good/Easy recall',
        isEquipped: true,
      },
      {
        id: 'item_mnemonic_prism',
        name: 'Prism of Total Recall',
        description: 'Refracts spaced neural pathways. Adds +3s timer buffer in 1v1 duels.',
        type: 'relic',
        rarity: 'Rare',
        icon: 'Sparkles',
        statBonus: { timeBonusSeconds: 3 },
        bonusDescription: '+3s 1v1 Duel timer extension',
        isEquipped: true,
      },
      {
        id: 'item_requiem_viol',
        name: 'Requiem Viol of Desolate Memories',
        description: 'An ancient hand-carved bowed instrument resonating with melancholy and sorrowful resolve. Synthesizes dramatic cello compositions.',
        type: 'relic',
        rarity: 'Legendary',
        icon: 'Music',
        statBonus: { recallPower: 45, critRate: 0.15 },
        bonusDescription: '+45 Recall Power, +15% Melancholy Focus',
        goldCost: 850,
        isEquipped: false,
      },
      {
        id: 'item_elixir_mana',
        name: 'Elixir of Mindflow',
        description: 'Restores 100 Mana in boss battles immediately.',
        type: 'potion',
        rarity: 'Uncommon',
        icon: 'FlaskConical',
        statBonus: { currentMana: 100 },
        bonusDescription: 'Restores 100 Mana',
        quantity: 5,
        goldCost: 80,
        isEquipped: false,
      },
      {
        id: 'item_elixir_vitality',
        name: 'Hyper-Retention Tonic',
        description: 'Restores 200 HP during severe boss raids.',
        type: 'potion',
        rarity: 'Uncommon',
        icon: 'HeartPulse',
        statBonus: { currentHp: 200 },
        bonusDescription: 'Heals 200 HP',
        quantity: 3,
        goldCost: 120,
        isEquipped: false,
      },
    ],
  };

  let decks: Deck[] = [
    {
      id: 'deck_systems',
      title: 'Distributed Systems & Architecture',
      description: 'CAP Theorem, Raft Consensus, Cache Invalidation, and High-Throughput Pipelines.',
      category: 'Computer Science',
      iconName: 'Cpu',
      color: 'from-blue-600 to-indigo-600',
      cardsCount: 6,
      dueCount: 4,
      newCount: 1,
      learningCount: 1,
      masteredCount: 4,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'deck_algorithms',
      title: 'Algorithms & LeetCode Patterns',
      description: 'Dynamic Programming, Graph Traversals, Monotonic Stacks, and Tree Decompositions.',
      category: 'Engineering',
      iconName: 'Binary',
      color: 'from-amber-600 to-red-600',
      cardsCount: 5,
      dueCount: 3,
      newCount: 1,
      learningCount: 1,
      masteredCount: 3,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'deck_medical',
      title: 'Neuroscience & Memory Mechanisms',
      description: 'Hippocampal Long-Term Potentiation, Synaptic Plasticity, and Neurotransmitters.',
      category: 'Science',
      iconName: 'BrainCircuit',
      color: 'from-emerald-600 to-teal-600',
      cardsCount: 5,
      dueCount: 2,
      newCount: 0,
      learningCount: 1,
      masteredCount: 4,
      createdAt: new Date().toISOString(),
    },
  ];

  let flashcards: Record<string, Flashcard[]> = {
    deck_systems: [
      {
        id: 'card_sys_1',
        deckId: 'deck_systems',
        front: 'What does the CAP Theorem state for distributed data stores?',
        back: 'A distributed system can guarantee at most two out of three: Consistency (every read receives most recent write), Availability (every request receives a non-error response), and Partition Tolerance (system continues to operate despite dropped messages).',
        hint: 'Trade-offs during network partitions (P is mandatory in real networks).',
        category: 'Distributed Systems',
        tags: ['Architecture', 'CAP', 'Databases'],
        due: new Date(Date.now() - 3600000).toISOString(),
        stability: 3.2,
        difficulty: 4.8,
        elapsed_days: 3,
        scheduled_days: 3,
        reps: 4,
        lapses: 0,
        state: State.Review,
        last_review: new Date(Date.now() - 3 * 86400000).toISOString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: 'card_sys_2',
        deckId: 'deck_systems',
        front: 'Explain the Raft Consensus leader election mechanism and split-vote resolution.',
        back: 'Nodes begin as Followers. When election timer expires (randomized 150-300ms), a node increments term, becomes Candidate, votes for itself, and requests votes. Split votes are avoided via randomized election timeouts so one candidate timeouts and wins majority first.',
        hint: 'Randomized timers prevent perpetual split ties.',
        tags: ['Consensus', 'Raft', 'Reliability'],
        due: new Date(Date.now() - 10000).toISOString(),
        stability: 2.1,
        difficulty: 6.2,
        elapsed_days: 2,
        scheduled_days: 2,
        reps: 3,
        lapses: 1,
        state: State.Review,
        last_review: new Date(Date.now() - 2 * 86400000).toISOString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: 'card_sys_3',
        deckId: 'deck_systems',
        front: 'What is the "Thundering Herd" (Cache Stampede) problem and how is it mitigated?',
        back: 'When a popular cache key expires, thousands of concurrent requests miss cache simultaneously and hit the DB at once. Mitigations include: Mutex locks (single flight / cache stampede lock), probabilistic early expiration (XFetch algorithm), or background revalidation.',
        hint: 'Think about mutex locks or probabilistic early renewal.',
        tags: ['Caching', 'Performance', 'Redis'],
        due: new Date(Date.now() - 50000).toISOString(),
        stability: 4.5,
        difficulty: 5.0,
        elapsed_days: 4,
        scheduled_days: 4,
        reps: 5,
        lapses: 0,
        state: State.Review,
        last_review: new Date(Date.now() - 4 * 86400000).toISOString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: 'card_sys_4',
        deckId: 'deck_systems',
        front: 'Difference between At-least-once, At-most-once, and Exactly-once message delivery.',
        back: '• At-most-once: messages never duplicated, but may be lost.\n• At-least-once: messages never lost, but may be delivered multiple times (requires idempotent consumers).\n• Exactly-once: effectively processed exactly once using two-phase commits or transactional idempotency IDs.',
        hint: 'Consider idempotency and message loss risks.',
        tags: ['Messaging', 'Kafka', 'Queues'],
        due: new Date(Date.now() + 86400000).toISOString(),
        stability: 6.8,
        difficulty: 3.5,
        elapsed_days: 5,
        scheduled_days: 7,
        reps: 6,
        lapses: 0,
        state: State.Review,
        last_review: new Date().toISOString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: 'card_sys_5',
        deckId: 'deck_systems',
        front: 'What is Consistent Hashing and why is it superior to `hash(key) % N`?',
        back: 'Consistent hashing maps both servers and keys onto a virtual ring (circle of hash values). When a server node is added or removed, only K/N keys need remapping on average, whereas standard modulo rehashing remaps almost 100% of all keys.',
        hint: 'Virtual hash ring and minimum key redistribution.',
        tags: ['Scalability', 'Hashing', 'Distributed'],
        due: new Date().toISOString(),
        stability: 1.0,
        difficulty: 5.5,
        elapsed_days: 0,
        scheduled_days: 0,
        reps: 1,
        lapses: 0,
        state: State.Learning,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: 'card_sys_6',
        deckId: 'deck_systems',
        front: 'What is a Vector Clock and what fundamental problem does it solve?',
        back: 'A vector clock is an array of logical timestamps maintained across all nodes to capture causal relationships between events in a distributed system, allowing detection of concurrent updates and merge conflicts.',
        hint: 'Causality tracking across independent nodes.',
        tags: ['Distributed', 'Clocks', 'Causality'],
        due: new Date().toISOString(),
        stability: 0,
        difficulty: 0,
        elapsed_days: 0,
        scheduled_days: 0,
        reps: 0,
        lapses: 0,
        state: State.New,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    ],
    deck_algorithms: [
      {
        id: 'card_algo_1',
        deckId: 'deck_algorithms',
        front: 'When should you use a Monotonic Decreasing Stack?',
        back: 'To find the "Next Greater Element" in O(N) time. The stack maintains elements in strictly decreasing order; whenever an incoming element is larger than the stack top, the top is popped and resolved.',
        hint: 'Next greater element / Stock span / Daily temperatures.',
        tags: ['Stack', 'O(N)', 'Algorithms'],
        due: new Date(Date.now() - 20000).toISOString(),
        stability: 2.8,
        difficulty: 5.2,
        elapsed_days: 2,
        scheduled_days: 3,
        reps: 3,
        lapses: 0,
        state: State.Review,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: 'card_algo_2',
        deckId: 'deck_algorithms',
        front: 'What is Dijkstra’s Algorithm time complexity with a Binary Min-Heap vs Fibonacci Heap?',
        back: '• Binary Min-Heap: O((V + E) log V) or O(E log V)\n• Fibonacci Heap: O(E + V log V), due to O(1) amortized decrease-key operations.',
        hint: 'Logarithmic decrease-key in binary vs amortized constant in Fibonacci.',
        tags: ['Graphs', 'ShortestPath', 'Complexity'],
        due: new Date().toISOString(),
        stability: 1.2,
        difficulty: 6.8,
        elapsed_days: 1,
        scheduled_days: 1,
        reps: 2,
        lapses: 1,
        state: State.Learning,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: 'card_algo_3',
        deckId: 'deck_algorithms',
        front: 'Explain the Floyd-Warshall all-pairs shortest path dynamic programming recurrence.',
        back: 'dp[i][j] = min(dp[i][j], dp[i][k] + dp[k][j]) for every intermediate node k from 1 to V. Runs in O(V³) time and handles negative edge weights provided there are no negative cycles.',
        hint: 'Three nested loops over intermediate node k.',
        tags: ['DP', 'Graphs', 'AllPairs'],
        due: new Date().toISOString(),
        stability: 0,
        difficulty: 0,
        elapsed_days: 0,
        scheduled_days: 0,
        reps: 0,
        lapses: 0,
        state: State.New,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    ],
    deck_medical: [
      {
        id: 'card_med_1',
        deckId: 'deck_medical',
        front: 'What is Long-Term Potentiation (LTP) and which receptor is the primary trigger?',
        back: 'LTP is a persistent strengthening of synapses based on recent patterns of activity. The NMDA glutamate receptor acts as a molecular coincidence detector, requiring both glutamate binding and membrane depolarization to expel the Mg²⁺ ion plug.',
        hint: 'NMDA receptor and Magnesium (Mg2+) block release.',
        tags: ['Neuroscience', 'LTP', 'Memory'],
        due: new Date(Date.now() - 100000).toISOString(),
        stability: 5.4,
        difficulty: 4.1,
        elapsed_days: 5,
        scheduled_days: 6,
        reps: 4,
        lapses: 0,
        state: State.Review,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: 'card_med_2',
        deckId: 'deck_medical',
        front: 'What is the role of the Hippocampus in Memory Consolidation?',
        back: 'The hippocampus temporarily binds distributed neocortical representations of episodic memories. Through Sharp-Wave Ripples during slow-wave sleep, memories are iteratively replayed and transferred to the neocortex for long-term storage.',
        hint: 'Short-term binding to permanent neocortical storage.',
        tags: ['Brain', 'Hippocampus', 'Sleep'],
        due: new Date().toISOString(),
        stability: 2.0,
        difficulty: 3.5,
        elapsed_days: 1,
        scheduled_days: 2,
        reps: 2,
        lapses: 0,
        state: State.Review,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    ],
  };

  // Active Boss Raid State
  let activeBoss: Boss = {
    id: 'boss_chronos',
    name: 'Chronos, The Memory Devourer',
    title: 'Ancient Entity of Oblivion',
    avatarUrl: 'Hourglass',
    themeColor: 'purple',
    element: 'Chronos',
    maxHp: 3200,
    currentHp: 2150,
    baseAttack: 48,
    defense: 15,
    enraged: false,
    enrageTurn: 8,
    phase: 1,
    rewardXp: 850,
    rewardGold: 450,
    lootDropChance: 0.85,
    flavorText: 'An eldritch titan that feeds upon forgotten memories and decaying neural pathways.',
    specialMoves: [
      {
        name: 'Temporal Amnesia',
        description: 'Blasts player for 75 Chrono damage and reduces recall damage by 15% next turn.',
        cooldownTurns: 3,
        damage: 75,
        effects: ['Amnesia'],
      },
      {
        name: 'Forgetting Curve Collapse',
        description: 'Channel massive dark entropy dealing 110 unblockable damage.',
        cooldownTurns: 5,
        damage: 110,
        effects: ['Collapse'],
      },
    ],
  };

  let combatState: CombatState = {
    battleId: 'battle_' + Date.now(),
    turn: 3,
    playerHp: 480,
    playerMaxHp: 550,
    playerMana: 210,
    playerMaxMana: 300,
    playerShield: 30,
    comboCount: 4,
    highestCombo: 6,
    boss: activeBoss,
    isVictory: false,
    isDefeat: false,
    logs: [
      {
        id: 'log_1',
        turn: 1,
        timestamp: new Date().toLocaleTimeString(),
        source: 'player',
        message: 'Archmage Vance channeled [Recall Strike]! Dealt 185 Arcane damage.',
        damage: 185,
        isCrit: false,
        type: 'attack',
      },
      {
        id: 'log_2',
        turn: 1,
        timestamp: new Date().toLocaleTimeString(),
        source: 'boss',
        message: 'Chronos whipped Temporal Tendrils! Player took 42 damage (12 absorbed by Shield).',
        damage: 42,
        type: 'attack',
      },
      {
        id: 'log_3',
        turn: 2,
        timestamp: new Date().toLocaleTimeString(),
        source: 'player',
        message: 'CRITICAL RECALL! Perfect FSRS accuracy triggered [Memory Blast] for 390 damage!',
        damage: 390,
        isCrit: true,
        type: 'attack',
      },
    ],
    activeEffects: [],
  };

  // ==========================================
  // API Routes
  // ==========================================

  // Healthcheck & Stats
  router.get('/health', (req: Request, res: Response) => {
    res.json({
      status: 'ok',
      service: 'Recall Arena API',
      version: '1.0.0',
      timestamp: new Date().toISOString(),
      uptimeSeconds: Math.floor(process.uptime()),
    });
  });

  router.get('/status', (req: Request, res: Response) => {
    const totalCards = Object.values(flashcards).reduce((acc, c) => acc + c.length, 0);
    res.json({
      status: 'online',
      activeDecks: decks.length,
      totalCards,
      activeBoss: activeBoss.name,
      bossHpPercentage: Math.round((activeBoss.currentHp / activeBoss.maxHp) * 100),
      arenaQueueActive: true,
    });
  });

  // User Profile
  router.get('/profile', (req: Request, res: Response) => {
    res.json(user);
  });

  router.post('/profile/reset', (req: Request, res: Response) => {
    user.stats.currentHp = user.stats.maxHp;
    user.stats.currentMana = user.stats.maxMana;
    res.json({ success: true, user });
  });

  // Decks
  router.get('/decks', (req: Request, res: Response) => {
    const now = new Date();
    // Update due counts dynamically
    const computedDecks = decks.map((deck) => {
      const cards = flashcards[deck.id] || [];
      const dueCount = cards.filter((c) => new Date(c.due) <= now).length;
      const newCount = cards.filter((c) => c.state === State.New).length;
      const learningCount = cards.filter(
        (c) => c.state === State.Learning || c.state === State.Relearning
      ).length;
      const masteredCount = cards.filter((c) => c.state === State.Review && c.stability > 10).length;

      return {
        ...deck,
        cardsCount: cards.length,
        dueCount,
        newCount,
        learningCount,
        masteredCount,
      };
    });

    res.json(computedDecks);
  });

  router.post('/decks', (req: Request, res: Response) => {
    const { title, description, category, iconName, color } = req.body;
    if (!title) {
      res.status(400).json({ error: 'Deck title is required' });
      return;
    }
    const newDeck: Deck = {
      id: 'deck_' + Date.now(),
      title,
      description: description || 'Custom spaced repetition deck',
      category: category || 'General',
      iconName: iconName || 'BookOpen',
      color: color || 'from-violet-600 to-fuchsia-600',
      cardsCount: 0,
      dueCount: 0,
      newCount: 0,
      learningCount: 0,
      masteredCount: 0,
      createdAt: new Date().toISOString(),
    };
    decks.push(newDeck);
    flashcards[newDeck.id] = [];
    res.json(newDeck);
  });

  // Flashcards
  router.get('/decks/:id/cards', (req: Request, res: Response) => {
    const { id } = req.params;
    const cards = flashcards[id] || [];
    res.json(cards);
  });

  router.post('/decks/:id/cards', (req: Request, res: Response) => {
    const { id } = req.params;
    const { front, back, hint, tags, category } = req.body;

    if (!front || !back) {
      res.status(400).json({ error: 'Front and Back content are required' });
      return;
    }

    const newCard: Flashcard = {
      id: 'card_' + Date.now(),
      deckId: id,
      front,
      back,
      hint: hint || '',
      category: category || 'Default',
      tags: tags || ['Recall'],
      ...fsrs.createEmptyCard(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    if (!flashcards[id]) {
      flashcards[id] = [];
    }
    flashcards[id].push(newCard);
    res.json(newCard);
  });

  router.delete('/decks/:deckId/cards/:cardId', (req: Request, res: Response) => {
    const { deckId, cardId } = req.params;
    if (flashcards[deckId]) {
      flashcards[deckId] = flashcards[deckId].filter((c) => c.id !== cardId);
    }
    res.json({ success: true });
  });

  // FSRS Review Submission
  router.post('/review/submit', (req: Request, res: Response) => {
    const { cardId, deckId, rating, isBossBattle } = req.body as {
      cardId: string;
      deckId: string;
      rating: Rating;
      isBossBattle?: boolean;
    };

    const cardsInDeck = flashcards[deckId];
    if (!cardsInDeck) {
      res.status(404).json({ error: 'Deck not found' });
      return;
    }

    const cardIndex = cardsInDeck.findIndex((c) => c.id === cardId);
    if (cardIndex === -1) {
      res.status(404).json({ error: 'Card not found' });
      return;
    }

    const currentCard = cardsInDeck[cardIndex];
    const { card: updatedCard, log } = fsrs.review(
      currentCard,
      rating,
      new Date(),
      cardId,
      deckId
    );

    // Update in-memory card
    cardsInDeck[cardIndex] = {
      ...currentCard,
      ...updatedCard,
      updatedAt: new Date().toISOString(),
    };

    // Calculate RPG rewards and damage
    const isCrit = Math.random() < user.stats.critRate && (rating === Rating.Good || rating === Rating.Easy);
    let baseDamage = user.stats.recallPower;

    if (rating === Rating.Easy) baseDamage = Math.round(baseDamage * 1.5);
    else if (rating === Rating.Good) baseDamage = Math.round(baseDamage * 1.2);
    else if (rating === Rating.Hard) baseDamage = Math.round(baseDamage * 0.7);
    else baseDamage = 0; // Again = missed recall

    const finalDamage = isCrit ? Math.round(baseDamage * user.stats.critMultiplier) : baseDamage;

    // Calculate XP and Gold
    let xpGained = rating >= Rating.Good ? 25 : rating === Rating.Hard ? 15 : 5;
    if (isCrit) xpGained += 15;
    let goldGained = rating >= Rating.Good ? 8 : 2;

    user.totalReviews += 1;
    user.currentXp += xpGained;
    user.gold += goldGained;

    // Level up check
    let leveledUp = false;
    if (user.currentXp >= user.nextLevelXp) {
      user.level += 1;
      user.currentXp -= user.nextLevelXp;
      user.nextLevelXp = Math.round(user.nextLevelXp * 1.35);
      user.stats.maxHp += 30;
      user.stats.currentHp = user.stats.maxHp;
      user.stats.maxMana += 20;
      user.stats.currentMana = user.stats.maxMana;
      user.stats.recallPower += 8;
      user.gems += 5;
      leveledUp = true;
    }

    // Interval previews for next reviews
    const nextIntervals = fsrs.previewNextIntervals(updatedCard);

    res.json({
      success: true,
      card: cardsInDeck[cardIndex],
      log,
      rewards: {
        damageDealt: finalDamage,
        isCrit,
        xpGained,
        goldGained,
        leveledUp,
        newLevel: user.level,
      },
      nextIntervals,
      user,
    });
  });

  // Boss Raid Routes
  router.get('/boss/active', (req: Request, res: Response) => {
    res.json(combatState);
  });

  router.post('/boss/attack', (req: Request, res: Response) => {
    const { skillType } = req.body as {
      skillType: 'recall_strike' | 'chrono_burst' | 'aegis_shield' | 'heal_potion';
    };

    if (combatState.boss.currentHp <= 0 || combatState.playerHp <= 0) {
      res.json(combatState);
      return;
    }

    combatState.turn += 1;
    const isCrit = Math.random() < user.stats.critRate;
    let damage = 0;
    let logMessage = '';

    if (skillType === 'recall_strike') {
      damage = Math.round(user.stats.recallPower * (isCrit ? user.stats.critMultiplier : 1.0));
      combatState.comboCount += 1;
      combatState.playerMana = Math.min(combatState.playerMaxMana, combatState.playerMana + 15);
      logMessage = `${user.username} unleashed [Recall Strike] for ${damage} damage!${isCrit ? ' 💥 CRITICAL HIT!' : ''}`;
    } else if (skillType === 'chrono_burst') {
      if (combatState.playerMana < 60) {
        res.status(400).json({ error: 'Not enough Mana' });
        return;
      }
      combatState.playerMana -= 60;
      damage = Math.round(user.stats.recallPower * 2.6 * (isCrit ? user.stats.critMultiplier : 1.0));
      combatState.comboCount += 2;
      logMessage = `${user.username} cast [Chrono Burst] tearing spacetime for ${damage} Arcane damage!`;
    } else if (skillType === 'aegis_shield') {
      if (combatState.playerMana < 40) {
        res.status(400).json({ error: 'Not enough Mana' });
        return;
      }
      combatState.playerMana -= 40;
      combatState.playerShield += 90;
      logMessage = `${user.username} erected [Aegis of Spaced Memory] (+90 Shield)!`;
    } else if (skillType === 'heal_potion') {
      const potion = user.inventory.find((i) => i.id === 'item_elixir_vitality');
      if (!potion || (potion.quantity || 0) <= 0) {
        res.status(400).json({ error: 'No healing potions remaining' });
        return;
      }
      potion.quantity = (potion.quantity || 1) - 1;
      combatState.playerHp = Math.min(combatState.playerMaxHp, combatState.playerHp + 200);
      logMessage = `${user.username} drank Hyper-Retention Tonic (+200 HP)!`;
    }

    // Apply damage to Boss
    if (damage > 0) {
      combatState.boss.currentHp = Math.max(0, combatState.boss.currentHp - damage);
    }

    combatState.logs.unshift({
      id: 'log_' + Date.now(),
      turn: combatState.turn,
      timestamp: new Date().toLocaleTimeString(),
      source: 'player',
      message: logMessage,
      damage: damage > 0 ? damage : undefined,
      isCrit,
      type: skillType === 'aegis_shield' ? 'skill' : 'attack',
    });

    // Check Boss Defeat
    if (combatState.boss.currentHp <= 0) {
      combatState.isVictory = true;
      user.bossesDefeated += 1;
      user.gold += combatState.boss.rewardGold;
      user.currentXp += combatState.boss.rewardXp;
      combatState.logs.unshift({
        id: 'log_vic_' + Date.now(),
        turn: combatState.turn,
        timestamp: new Date().toLocaleTimeString(),
        source: 'system',
        message: `🏆 VICTORY! ${combatState.boss.name} was vanquished! Gained +${combatState.boss.rewardXp} XP and +${combatState.boss.rewardGold} Gold.`,
        type: 'reward',
      });
      res.json(combatState);
      return;
    }

    // Boss retaliates
    const bossMove = combatState.boss.specialMoves[combatState.turn % combatState.boss.specialMoves.length];
    let bossDamage = Math.max(10, bossMove.damage - 5);

    // Apply shield absorption
    if (combatState.playerShield > 0) {
      if (combatState.playerShield >= bossDamage) {
        combatState.playerShield -= bossDamage;
        bossDamage = 0;
      } else {
        bossDamage -= combatState.playerShield;
        combatState.playerShield = 0;
      }
    }

    if (bossDamage > 0) {
      combatState.playerHp = Math.max(0, combatState.playerHp - bossDamage);
    }

    combatState.logs.unshift({
      id: 'log_boss_' + Date.now(),
      turn: combatState.turn,
      timestamp: new Date().toLocaleTimeString(),
      source: 'boss',
      message: `${combatState.boss.name} cast [${bossMove.name}]! Dealt ${bossMove.damage} damage.`,
      damage: bossMove.damage,
      type: 'attack',
    });

    if (combatState.playerHp <= 0) {
      combatState.isDefeat = true;
      combatState.logs.unshift({
        id: 'log_def_' + Date.now(),
        turn: combatState.turn,
        timestamp: new Date().toLocaleTimeString(),
        source: 'system',
        message: `💀 DEFEAT! Player's mental retention collapsed under Chronos' power.`,
        type: 'status',
      });
    }

    res.json(combatState);
  });

  router.post('/boss/reset', (req: Request, res: Response) => {
    activeBoss.currentHp = activeBoss.maxHp;
    combatState = {
      battleId: 'battle_' + Date.now(),
      turn: 1,
      playerHp: user.stats.maxHp,
      playerMaxHp: user.stats.maxHp,
      playerMana: user.stats.maxMana,
      playerMaxMana: user.stats.maxMana,
      playerShield: user.stats.shield,
      comboCount: 0,
      highestCombo: 0,
      boss: activeBoss,
      isVictory: false,
      isDefeat: false,
      logs: [
        {
          id: 'log_init',
          turn: 1,
          timestamp: new Date().toLocaleTimeString(),
          source: 'system',
          message: '⚔️ Raid encounter initialized! Answer cards to charge your spells.',
          type: 'status',
        },
      ],
      activeEffects: [],
    };
    res.json(combatState);
  });

  // 1v1 Arena Duels
  router.post('/duel/queue', (req: Request, res: Response) => {
    // Generate AI match or live duel
    const opponents = [
      {
        id: 'opp_1',
        name: 'Scholar Evelyn',
        title: 'Memory Grandmaster',
        level: 15,
        arenaRating: 1520,
        playerClass: 'Spellweaver' as const,
        avatar: 'Wand2',
        currentHp: 520,
        maxHp: 520,
        score: 0,
        isAi: true,
      },
      {
        id: 'opp_2',
        name: 'Blade-Scholar Kael',
        title: 'FSRS Duelist',
        level: 13,
        arenaRating: 1440,
        playerClass: 'BladeScholar' as const,
        avatar: 'Swords',
        currentHp: 580,
        maxHp: 580,
        score: 0,
        isAi: true,
      },
    ];

    const randomOpp = opponents[Math.floor(Math.random() * opponents.length)];
    const allCards = Object.values(flashcards).flat();
    const shuffled = [...allCards].sort(() => 0.5 - Math.random()).slice(0, 5);

    const duelMatch: DuelMatch = {
      matchId: 'duel_' + Date.now(),
      status: 'active',
      player: {
        id: user.id,
        name: user.username,
        currentHp: user.stats.maxHp,
        maxHp: user.stats.maxHp,
        score: 0,
      },
      opponent: randomOpp,
      currentRound: 1,
      totalRounds: 5,
      rounds: shuffled.map((card, idx) => ({
        roundNumber: idx + 1,
        card,
        timeLimitSeconds: 15 + user.stats.timeBonusSeconds,
      })),
    };

    res.json(duelMatch);
  });

  // Inventory & Equipment
  router.get('/inventory', (req: Request, res: Response) => {
    res.json({
      inventory: user.inventory,
      equipped: user.equippedItems,
      gold: user.gold,
      gems: user.gems,
    });
  });

  router.post('/inventory/equip', (req: Request, res: Response) => {
    const { itemId } = req.body;
    const item = user.inventory.find((i) => i.id === itemId);
    if (!item) {
      res.status(404).json({ error: 'Item not found in inventory' });
      return;
    }

    // Toggle equip
    if (item.type === 'weapon') {
      user.equippedItems.weaponId = item.id;
    } else if (item.type === 'armor') {
      user.equippedItems.armorId = item.id;
    } else if (item.type === 'artifact') {
      user.equippedItems.artifactId = item.id;
    } else if (item.type === 'relic') {
      user.equippedItems.relicId = item.id;
    }

    user.inventory.forEach((i) => {
      if (i.type === item.type) {
        i.isEquipped = i.id === item.id;
      }
    });

    res.json({ success: true, equippedItems: user.equippedItems, inventory: user.inventory });
  });

  router.post('/inventory/buy', (req: Request, res: Response) => {
    const { item } = req.body as { item: InventoryItem };
    const goldCost = item.goldCost || 100;

    if (user.gold < goldCost) {
      res.status(400).json({ error: 'Insufficient gold' });
      return;
    }

    user.gold -= goldCost;
    const existing = user.inventory.find((i) => i.id === item.id);
    if (existing && item.type === 'potion') {
      existing.quantity = (existing.quantity || 1) + 1;
    } else {
      user.inventory.push({ ...item, isEquipped: false });
    }

    res.json({ success: true, gold: user.gold, inventory: user.inventory });
  });

  return router;
}

export default createApiRouter;
