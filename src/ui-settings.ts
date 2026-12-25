import { SettingsManager } from './settings';
import { QualityManager } from './quality';
import { toggleMute, isMusicMuted, playMusic } from './audio';
import { vibrate } from './input';
import { gameState } from './gameState';
import { toggleFullscreen } from './game';

let settingsModal: HTMLElement | null = null;
let onLevelChangeCallback: ((level: number) => void) | null = null;
let openedFrom: HTMLElement | null = null;

const onOff = (on: boolean): string => (on ? 'LIGADO' : 'DESLIGADO');
const QUALITY_LABEL = { auto: 'AUTO', high: 'ALTA', low: 'BAIXA' } as const;
const fullscreenLabel = (): string => (document.fullscreenElement ? 'SAIR' : 'ENTRAR');

function syncFullscreenLabel(): void {
  const btn = document.getElementById('fullscreenBtn');
  if (btn) btn.innerText = fullscreenLabel();
}

function setToggle(btn: HTMLElement, on: boolean): void {
  btn.innerText = onOff(on);
  btn.classList.remove('on', 'off');
  btn.classList.add(on ? 'on' : 'off');
  btn.setAttribute('aria-pressed', String(on));
}

/** Keeps the keyboard inside the dialog, so P, Esc and Space do not reach the game behind it. */
function handleDialogKeys(e: KeyboardEvent): void {
  e.stopPropagation();
  if (e.key === 'Escape') {
    toggleSettingsMenu();
    return;
  }
  if (e.key !== 'Tab') return;
  const buttons = [...settingsModal!.querySelectorAll('button')];
  const edge = e.shiftKey ? buttons[0] : buttons[buttons.length - 1];
  if (document.activeElement !== edge) return;
  e.preventDefault();
  (e.shiftKey ? buttons[buttons.length - 1] : buttons[0]).focus();
}

export const _testing = {
  reset: () => { settingsModal = null; onLevelChangeCallback = null; openedFrom = null; },
/* v8 ignore next */
getCallback: () => onLevelChangeCallback
};

function createSettingsModal(): void {
  settingsModal = document.createElement('div');
  settingsModal.id = 'settingsModal';
  settingsModal.className = 'settings-modal';
  settingsModal.setAttribute('role', 'dialog');
  settingsModal.setAttribute('aria-modal', 'true');
  settingsModal.setAttribute('aria-labelledby', 'settingsTitle');
  settingsModal.addEventListener('keydown', handleDialogKeys);
  // Explicitly set display for JSDOM logic
  settingsModal.style.display = 'none';

  const content = document.createElement('div');
  content.className = 'settings-content';

  const title = document.createElement('h2');
  title.id = 'settingsTitle';
  title.innerText = 'CONFIGURAÇÕES';
  title.className = 'settings-title';
  content.appendChild(title);

  const sm = SettingsManager.getInstance();

  const createRow = (icon: string, label: string, id: string, onClick: (btn: HTMLButtonElement) => void) => {
    const container = document.createElement('div');
    container.className = 'settings-row';

    const lbl = document.createElement('span');
    lbl.innerText = `${icon} ${label}`;
    lbl.className = 'settings-label';

    const btn = document.createElement('button');
    btn.id = id;
    btn.className = 'settings-toggle-btn';
    btn.addEventListener('click', () => {
        vibrate(10);
        onClick(btn);
    });

    container.appendChild(lbl);
    container.appendChild(btn);
    content.appendChild(container);
    return btn;
  };

  const createToggle = (icon: string, label: string, id: string, initial: boolean, onToggle: () => boolean) => {
    const btn = createRow(icon, label, id, (b) => setToggle(b, onToggle()));
    btn.setAttribute('aria-label', label);
    setToggle(btn, initial);
  };

  createToggle('🔊', 'SOM', 'soundBtn', !isMusicMuted(), () => {
     const on = !toggleMute(); // Flips state
     sm.soundEnabled = on;
     if (on && gameState.isStarted && !gameState.isPaused) {
         playMusic(gameState.bossActive);
     }
     return on;
  });

  createToggle('📳', 'VIBRAÇÃO', 'hapticsBtn', sm.hapticsEnabled, () => {
     sm.hapticsEnabled = !sm.hapticsEnabled;
     if (sm.hapticsEnabled) vibrate(50);
     return sm.hapticsEnabled;
  });

  // Quality
  const qualities = ['auto', 'high', 'low'] as const;
  const showQuality = (btn: HTMLElement) => {
     btn.innerText = QUALITY_LABEL[sm.quality];
     btn.setAttribute('aria-label', `QUALIDADE: ${QUALITY_LABEL[sm.quality]}`);
  };
  const qualityBtn = createRow('🎨', 'QUALIDADE', 'qualityBtn', (btn) => {
     sm.quality = qualities[(qualities.indexOf(sm.quality) + 1) % qualities.length];
     showQuality(btn);
  });
  qualityBtn.classList.add('auto');
  showQuality(qualityBtn);

  // Power Saver
  const qm = QualityManager.getInstance();
  createToggle('⚡', 'ECONOMIA', 'powerBtn', qm.settings.powerSavingMode, () => {
     qm.settings.powerSavingMode = !qm.settings.powerSavingMode;
     return qm.settings.powerSavingMode;
  });

  createToggle('👁️', 'CONTRASTE', 'contrastBtn', sm.highContrastEnabled, () => {
     sm.highContrastEnabled = !sm.highContrastEnabled;
     return sm.highContrastEnabled;
  });

  // Fullscreen
  const fullscreenBtn = createRow('⛶', 'TELA CHEIA', 'fullscreenBtn', () => {
      /* v8 ignore next */
      toggleFullscreen();
  });
  fullscreenBtn.classList.add('auto');
  fullscreenBtn.innerText = fullscreenLabel();
  document.addEventListener('fullscreenchange', syncFullscreenLabel);

  // Close Button
  const closeBtn = document.createElement('button');
  closeBtn.innerText = 'FECHAR';
  closeBtn.className = 'settings-close-btn'; // Ensure class is correct
  closeBtn.addEventListener('click', () => {
      vibrate(20);
      toggleSettingsMenu();
  });
  content.appendChild(closeBtn);

  settingsModal.appendChild(content);
  document.body.appendChild(settingsModal);
}

export function setupSettingsUI(onLevelChange?: (level: number) => void): void {
    if (onLevelChange) onLevelChangeCallback = onLevelChange;
    // Consume callback to clear warning

    // Always recreate if not exists
    if (!document.getElementById('settingsModal')) {
        createSettingsModal();
    }
}

export function teardownSettingsUI(): void {
    document.removeEventListener('fullscreenchange', syncFullscreenLabel);
    settingsModal?.remove();
    settingsModal = null;
    openedFrom = null;
    onLevelChangeCallback = null;
}

export function toggleSettingsMenu(): void {
    if (!settingsModal) setupSettingsUI();

    /* v8 ignore start */
    if (!settingsModal) return;
    /* v8 ignore stop */

    if (settingsModal.classList.contains('active') || settingsModal.style.display === 'flex') {
        settingsModal.classList.remove('active');
        settingsModal.style.display = 'none';
        openedFrom?.focus();
        openedFrom = null;
    } else {
        openedFrom = document.activeElement as HTMLElement | null;
        settingsModal.classList.add('active');
        settingsModal.style.display = 'flex';
        // Sync button states if changed elsewhere (e.g. mute btn)
        const soundBtn = document.getElementById('soundBtn');
        if (soundBtn) setToggle(soundBtn, !isMusicMuted());
        settingsModal.querySelector('button')?.focus();
    }
}
