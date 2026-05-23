import './style.css';
import type { Word, DrillState } from './types.ts';
import { initState } from './drill.ts';
import { render } from './render.ts';

async function main(): Promise<void> {
  const words: Word[] = await fetch('/words.json').then(r => r.json());
  let state = initState(words);

  function dispatch(next: DrillState): void {
    state = next;
    render(state, dispatch);
  }

  render(state, dispatch);
}

main();
