import type { DirectionLock, DrillState } from './types.ts';
import { setDirectionLock, submitAnswer } from './drill.ts';

type Dispatch = (s: DrillState) => void;

export function render(state: DrillState, dispatch: Dispatch): void {
  // Preserve the user's typed input across wrong-answer re-renders
  const prev = document.getElementById('ans') as HTMLInputElement | null;
  const savedInput = state.hint !== null ? (prev?.value ?? '') : '';

  document.getElementById('app')!.innerHTML = buildHTML(state);

  const input = document.getElementById('ans') as HTMLInputElement;
  input.value = savedInput;
  input.focus();
  input.setSelectionRange(input.value.length, input.value.length);

  bindEvents(state, dispatch);
}

function buildHTML(state: DrillState): string {
  const { current, direction, hint, session, directionLock } = state;

  const prompt = direction === 'jpn-to-pt'
    ? `<p class="jp">${current.jp}</p>`
    : `<p class="pt-prompt">${current.pt[0]}</p>`;

  const hintText = direction === 'jpn-to-pt'
    ? 'type the Portuguese translation'
    : 'type the Japanese (kana or romaji)';

  const hintLine = hint ? `<p class="answer-hint">${hint}</p>` : '';

  const radio = (val: string, label: string) =>
    `<label><input type="radio" name="dir" value="${val}"${directionLock === val ? ' checked' : ''}>${label}</label>`;

  return `
    <header class="stats-bar">
      <span class="stat"><span class="label">correct</span>${session.correct}</span>
      <span class="stat"><span class="label">wrong</span>${session.wrong}</span>
      <span class="stat"><span class="label">seen</span>${session.seen}</span>
      <div class="dir-toggle">
        ${radio('both', 'both')}
        ${radio('jpn-to-pt', 'JP&rarr;PT')}
        ${radio('pt-to-jpn', 'PT&rarr;JP')}
      </div>
    </header>
    <main class="card">
      <div class="prompt">${prompt}</div>
      <p class="hint">${hintText} &middot; enter to submit</p>
      <input id="ans" class="ans-input${hint ? ' ans-input--wrong' : ''}" type="text" autocomplete="off" autocorrect="off" spellcheck="false" />
      ${hintLine}
    </main>`;
}

function bindEvents(state: DrillState, dispatch: Dispatch): void {
  const input = document.getElementById('ans') as HTMLInputElement;
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && input.value.trim()) {
      dispatch(submitAnswer(state, input.value));
    }
  });

  document.querySelectorAll<HTMLInputElement>('input[name="dir"]').forEach(el => {
    el.addEventListener('change', () => {
      dispatch(setDirectionLock(state, el.value as DirectionLock));
    });
  });
}
