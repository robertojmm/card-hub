import { useQuery } from '@tanstack/react-query';

interface Game {
  id: string;
  name: string;
}

export function useGames() {
  return useQuery({
    queryKey: ['games'],
    queryFn: getGames,
    staleTime: Number.POSITIVE_INFINITY,
    retry: 1,
  });
}

async function getGames(): Promise<Game[]> {
  const response = await fetch('/api/v1/games');

  if (!response.ok) {
    throw new Error(`The API answered with a ${response.status}`);
  }

  return response.json();
}
