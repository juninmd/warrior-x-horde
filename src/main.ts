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

// Registered by the shell, so all games work offline. The games load after the window 'load' event,
// and the Android app already ships its files inside the package.
const isNativeApp = (window as unknown as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor?.isNativePlatform?.();
if (import.meta.env.PROD && 'serviceWorker' in navigator && !isNativeApp) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch((err) => console.warn('Service worker not registered', err));
  });
}
