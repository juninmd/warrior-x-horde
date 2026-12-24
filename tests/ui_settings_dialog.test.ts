import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { setupSettingsUI, teardownSettingsUI, toggleSettingsMenu, _testing } from '../src/ui-settings';
import { createPauseModal } from '../src/ui-overlay';

vi.mock('../src/audio', () => ({ toggleMute: vi.fn(), isMusicMuted: vi.fn(() => false), playMusic: vi.fn(), playSound: vi.fn() }));
vi.mock('../src/input', () => ({ vibrate: vi.fn(), triggerHaptic: vi.fn() }));
vi.mock('../src/game', () => ({ toggleFullscreen: vi.fn() }));

const modal = () => document.getElementById('settingsModal') as HTMLElement;
const buttons = () => [...modal().querySelectorAll('button')];
const press = (key: string, init: KeyboardEventInit = {}) => {
  const e = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...init });
  document.activeElement!.dispatchEvent(e);
  return e;
};

describe('Settings dialog', () => {
  let opener: HTMLButtonElement;

  beforeEach(() => {
    document.body.innerHTML = '<button id="opener"></button>';
    _testing.reset();
    setupSettingsUI();
    opener = document.getElementById('opener') as HTMLButtonElement;
    opener.focus();
    toggleSettingsMenu();
  });
  afterEach(() => teardownSettingsUI());

  it('is announced as a modal dialog with a title', () => {
    expect(modal().getAttribute('role')).toBe('dialog');
    expect(modal().getAttribute('aria-modal')).toBe('true');
    const title = document.getElementById(modal().getAttribute('aria-labelledby')!) as HTMLElement;
    expect(title.innerText).toBe('CONFIGURAÇÕES');
  });

  it('moves focus in when it opens and back to the opener when it closes', () => {
    expect(document.activeElement).toBe(buttons()[0]);
    toggleSettingsMenu();
    expect(document.activeElement).toBe(opener);
  });

  it('keeps Tab inside, in both directions', () => {
    const all = buttons();
    expect(press('Tab', { shiftKey: true }).defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(all[all.length - 1]);
    press('Tab');
    expect(document.activeElement).toBe(all[0]);
    expect(press('Tab').defaultPrevented).toBe(false); // the browser moves to the next button
  });

  it('closes with Esc and does not let the game shortcuts through', () => {
    const gameShortcut = vi.fn();
    document.addEventListener('keydown', gameShortcut);
    press('p');
    press(' ');
    expect(modal().style.display).toBe('flex');
    press('Escape');
    expect(modal().style.display).toBe('none');
    expect(gameShortcut).not.toHaveBeenCalled();
    document.removeEventListener('keydown', gameShortcut);
  });

  it('exposes on/off state to assistive technology', () => {
    const haptics = document.getElementById('hapticsBtn') as HTMLButtonElement;
    const before = haptics.getAttribute('aria-pressed');
    haptics.click();
    expect(haptics.getAttribute('aria-pressed')).toBe(before === 'true' ? 'false' : 'true');
  });

  it('shows whether the fullscreen button enters or leaves', () => {
    const btn = document.getElementById('fullscreenBtn') as HTMLButtonElement;
    expect(btn.innerText).toBe('ENTRAR');
    Object.defineProperty(document, 'fullscreenElement', { value: document.body, configurable: true });
    document.dispatchEvent(new Event('fullscreenchange'));
    expect(btn.innerText).toBe('SAIR');
    Object.defineProperty(document, 'fullscreenElement', { value: null, configurable: true });
    btn.remove();
    document.dispatchEvent(new Event('fullscreenchange')); // no button: must not throw
  });

  it('has no English left in the settings and pause menus', () => {
    createPauseModal(vi.fn(), vi.fn(), vi.fn());
    const text = [...document.querySelectorAll<HTMLElement>('#settingsModal *, #pauseModal *')].map(e => e.innerText ?? '').join(' ');
    expect(text).not.toMatch(/SETTINGS|SOUND|HAPTICS|QUALITY|SAVER|CONTRAST\b|SCREEN|CLOSE|PAUSED|RESUME|RESTART|QUIT/);
  });
});
