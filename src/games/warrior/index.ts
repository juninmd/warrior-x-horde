import { WARRIOR_MARKUP } from './markup';
import warriorCss from '../../style.css?inline';
import { resetAudio, stopAllAudio } from '../../audio';
import { resetInput } from '../../input';
import { cancelIntro } from '../../cinematic';
import { closePerkChoice } from '../../ui-perks';
import { hideStoryBanner } from '../../story';
import { teardownOverlayUI } from '../../ui-overlay';
import { teardownSettingsUI } from '../../ui-settings';
import type { GameInstance, GameModule } from '../../arcade/types';

export const mount: GameModule['mount'] = async (container: HTMLElement): Promise<GameInstance> => {
  if (!container.isConnected) return { destroy: () => {} };

  const style = document.createElement('style');
  style.dataset.arcadeStyle = 'warrior-x-horde';
  style.textContent = warriorCss;
  document.head.appendChild(style);
  container.innerHTML = WARRIOR_MARKUP;

  const game = await import('../../game');
  if (!container.isConnected) {
    style.remove();
    container.replaceChildren();
    return { destroy: () => {} };
  }
  resetInput();
  cancelIntro();
  closePerkChoice();
  hideStoryBanner();
  resetAudio();
  game.initWarriorGame();

  return {
    destroy(): void {
      game.teardownWarriorGame();
      stopAllAudio();
      resetAudio();
      resetInput();
      cancelIntro();
      closePerkChoice();
      teardownOverlayUI();
      teardownSettingsUI();
      style.remove();
      container.replaceChildren();
    },
  };
};
