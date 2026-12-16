import { useQuery } from '@tanstack/react-query';

import { ApiError } from '../api';
import type { DrawCount } from '../types';

const BASE_URL = '/api/v1/solitaire-klondike';

export interface DrawCountStats {
  drawCount: DrawCount;
  played: number;
  won: number;
  abandoned: number;
  /** From 0 to 1. */
  winRate: number;
  bestScore?: number;
  fastestWinInSeconds?: number;
}

export interface FinishedGame {
  id: string;
  drawCount: DrawCount;
  status: 'won' | 'abandoned';
  score: number;
  /** How many times it was started over. */
  restarts: number;
  /** How many moves were taken back. */
  undos: number;
  startedAt: string;
  finishedAt: string;
}

export interface PlayerStats {
  byDrawCount: DrawCountStats[];
  recentGames: FinishedGame[];
}

export interface LeaderboardEntry {
  position: number;
  playerName: string;
  score: number;
  /** How many times the game was started over before winning it. */
  restarts: number;
  /** How many moves were taken back before winning it. */
  undos: number;
  wonAt: string;
  /** The points of every game won with this draw count, added up. */
  totalScore: number;
}

export function useStats() {
  return useQuery({
    queryKey: ['solitaire-klondike-stats'],
    queryFn: () => get<PlayerStats>('/stats'),
  });
}

export function useLeaderboard(drawCount: DrawCount) {
  return useQuery({
    queryKey: ['solitaire-klondike-leaderboard', drawCount],
    queryFn: () => get<LeaderboardEntry[]>(`/leaderboard?drawCount=${drawCount}`),
  });
}

async function get<Body>(path: string): Promise<Body> {
  const response = await fetch(`${BASE_URL}${path}`);

  if (!response.ok) {
    throw new ApiError(response.status);
  }

  return response.json();
}
