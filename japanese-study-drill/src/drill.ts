import type { Direction, DirectionLock, DrillState, Word } from './types.ts';
import { loadDirectionLock, loadStats, pickWeighted, recordResult, saveDirectionLock } from './stats.ts';
import { checkAnswer } from './normalize.ts';

function pickDirection(lock: DirectionLock): Direction {
  if (lock !== 'both') return lock;
  return Math.random() < 0.5 ? 'jpn-to-pt' : 'pt-to-jpn';
}

function nextWord(state: DrillState): DrillState {
  return {
    ...state,
    current: pickWeighted(state.words, state.allStats),
    direction: pickDirection(state.directionLock),
    hint: null,
  };
}

export function initState(words: Word[]): DrillState {
  const allStats = loadStats();
  const directionLock = loadDirectionLock();
  return {
    words,
    allStats,
    current: pickWeighted(words, allStats),
    direction: pickDirection(directionLock),
    hint: null,
    session: { correct: 0, wrong: 0, seen: 0 },
    directionLock,
  };
}

export function submitAnswer(state: DrillState, input: string): DrillState {
  const correct = checkAnswer(input, state.current, state.direction);
  const allStats = recordResult(state.current.id, correct, state.allStats);

  if (correct) {
    return {
      ...nextWord({ ...state, allStats }),
      session: {
        correct: state.session.correct + 1,
        wrong: state.session.wrong,
        seen: state.session.seen + 1,
      },
    };
  }

  const hint = state.direction === 'jpn-to-pt'
    ? state.current.pt.join(', ')
    : `${state.current.jp} (${state.current.reading})`;

  return {
    ...state,
    allStats,
    hint,
    session: { ...state.session, wrong: state.session.wrong + 1 },
  };
}

export function setDirectionLock(state: DrillState, lock: DirectionLock): DrillState {
  saveDirectionLock(lock);
  return { ...state, directionLock: lock, hint: null };
}
