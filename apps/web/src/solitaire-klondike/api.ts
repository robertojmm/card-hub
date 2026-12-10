import type { DrawCount, Game, Move } from './types';

/** Signed-in users keep their games; guests play a demo, kept for a while. */
export type Mode = 'game' | 'demo';

const baseUrl = (mode: Mode) => `/api/v1/solitaire-klondike/${mode}`;

export class ApiError extends Error {
  constructor(readonly status: number) {
    super(`The API answered with a ${status}`);
  }
}

export async function getGame(mode: Mode): Promise<Game | null> {
  const response = await fetch(baseUrl(mode));

  return response.status === 404 ? null : readGame(response);
}

export const startGame = (mode: Mode, drawCount: DrawCount) => post(mode, '/start', { drawCount });
export const abandonGame = (mode: Mode) => post(mode, '/abandon');
export const restartGame = (mode: Mode) => post(mode, '/restart');
export const finishGame = (mode: Mode) => post(mode, '/finish');
export const undoMove = (mode: Mode) => post(mode, '/undo');
export const drawFromStock = (mode: Mode) => post(mode, '/draw');
export const recycleWaste = (mode: Mode) => post(mode, '/recycle');
export const moveCards = (mode: Mode, move: Move) => post(mode, '/move', move);

async function post(mode: Mode, path: string, body: object = {}): Promise<Game> {
  const response = await fetch(`${baseUrl(mode)}${path}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });

  return readGame(response);
}

async function readGame(response: Response): Promise<Game> {
  if (!response.ok) {
    throw new ApiError(response.status);
  }

  return response.json();
}
