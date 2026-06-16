const KEY = 'rr_stats_v1';

export interface Stats {
  wins: number;
  losses: number;
  gamesPlayed: number;
}

export function getStats(): Stats {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : { wins: 0, losses: 0, gamesPlayed: 0 };
  } catch {
    return { wins: 0, losses: 0, gamesPlayed: 0 };
  }
}

export function recordResult(won: boolean): void {
  const stats = getStats();
  stats.gamesPlayed += 1;
  if (won) stats.wins += 1;
  else stats.losses += 1;
  try {
    localStorage.setItem(KEY, JSON.stringify(stats));
  } catch {
    // storage may be unavailable
  }
}
