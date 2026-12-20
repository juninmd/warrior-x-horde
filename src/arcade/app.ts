import { GAME_DEFINITIONS, getGameDefinition } from './registry';
import { buildMenu } from './menu';
import type { GameDefinition, GameId, GameInstance } from './types';

const VALID_IDS = new Set<GameId>(['warrior-x-horde', 'tower-defense', 'agar']);

export function gameIdFromLocation(location: Pick<Location, 'hash' | 'search'> = window.location): GameId | null {
  const hash = location.hash.replace(/^#\/?/, '');
  if (VALID_IDS.has(hash as GameId)) return hash as GameId;
  const query = new URLSearchParams(location.search).get('game');
  if (query && VALID_IDS.has(query as GameId)) return query as GameId;
  return null;
}

export class ArcadeApp {
  private instance: GameInstance | null = null;
  private currentId: GameId | null = null;
  private sequence = 0;
  private readonly backButton: HTMLButtonElement;
  private readonly games: GameDefinition[];
  private readonly onLocationChange = (): void => { this.syncFromLocation(); };

  constructor(private readonly root: HTMLElement, games: GameDefinition[] = GAME_DEFINITIONS) {
    this.games = games;
    this.backButton = document.createElement('button');
    this.backButton.id = 'arcade-back-btn';
    this.backButton.type = 'button';
    this.backButton.dataset.action = 'back-to-menu';
    this.backButton.setAttribute('aria-label', 'Voltar ao menu inicial');
    this.backButton.textContent = '☰ Menu';
    this.backButton.hidden = true;
    document.body.appendChild(this.backButton);
  }

  start(): void {
    this.backButton.addEventListener('click', this.goToMenuHandler);
    window.addEventListener('popstate', this.onLocationChange);
    window.addEventListener('hashchange', this.onLocationChange);
    this.syncFromLocation();
  }

  destroy(): void {
    this.sequence++;
    this.destroyGame();
    this.backButton.removeEventListener('click', this.goToMenuHandler);
    window.removeEventListener('popstate', this.onLocationChange);
    window.removeEventListener('hashchange', this.onLocationChange);
    this.backButton.remove();
  }

  private readonly goToMenuHandler = (): void => { this.goToMenu(); };

  private getGame(id: GameId): GameDefinition | undefined {
    return this.games.find((game) => game.id === id) ?? getGameDefinition(id);
  }

  syncFromLocation(): void {
    const id = gameIdFromLocation();
    if (id) {
      if (this.currentId !== id) void this.showGame(id, false);
      return;
    }
    if (this.currentId !== null || !this.root.querySelector('#arcade-menu')) this.showMenu(false);
  }

  private pushUrl(suffix: string): void {
    const next = `${window.location.pathname}${window.location.search}${suffix}`;
    const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    if (next !== current) window.history.pushState({}, '', next);
  }

  selectGame(id: GameId): void {
    if (!VALID_IDS.has(id)) return;
    this.pushUrl(`#${id}`);
    void this.showGame(id, false);
  }

  goToMenu(): void {
    const next = window.location.pathname;
    const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    if (current !== next) window.history.pushState({}, '', next);
    this.showMenu(false);
  }

  showMenu(updateHistory = true): void {
    if (updateHistory) this.pushUrl('');
    this.sequence++;
    this.destroyGame();
    this.root.replaceChildren(buildMenu(this.games, (id) => this.selectGame(id)));
    document.body.classList.remove('arcade-playing');
    document.documentElement.dataset.arcadeView = 'menu';
    delete document.documentElement.dataset.arcadeGame;
    this.backButton.hidden = true;
    document.title = 'Arcade Unificado · Warrior x Horde, Neon Defense & Agar';
  }

  async showGame(id: GameId, updateHistory = true): Promise<void> {
    const game = this.getGame(id);
    if (!game) {
      this.showMenu(updateHistory);
      return;
    }
    if (updateHistory) this.pushUrl(`#${id}`);
    if (this.currentId === id) return;

    const seq = ++this.sequence;
    this.destroyGame();
    this.currentId = id;
    this.root.replaceChildren();

    const mount = document.createElement('div');
    mount.id = 'arcade-game-root';
    mount.className = 'arcade-game-root';
    mount.dataset.game = id;
    mount.innerHTML = `<div class="arcade-loading" role="status">Carregando ${game.title}…</div>`;
    this.root.appendChild(mount);

    document.body.classList.add('arcade-playing');
    document.documentElement.dataset.arcadeView = 'game';
    document.documentElement.dataset.arcadeGame = id;
    this.backButton.hidden = false;
    document.title = `${game.title} · Arcade Unificado`;

    try {
      const module = await game.load();
      if (seq !== this.sequence) return;
      const instance = await module.mount(mount);
      if (seq !== this.sequence) {
        instance.destroy();
        return;
      }
      this.instance = instance;
    } catch (error) {
      if (seq !== this.sequence) return;
      console.error(`Falha ao carregar ${game.title}`, error);
      this.currentId = null;
      mount.innerHTML = `
        <div class="arcade-error" role="alert">
          <h2>Não foi possível abrir ${game.title}</h2>
          <p>Tente novamente ou volte ao menu inicial.</p>
          <button type="button" class="arcade-error-btn" data-action="back-to-menu">Voltar ao menu</button>
        </div>`;
      mount.querySelector('[data-action="back-to-menu"]')?.addEventListener('click', () => this.goToMenu());
    }
  }

  get activeGame(): GameId | null {
    return this.currentId;
  }

  private destroyGame(): void {
    if (this.instance) {
      try {
        this.instance.destroy();
      } catch (error) {
        console.error('Falha ao encerrar jogo', error);
      }
      this.instance = null;
    }
    this.currentId = null;
    document.querySelectorAll('.arcade-game-root').forEach((el) => el.remove());
    document.querySelectorAll('style[data-arcade-style]').forEach((el) => el.remove());
    document.querySelectorAll('[data-arcade-extra]').forEach((el) => el.remove());
    document.body.classList.remove('arcade-playing', 'playing', 'perk-open', 'glitch-mode');
  }
}
