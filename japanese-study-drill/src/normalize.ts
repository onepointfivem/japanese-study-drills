import type { Word } from './types.ts';

function normalize(s: string): string {
  return s.trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
}

export function checkAnswer(input: string, word: Word, direction: 'jpn-to-pt' | 'pt-to-jpn'): boolean {
  const n = normalize(input);
  if (direction === 'jpn-to-pt') {
    return word.pt.some(t => normalize(t) === n);
  }
  // PT→JP: accept kana or romaji
  return n === normalize(word.jp) || n === normalize(word.reading);
}
