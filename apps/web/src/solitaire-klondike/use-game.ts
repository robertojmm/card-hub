import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';

import { useSession } from '../auth/auth-client';
import { performanceRecorder } from '../debug/performance-recorder';
import type { Translations } from '../i18n/locales/es';
import { playSound, type SoundEffect } from '../sound/sound-effects';
import {
  ApiError,
  abandonGame,
  drawFromStock,
  finishGame,
  getGame,
  type Mode,
  moveCards,
  recycleWaste,
  restartGame,
  startGame,
  undoMove,
} from './api';
import { applyMove } from './apply-move';
import { finishingMoves } from './finishing';
import type { DrawCount, Game, Move } from './types';

const gameKey = (mode: Mode) => ['solitaire-klondike', mode];

type ErrorReason = keyof Translations['solitaireKlondike']['errors'];

type Action =
  | { type: 'start'; drawCount: DrawCount }
  | { type: 'abandon' }
  | { type: 'restart' }
  | { type: 'finish' }
  | { type: 'undo' }
  | { type: 'draw' }
  | { type: 'recycle' }
  | { type: 'move'; move: Move };

export function useGame() {
  const queryClient = useQueryClient();
  const session = useSession();
  const mode: Mode = session.data ? 'game' : 'demo';
  const key = gameKey(mode);
  const query = useQuery({
    queryKey: key,
    queryFn: () => getGame(mode),
    // Until it is known whether the user is signed in, it is not known which game to load.
    enabled: !session.isPending,
    staleTime: Number.POSITIVE_INFINITY,
    retry: 1,
  });

  // The deal last started or started over here, as opposed to a game resumed: only that one deals.
  const [justDealt, setJustDealt] = useState<string>();
  // The game won here, as opposed to one loaded already won: only that one is celebrated.
  const [justWon, setJustWon] = useState<string>();
  const mutation = useMutation({
    mutationFn: (action: Action) => perform(mode, action),
    onMutate: action => {
      const previous = queryClient.getQueryData<Game | null>(key);

      if (previous && action.type === 'move') {
        queryClient.setQueryData(key, applyMove(previous, action.move));
      }
      // The cards go up one by one while the API answers, as it will.
      if (previous && action.type === 'finish') {
        return {
          previous,
          finishing: playOut(previous, finishingMoves(previous), game =>
            queryClient.setQueryData(key, game),
          ),
        };
      }

      return { previous };
    },
    onSuccess: async (game, action, context) => {
      await context?.finishing?.done;

      if (action.type === 'start' || action.type === 'restart') {
        setJustDealt(dealKeyOf(game));
      }

      if (game.status === 'won' && context?.previous?.status === 'in-progress') {
        playSound('win');
        setJustWon(dealKeyOf(game));
      }

      // Once abandoned, there is no game to show: the player picks how to start the next one.
      queryClient.setQueryData(key, game.status === 'abandoned' ? null : game);
    },
    onError: (error, _action, context) => {
      context?.finishing?.cancel();

      if (getReason(error) === 'illegalMove') {
        playSound('refuse');
      }

      queryClient.setQueryData(key, isGameLost(error) ? null : context?.previous);
    },
  });

  // One action at a time: each one depends on how the previous ended.
  const act = (action: Action) => {
    performanceRecorder.record(
      'action',
      action.type === 'move' ? `move ${JSON.stringify(action.move)}` : action.type,
    );

    if (!mutation.isPending) {
      const sound = soundOf(action);

      if (sound) {
        playSound(sound);
      }

      mutation.mutate(action);
    }
  };

  return {
    game: query.data,
    isGuest: mode === 'demo',
    isLoading: query.isPending,
    hasFailedToLoad: query.isError,
    reload: () => query.refetch(),
    isBusy: mutation.isPending,
    justDealt,
    justWon,
    error: mutation.error ? { id: mutation.submittedAt, reason: getReason(mutation.error) } : null,
    start: (drawCount: DrawCount) => act({ type: 'start', drawCount }),
    abandon: () => act({ type: 'abandon' }),
    restart: () => act({ type: 'restart' }),
    finish: () => act({ type: 'finish' }),
    undo: () => act({ type: 'undo' }),
    draw: () => act({ type: 'draw' }),
    recycle: () => act({ type: 'recycle' }),
    move: (move: Move) => act({ type: 'move', move }),
  };
}

function perform(mode: Mode, action: Action): Promise<Game> {
  switch (action.type) {
    case 'start':
      return startGame(mode, action.drawCount);
    case 'abandon':
      return abandonGame(mode);
    case 'restart':
      return restartGame(mode);
    case 'finish':
      return finishGame(mode);
    case 'undo':
      // Not guessed ahead: the cards go back once the API says where they were.
      return undoMove(mode);
    case 'draw':
      return drawFromStock(mode);
    case 'recycle':
      return recycleWaste(mode);
    case 'move':
      return moveCards(mode, action.move);
  }
}

/** Played as the player acts, without waiting for the API. */
function soundOf(action: Action): SoundEffect | undefined {
  switch (action.type) {
    case 'start':
    case 'restart':
    case 'recycle':
      return 'shuffle';
    case 'draw':
      return 'flip';
    case 'undo':
      return 'place';
    case 'move':
      return action.move.to.type === 'foundation' ? 'foundation' : 'place';
    case 'abandon':
    case 'finish':
      return undefined;
  }
}

function isGameLost(error: Error): boolean {
  return error instanceof ApiError && error.status === 404;
}

function getReason(error: Error): ErrorReason {
  if (isGameLost(error)) {
    return 'expired';
  }
  if (error instanceof ApiError && error.status < 500) {
    return 'illegalMove';
  }

  return 'offline';
}

/** Which deal a game shows: starting over deals again. */
export function dealKeyOf(game: Game): string {
  return `${game.id}:${game.restarts}`;
}

/** Between one card going up and the next, when finishing. */
const FINISHING_STEP = 110;
/** For the last card to land. */
const FINISHING_LANDING = 260;
const FOUNDATION_POINTS = 10;

/** Shows the moves one after another, each sounding and scoring as the player's would. */
function playOut(game: Game, moves: Move[], show: (game: Game) => void) {
  const timeouts: number[] = [];
  let current = game;
  const done = new Promise<void>(resolve => {
    moves.forEach((move, index) => {
      timeouts.push(
        window.setTimeout(() => {
          current = { ...applyMove(current, move), score: current.score + FOUNDATION_POINTS };
          show(current);
          playSound('foundation');
        }, index * FINISHING_STEP),
      );
    });
    timeouts.push(
      window.setTimeout(
        resolve,
        Math.max(0, moves.length - 1) * FINISHING_STEP + FINISHING_LANDING,
      ),
    );
  });

  return {
    done,
    cancel: () => timeouts.forEach(clearTimeout),
  };
}
