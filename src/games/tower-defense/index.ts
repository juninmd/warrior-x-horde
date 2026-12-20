import { createElement } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import indexCss from './index.css?inline';
import appCss from './App.css?inline';
import { soundManager } from './game/SoundManager';
import type { GameInstance, GameModule } from '../../arcade/types';

export const mount: GameModule['mount'] = (container: HTMLElement): GameInstance => {
  if (!container.isConnected) return { destroy: () => {} };

  const style = document.createElement('style');
  style.dataset.arcadeStyle = 'tower-defense';
  style.textContent = `${indexCss}\n${appCss}`;
  document.head.appendChild(style);

  const rootEl = document.createElement('div');
  rootEl.id = 'root';
  container.replaceChildren(rootEl);

  soundManager.init();
  const root = createRoot(rootEl);
  root.render(createElement(App));

  return {
    destroy(): void {
      root.unmount();
      rootEl.remove();
      style.remove();
      soundManager.destroy();
    },
  };
};
