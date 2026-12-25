import { beforeEach, describe, expect, it, vi } from 'vitest';
import { gameState } from '../src/gameState';
import '../src/game';

vi.mock('../src/renderer', async (original) => ({ ...await original<typeof import('../src/renderer')>(), render: vi.fn() }));

const press = (key: string, repeat = false) => {
  const e = new KeyboardEvent('keydown', { key, repeat, bubbles: true, cancelable: true });
  (document.activeElement ?? document).dispatchEvent(e);
  return e;
};

function focusedButton(): HTMLButtonElement {
  const btn = document.body.appendChild(document.createElement('button'));
  btn.focus();
  return btn;
}

describe('run shortcuts', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
    Object.assign(gameState, {
      isStarted: true, isGameOver: false, isPaused: false, isDying: false, superCannonReady: true, superCannonActive: false,
    });
  });

  it.each(['p', 'P', 'Escape'])('%s pauses once, even when it is held down', (key) => {
    press(key);
    expect(gameState.isPaused).toBe(true);
    const modal = document.getElementById('pauseModal')!;
    for (let i = 0; i < 5; i++) press(key, true);
    expect(modal.classList.contains('active')).toBe(true); // a repeat used to start the resume countdown
  });

  it('Space fires once and lets go of the last shop button clicked', () => {
    const shop = focusedButton();
    expect(press(' ').defaultPrevented).toBe(true);
    expect(document.activeElement).not.toBe(shop);
    expect(gameState.superCannonActive).toBe(true);
    Object.assign(gameState, { superCannonReady: true, superCannonActive: false, superCannonLastUsed: 0 });
    press(' ', true);
    expect(gameState.superCannonActive).toBe(false);
  });

  it('Space still presses the focused button of a menu while the run is stopped', () => {
    gameState.isPaused = true;
    const resume = focusedButton();
    expect(press(' ').defaultPrevented).toBe(false);
    expect(document.activeElement).toBe(resume);
    expect(gameState.superCannonActive).toBe(false);
  });
});
