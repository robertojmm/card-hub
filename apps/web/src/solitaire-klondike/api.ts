import type { DrawCount, Game, Move } from './types';

const BASE_URL = '/api/v1/solitaire-klondike/demo';

export class ApiError extends Error {
  constructor(readonly status: number) {
    super(`The API answered with a ${status}`);
  }
}

export async function getGame(): Promise<Game | null> {
  const response = await fetch(BASE_URL);

  return response.status === 404 ? null : readGame(response);
}

export const startGame = (drawCount: DrawCount) => post('/start', { drawCount });
export const drawFromStock = () => post('/draw');
export const recycleWaste = () => post('/recycle');
export const moveCards = (move: Move) => post('/move', move);

async function post(path: string, body: object = {}): Promise<Game> {
  const response = await fetch(`${BASE_URL}${path}`, {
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
