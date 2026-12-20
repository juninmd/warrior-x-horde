import type { GameDefinition, GameId } from './types';

export const MENU_HTML = `
  <main class="arcade-menu" id="arcade-menu" aria-label="Seleção de jogos">
    <div class="arcade-menu-glow arcade-menu-glow--one" aria-hidden="true"></div>
    <div class="arcade-menu-glow arcade-menu-glow--two" aria-hidden="true"></div>

    <header class="arcade-header">
      <span class="arcade-kicker">Arcade Unificado · 3 jogos</span>
      <h1 class="arcade-title">ESCOLHA SUA <span class="arcade-title-accent">ARENA</span></h1>
      <p class="arcade-lead">Três experiências independentes em um só lugar. Escolha um jogo para começar — você pode voltar ao menu a qualquer momento.</p>
    </header>

    <section class="arcade-grid" aria-label="Jogos disponíveis"></section>

    <footer class="arcade-footer">
      <span>Desktop e toque</span>
      <span class="arcade-footer-dot" aria-hidden="true">•</span>
      <span>Progresso salvo separadamente por jogo</span>
      <span class="arcade-footer-dot" aria-hidden="true">•</span>
      <span>Pressione <kbd>Esc</kbd> ou use o botão <strong>Menu</strong> durante o jogo</span>
    </footer>
  </main>
`;

export function renderMenuCards(games: GameDefinition[]): string {
  return games.map((game) => `
    <button
      type="button"
      class="game-card"
      data-game="${game.id}"
      aria-label="Jogar ${game.title} — ${game.subtitle}"
      style="--game-accent: ${game.accent};"
    >
      <span class="game-card-top">
        <span class="game-card-icon" aria-hidden="true">${game.icon}</span>
        <span class="game-card-tags">
          ${game.tags.map((tag) => `<span class="game-card-tag">${tag}</span>`).join('')}
        </span>
      </span>
      <span class="game-card-copy">
        <span class="game-card-subtitle">${game.subtitle}</span>
        <span class="game-card-title">${game.title}</span>
        <span class="game-card-description">${game.description}</span>
      </span>
      <span class="game-card-cta">
        <span>Jogar agora</span>
        <span aria-hidden="true">→</span>
      </span>
    </button>
  `).join('');
}

export function buildMenu(games: GameDefinition[], onSelect: (id: GameId) => void): HTMLElement {
  const wrapper = document.createElement('div');
  wrapper.innerHTML = MENU_HTML;
  const grid = wrapper.querySelector('.arcade-grid');
  if (grid) grid.innerHTML = renderMenuCards(games);
  const menu = wrapper.firstElementChild as HTMLElement;
  menu.addEventListener('click', (event) => {
    const target = event.target as HTMLElement | null;
    const card = target?.closest<HTMLElement>('.game-card');
    const id = card?.dataset.game as GameId | undefined;
    if (id) onSelect(id);
  });
  return menu;
}
