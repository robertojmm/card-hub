import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import type { Translations } from '../i18n/locales/es';
import { ApiError, drawFromStock, getGame, moveCards, recycleWaste, startGame } from './api';
import { applyMove } from './apply-move';
import type { DrawCount, Game, Move } from './types';

const GAME_KEY = ['solitaire-klondike'];

type ErrorReason = keyof Translations['solitaireKlondike']['errors'];

type Action =
  | { type: 'start'; drawCount: DrawCount }
  | { type: 'draw' }
  | { type: 'recycle' }
  | { type: 'move'; move: Move };

export function useGame() {
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: GAME_KEY,
    queryFn: getGame,
    staleTime: Number.POSITIVE_INFINITY,
    retry: 1,
  });

  const mutation = useMutation({
    mutationFn: perform,
    onMutate: action => {
      const previous = queryClient.getQueryData<Game | null>(GAME_KEY);

      if (previous && action.type === 'move') {
        queryClient.setQueryData(GAME_KEY, applyMove(previous, action.move));
      }

      return { previous };
    },
    onSuccess: game => {
      queryClient.setQueryData(GAME_KEY, game);
    },
    onError: (error, _action, context) => {
      queryClient.setQueryData(GAME_KEY, isGameLost(error) ? null : context?.previous);
    },
  });

  // One action at a time: each one depends on how the previous ended.
  const act = (action: Action) => {
    if (!mutation.isPending) {
      mutation.mutate(action);
    }
  };

  return {
    game: query.data,
    isLoading: query.isPending,
    hasFailedToLoad: query.isError,
    reload: () => query.refetch(),
    isBusy: mutation.isPending,
    error: mutation.error ? { id: mutation.submittedAt, reason: getReason(mutation.error) } : null,
    start: (drawCount: DrawCount) => act({ type: 'start', drawCount }),
    draw: () => act({ type: 'draw' }),
    recycle: () => act({ type: 'recycle' }),
    move: (move: Move) => act({ type: 'move', move }),
  };
}

function perform(action: Action): Promise<Game> {
  switch (action.type) {
    case 'start':
      return startGame(action.drawCount);
    case 'draw':
      return drawFromStock();
    case 'recycle':
      return recycleWaste();
    case 'move':
      return moveCards(action.move);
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
