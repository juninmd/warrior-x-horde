import { AGAR_MARKUP } from './markup';
import baseCss from './css/base.css?inline';
import animationsCss from './css/animations.css?inline';
import layoutCss from './css/layout.css?inline';
import componentsCss from './css/components.css?inline';
import uiCss from './css/ui.css?inline';
import bootCss from './css/boot.css?inline';
import narrativeCss from './css/narrative.css?inline';
import glitchCss from './css/glitch.css?inline';
import mobileControlsCss from './css/mobile_controls.css?inline';
import startScreenCss from './css/start_screen.css?inline';
import hudCss from './css/hud.css?inline';
import { startAgarGame, stopAgarGame } from './js/main.js';
import type { GameInstance, GameModule } from '../../arcade/types';

const AGAR_CSS = [
  baseCss,
  animationsCss,
  layoutCss,
  componentsCss,
  uiCss,
  bootCss,
  narrativeCss,
  glitchCss,
  mobileControlsCss,
  startScreenCss,
  hudCss,
  // Leave room for the unified arcade Menu button in the top-left corner.
  '#score-board { top: 56px; } #fps-counter { top: 108px; }',
].join('\n');

export const mount: GameModule['mount'] = (container: HTMLElement): GameInstance => {
  if (!container.isConnected) return { destroy: () => {} };

  const style = document.createElement('style');
  style.dataset.arcadeStyle = 'agar';
  style.textContent = AGAR_CSS;
  document.head.appendChild(style);
  container.innerHTML = AGAR_MARKUP;

  startAgarGame();

  return {
    destroy(): void {
      stopAgarGame();
      style.remove();
      container.replaceChildren();
    },
  };
};
