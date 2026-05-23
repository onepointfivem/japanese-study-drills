import type { Word, WordStats } from './types.ts';

const STATS_KEY = 'jsd-stats';
const DIR_KEY = 'jsd-dir';

export function loadStats(): Record<string, WordStats> {
  try {
    return JSON.parse(localStorage.getItem(STATS_KEY) ?? '{}');
  } catch {
    return {};
  }
}

export function saveStats(stats: Record<string, WordStats>): void {
  localStorage.setItem(STATS_KEY, JSON.stringify(stats));
}

export function loadDirectionLock(): 'both' | 'jpn-to-pt' | 'pt-to-jpn' {
  const v = localStorage.getItem(DIR_KEY);
  return v === 'jpn-to-pt' || v === 'pt-to-jpn' ? v : 'both';
}

export function saveDirectionLock(lock: string): void {
  localStorage.setItem(DIR_KEY, lock);
}

// weight = max(1, 1 + wrong - correct): wrong answers raise priority, correct lower it
function weight(stats: WordStats | undefined): number {
  if (!stats) return 1;
  return Math.max(1, 1 + stats.wrong - stats.correct);
}

export function pickWeighted(words: Word[], stats: Record<string, WordStats>): Word {
  const weights = words.map(w => weight(stats[w.id]));
  const total = weights.reduce((a, b) => a + b, 0);
  let r = Math.random() * total;
  for (let i = 0; i < words.length; i++) {
    r -= weights[i];
    if (r <= 0) return words[i];
  }
  return words[words.length - 1];
}

export function recordResult(
  id: string,
  correct: boolean,
  stats: Record<string, WordStats>,
): Record<string, WordStats> {
  const prev = stats[id] ?? { correct: 0, wrong: 0 };
  const next = { ...stats, [id]: correct
    ? { ...prev, correct: prev.correct + 1 }
    : { ...prev, wrong: prev.wrong + 1 },
  };
  saveStats(next);
  return next;
}
