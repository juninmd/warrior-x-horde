import './arcade/arcade.css';
import { ArcadeApp } from './arcade/app';

const root = document.getElementById('arcade-root');

if (root) {
  const app = new ArcadeApp(root);
  app.start();

  // Small test/debug surface for E2E and manual diagnostics (no game cheats here).
  (window as unknown as { __arcade?: unknown }).__arcade = {
    showGame: (id: 'warrior-x-horde' | 'tower-defense' | 'agar') => app.selectGame(id),
    goToMenu: () => app.goToMenu(),
    currentGame: () => app.activeGame,
  };
}
