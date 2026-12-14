import { Rating, State, FSRSCard, ReviewLog } from '@repo/types';

export interface FSRSParameters {
  requestRetention: number; // e.g. 0.9 (90% target retention)
  maximumInterval: number; // Max days between reviews, e.g. 36500
  w: number[]; // FSRS-4.5/5 17-weight parameters
}

export const DEFAULT_PARAMETERS: FSRSParameters = {
  requestRetention: 0.9,
  maximumInterval: 36500,
  w: [
    0.4072, 1.1827, 3.1262, 15.4722, // Initial stability for Again, Hard, Good, Easy
    7.4806, 0.7093, // Initial difficulty params
    0.9351, 0.0384, // Difficulty update params
    1.6247, 0.1245, 0.9575, // Recall stability params
    2.1764, 0.0895, 0.3458, 1.2587, // Forget stability params
    0.2878, 2.6105, // Hard penalty & Easy bonus
  ],
};

const DECAY = -0.5;
const FACTOR = 19 / 81;

export class FSRS {
  private params: FSRSParameters;

  constructor(params?: Partial<FSRSParameters>) {
    this.params = {
      ...DEFAULT_PARAMETERS,
      ...params,
      w: params?.w ?? DEFAULT_PARAMETERS.w,
    };
  }

  /**
   * Initializes a fresh flashcard in New state
   */
  public createEmptyCard(now: Date = new Date()): FSRSCard {
    return {
      due: now.toISOString(),
      stability: 0,
      difficulty: 0,
      elapsed_days: 0,
      scheduled_days: 0,
      reps: 0,
      lapses: 0,
      state: State.New,
      last_review: undefined,
    };
  }

  /**
   * Calculates retrievability (probability of recall)
   */
  public retrievability(card: FSRSCard, now: Date = new Date()): number {
    if (card.state === State.New || !card.last_review || card.stability <= 0) {
      return 0;
    }
    const elapsedDays = Math.max(
      0,
      (now.getTime() - new Date(card.last_review).getTime()) / (1000 * 60 * 60 * 24)
    );
    return Math.pow(1 + (FACTOR * elapsedDays) / card.stability, DECAY);
  }

  /**
   * Calculate initial stability S0(g) for Grade g
   */
  private initStability(g: Rating): number {
    const idx = g - 1;
    return Math.max(0.1, this.params.w[idx]);
  }

  /**
   * Calculate initial difficulty D0(g) for Grade g
   */
  private initDifficulty(g: Rating): number {
    const w = this.params.w;
    const d = w[4] - Math.exp(w[5] * (g - 1)) + 1;
    return this.constrainDifficulty(d);
  }

  /**
   * Constrain difficulty strictly in [1, 10]
   */
  private constrainDifficulty(d: number): number {
    return Math.min(10, Math.max(1, Number(d.toFixed(2))));
  }

  /**
   * Calculate next difficulty on review
   */
  private nextDifficulty(d: number, g: Rating): number {
    const w = this.params.w;
    const deltaD = -w[6] * (g - 3);
    const rawNext = w[7] * this.initDifficulty(Rating.Good) + (1 - w[7]) * (d + deltaD);
    return this.constrainDifficulty(rawNext);
  }

  /**
   * Calculate stability after successful recall (Rating: Hard, Good, Easy)
   */
  private nextRecallStability(d: number, s: number, r: number, g: Rating): number {
    const w = this.params.w;
    const hardPenalty = g === Rating.Hard ? w[15] : 1.0;
    const easyBonus = g === Rating.Easy ? w[16] : 1.0;
    const expTerm = Math.exp(w[8]) * (11 - d) * Math.pow(s, -w[9]) * (Math.exp(w[10] * (1 - r)) - 1);
    const newS = s * (1 + expTerm * hardPenalty * easyBonus);
    return Math.max(0.1, Number(newS.toFixed(2)));
  }

  /**
   * Calculate stability after lapse (Rating: Again)
   */
  private nextForgetStability(d: number, s: number, r: number): number {
    const w = this.params.w;
    const newS =
      w[11] *
      Math.pow(d, -w[12]) *
      (Math.pow(s + 1, w[13]) - 1) *
      Math.exp(w[14] * (1 - r));
    return Math.max(0.1, Number(newS.toFixed(2)));
  }

  /**
   * Convert stability into interval in days based on requestRetention
   */
  public nextInterval(stability: number): number {
    const interval =
      (stability / FACTOR) * (Math.pow(this.params.requestRetention, 1 / DECAY) - 1);
    return Math.min(
      this.params.maximumInterval,
      Math.max(1, Math.round(interval))
    );
  }

  /**
   * Core FSRS scheduling: processes rating on a card and returns updated card and review log
   */
  public review(
    card: FSRSCard,
    rating: Rating,
    now: Date = new Date(),
    cardId: string = '',
    deckId: string = ''
  ): { card: FSRSCard; log: ReviewLog } {
    const nowIso = now.toISOString();
    let newStability = card.stability;
    let newDifficulty = card.difficulty;
    let newState = card.state;
    let scheduledDays = 0;
    let reps = card.reps + 1;
    let lapses = card.lapses;

    const elapsedDays = card.last_review
      ? Math.max(
          0,
          (now.getTime() - new Date(card.last_review).getTime()) / (1000 * 60 * 60 * 24)
        )
      : 0;

    const r = this.retrievability(card, now);

    if (card.state === State.New) {
      newStability = this.initStability(rating);
      newDifficulty = this.initDifficulty(rating);

      if (rating === Rating.Again) {
        newState = State.Learning;
        scheduledDays = 0; // minutes later
      } else if (rating === Rating.Hard) {
        newState = State.Learning;
        scheduledDays = 1;
      } else {
        newState = State.Review;
        scheduledDays = this.nextInterval(newStability);
      }
    } else {
      // Card is in Learning, Review, or Relearning
      newDifficulty = this.nextDifficulty(card.difficulty, rating);

      if (rating === Rating.Again) {
        lapses += 1;
        newState = State.Relearning;
        newStability = this.nextForgetStability(newDifficulty, card.stability, r);
        scheduledDays = 0;
      } else {
        newState = State.Review;
        newStability = this.nextRecallStability(newDifficulty, card.stability, r, rating);
        scheduledDays = this.nextInterval(newStability);
      }
    }

    const nextDueDate = new Date(now.getTime());
    if (scheduledDays === 0) {
      // 10 minutes interval for immediate learning
      nextDueDate.setMinutes(nextDueDate.getMinutes() + 10);
    } else {
      nextDueDate.setDate(nextDueDate.getDate() + scheduledDays);
    }

    const updatedCard: FSRSCard = {
      due: nextDueDate.toISOString(),
      stability: newStability,
      difficulty: newDifficulty,
      elapsed_days: elapsedDays,
      scheduled_days: scheduledDays,
      reps,
      lapses,
      state: newState,
      last_review: nowIso,
    };

    const log: ReviewLog = {
      id: 'log_' + Math.random().toString(36).substring(2, 9),
      cardId,
      deckId,
      rating,
      state: card.state,
      due: card.due,
      stability: newStability,
      difficulty: newDifficulty,
      elapsed_days: elapsedDays,
      last_elapsed_days: card.elapsed_days,
      scheduled_days: scheduledDays,
      reviewDate: nowIso,
    };

    return { card: updatedCard, log };
  }

  /**
   * Preview intervals for all 4 ratings (Again, Hard, Good, Easy) for UI buttons
   */
  public previewNextIntervals(card: FSRSCard, now: Date = new Date()): Record<Rating, string> {
    const ratings = [Rating.Again, Rating.Hard, Rating.Good, Rating.Easy];
    const preview: Record<number, string> = {};

    for (const r of ratings) {
      const { card: simulated } = this.review(card, r, now);
      if (simulated.scheduled_days === 0) {
        preview[r] = '10m';
      } else if (simulated.scheduled_days === 1) {
        preview[r] = '1d';
      } else if (simulated.scheduled_days < 30) {
        preview[r] = `${simulated.scheduled_days}d`;
      } else if (simulated.scheduled_days < 365) {
        preview[r] = `${(simulated.scheduled_days / 30).toFixed(1)}mo`;
      } else {
        preview[r] = `${(simulated.scheduled_days / 365).toFixed(1)}y`;
      }
    }

    return preview as Record<Rating, string>;
  }
}

export const fsrs = new FSRS();
