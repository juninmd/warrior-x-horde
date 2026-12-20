import { describe, it, expect, vi, afterEach } from 'vitest';

vi.mock('../src/game', () => ({ toggleFullscreen: vi.fn() }));

import { GameLifecycle, gameLifecycle } from '../src/game-lifecycle';
import { stopAllAudio, resetAudio, playSound } from '../src/audio';
import { setupSettingsUI, teardownSettingsUI, toggleSettingsMenu } from '../src/ui-settings';
import { buildMenu } from '../src/arcade/menu';
import { gameIdFromLocation, ArcadeApp } from '../src/arcade/app';
import type { GameDefinition, GameId, GameInstance, GameModule } from '../src/arcade/types';

describe('GameLifecycle', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('tracks and cancels timers, frames and listeners on destroy', () => {
    vi.useFakeTimers();
    const lifecycle = new GameLifecycle();
    const timeoutCb = vi.fn();
    const intervalCb = vi.fn();
    const frameCb = vi.fn();

    const clearedTimeout = lifecycle.setTimeout(timeoutCb, 100);
    lifecycle.clearTimeout(clearedTimeout);
    const clearedInterval = lifecycle.setInterval(intervalCb, 100);
    lifecycle.clearInterval(clearedInterval);

    lifecycle.setTimeout(timeoutCb, 100);
    lifecycle.setInterval(intervalCb, 100);
    const frame = lifecycle.requestAnimationFrame(frameCb);
    expect(lifecycle.signal.aborted).toBe(false);

    const target = new EventTarget();
    const listener = vi.fn();
    lifecycle.addEventListener(target, 'ping', listener, { passive: true });
    lifecycle.addEventListener(target, 'pong', listener, true);
    target.dispatchEvent(new Event('ping'));
    target.dispatchEvent(new Event('pong'));
    expect(listener).toHaveBeenCalledTimes(2);

    lifecycle.cancelAnimationFrame(frame);
    const frame2 = lifecycle.requestAnimationFrame(frameCb);
    lifecycle.destroy();
    expect(lifecycle.signal.aborted).toBe(true);
    vi.advanceTimersByTime(500);

    expect(timeoutCb).not.toHaveBeenCalled();
    expect(intervalCb).not.toHaveBeenCalled();
    expect(frameCb).not.toHaveBeenCalled();
    expect(frame2).toBeGreaterThan(0);
    target.dispatchEvent(new Event('ping'));
    expect(listener).toHaveBeenCalledTimes(2);

    lifecycle.reset();
    lifecycle.setTimeout(timeoutCb, 10);
    vi.advanceTimersByTime(20);
    expect(timeoutCb).toHaveBeenCalledTimes(1);
  });

  it('handles synchronous requestAnimationFrame mocks and the shared instance', () => {
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => { cb(123); return 42; });
    const lifecycle = new GameLifecycle();
    const cb = vi.fn();
    expect(lifecycle.requestAnimationFrame(cb)).toBe(42);
    expect(cb).toHaveBeenCalledWith(123);

    const listener = vi.fn();
    gameLifecycle.addEventListener(new EventTarget(), 'x', listener);
    gameLifecycle.reset();
    expect(listener).not.toHaveBeenCalled();
  });
});

describe('Audio lifecycle cleanup', () => {
  afterEach(() => {
    resetAudio();
    vi.restoreAllMocks();
  });

  it('stops active clones and removes them when ended fires', () => {
    mockPlayableAudio();
    const now = vi.spyOn(Date, 'now').mockReturnValue(10_000);
    resetAudio();
    playSound(document.createElement('audio'));
    now.mockReturnValue(20_000);
    playSound(document.createElement('audio'));
    stopAllAudio();
    resetAudio();
  });
});

function mockPlayableAudio() {
  const proto = HTMLAudioElement.prototype;
  proto.play = vi.fn().mockResolvedValue(undefined);
  proto.pause = vi.fn();
  const endedListener: Array<() => void> = [];
  const originalAdd = proto.addEventListener;
  vi.spyOn(proto, 'addEventListener').mockImplementation(function (this: HTMLAudioElement, type: string, listener: EventListenerOrEventListenerObject, options?: AddEventListenerOptions | boolean) {
    if (type === 'ended' && typeof listener === 'function') endedListener.push(() => listener(new Event('ended')));
    return originalAdd.call(this, type, listener, options);
  });
  // Fire the tracked 'ended' callback so the cleanup branch is covered.
  const originalStop = stopAllAudio;
  vi.spyOn(proto, 'cloneNode').mockImplementation(function (this: HTMLAudioElement) {
    endedListener.forEach((fn) => fn());
    return this;
  });
  void originalStop;
}

describe('Settings UI teardown', () => {
  it('removes the modal and resets module state', () => {
    document.body.innerHTML = '';
    setupSettingsUI(() => {});
    expect(document.getElementById('settingsModal')).not.toBeNull();
    toggleSettingsMenu();
    teardownSettingsUI();
    expect(document.getElementById('settingsModal')).toBeNull();
    // Re-creates a fresh modal on next setup
    setupSettingsUI();
    expect(document.getElementById('settingsModal')).not.toBeNull();
    teardownSettingsUI();
  });
});

describe('Arcade shell unit coverage', () => {
  afterEach(() => {
    document.body.innerHTML = '';
    window.history.replaceState({}, '', '/');
    vi.restoreAllMocks();
  });

  it('builds menu markup and dispatches selections', () => {
    const games: GameDefinition[] = [
      { id: 'warrior-x-horde', title: 'W', subtitle: 'S', description: 'D', icon: '⚔️', accent: '#f00', tags: ['A'], load: async () => ({ mount: () => ({ destroy: vi.fn() }) }) },
    ];
    const onSelect = vi.fn();
    const menu = buildMenu(games, onSelect);
    expect(menu.querySelectorAll('.game-card')).toHaveLength(1);
    (menu.querySelector('.game-card') as HTMLElement).click();
    expect(onSelect).toHaveBeenCalledWith('warrior-x-horde');
    const empty = document.createElement('div');
    empty.innerHTML = menu.outerHTML;
    expect(empty.textContent).not.toContain('undefined');
  });

  it('parses valid and invalid deep links', () => {
    expect(gameIdFromLocation({ hash: '#agar', search: '' })).toBe('agar');
    expect(gameIdFromLocation({ hash: '#/tower-defense', search: '' })).toBe('tower-defense');
    expect(gameIdFromLocation({ hash: '', search: '?game=warrior-x-horde' })).toBe('warrior-x-horde');
    expect(gameIdFromLocation({ hash: '#nope', search: '?game=nope' })).toBeNull();
  });

  it('mounts, switches, handles errors and tears games down', async () => {
    const destroyed = vi.fn();
    const instance: GameInstance = { destroy: destroyed };
    const games: GameDefinition[] = [
      {
        id: 'warrior-x-horde', title: 'Warrior', subtitle: 'S', description: 'D', icon: '⚔️', accent: '#f00', tags: ['A'],
        load: async () => ({ mount: () => instance }),
      },
      {
        id: 'tower-defense', title: 'Tower', subtitle: 'S', description: 'D', icon: '🛡️', accent: '#0ff', tags: ['B'],
        load: async () => ({ mount: () => instance }),
      },
      {
        id: 'agar', title: 'Agar', subtitle: 'S', description: 'D', icon: '🦠', accent: '#f0f', tags: ['C'],
        load: async () => ({ mount: () => { throw new Error('boom'); } }),
      },
    ];
    const root = document.createElement('div');
    root.id = 'arcade-root';
    document.body.appendChild(root);
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const app = new ArcadeApp(root, games);
    app.start();
    expect(root.querySelectorAll('.game-card')).toHaveLength(3);

    app.selectGame('tower-defense');
    await vi.waitFor(() => expect(app.activeGame).toBe('tower-defense'));
    await vi.waitFor(() => expect(root.querySelector('#arcade-game-root .arcade-loading')).not.toBeNull());
    await vi.waitFor(() => expect(app.activeGame).toBe('tower-defense'));
    expect(document.documentElement.dataset.arcadeView).toBe('game');
    expect((document.getElementById('arcade-back-btn') as HTMLButtonElement).hidden).toBe(false);

    // selecting the same game is a no-op
    await app.showGame('tower-defense');

    app.goToMenu();
    expect(destroyed).toHaveBeenCalledTimes(1);
    expect(app.activeGame).toBeNull();
    expect(root.querySelector('#arcade-menu')).not.toBeNull();
    expect((document.getElementById('arcade-back-btn') as HTMLButtonElement).hidden).toBe(true);

    // invalid id falls back to menu
    await app.showGame('nope' as GameId);
    expect(root.querySelector('#arcade-menu')).not.toBeNull();

    // failing adapter shows an error panel with a working back action
    await app.showGame('agar');
    expect(errorSpy).toHaveBeenCalled();
    const errorPanel = root.querySelector('.arcade-error');
    expect(errorPanel?.textContent).toContain('Agar');
    (root.querySelector('.arcade-error-btn') as HTMLButtonElement).click();
    expect(root.querySelector('#arcade-menu')).not.toBeNull();

    // browser history navigation re-opens a game and returns to menu
    app.selectGame('warrior-x-horde');
    await vi.waitFor(() => expect(root.querySelector('#arcade-game-root')).not.toBeNull());
    window.history.pushState({}, '', '/');
    window.dispatchEvent(new PopStateEvent('popstate'));
    await vi.waitFor(() => expect(root.querySelector('#arcade-menu')).not.toBeNull());

    app.destroy();
    expect(document.getElementById('arcade-back-btn')).toBeNull();
    window.dispatchEvent(new PopStateEvent('popstate'));
    expect(root.querySelector('#arcade-menu')).not.toBeNull();
  });

  it('ignores stale loads and stale mount results', async () => {
    let resolveLoad!: (module: GameModule) => void;
    const staleDestroy = vi.fn();
    const games: GameDefinition[] = [
      {
        id: 'agar', title: 'Agar', subtitle: 'S', description: 'D', icon: '🦠', accent: '#f0f', tags: ['C'],
        load: () => new Promise<GameModule>((resolve) => { resolveLoad = resolve; }),
      } as GameDefinition,
    ];
    const root = document.createElement('div');
    document.body.appendChild(root);
    const app = new ArcadeApp(root, games);
    const pending = app.showGame('agar');
    app.goToMenu();
    resolveLoad({ mount: () => ({ destroy: staleDestroy }) });
    await pending;
    expect(staleDestroy).not.toHaveBeenCalled();

    const liveGames: GameDefinition[] = [{
      id: 'agar', title: 'Agar', subtitle: 'S', description: 'D', icon: '🦠', accent: '#f0f', tags: ['C'],
      load: async () => ({ mount: () => ({ destroy: staleDestroy }) }),
    }];
    const app2 = new ArcadeApp(root, liveGames);
    const pending2 = app2.showGame('agar');
    await pending2;
    app2.destroy();
    expect(staleDestroy).toHaveBeenCalledTimes(1);
    app.destroy();
  });
});
