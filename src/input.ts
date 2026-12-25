// input.ts - Sistema de input (mouse/touch)
import { GameState } from './types';
import { SettingsManager } from './settings';
import { virtualJoystick, getCurrentScale } from './input-state';
import { SENSITIVITY, BASE_WIDTH, KEYBOARD_SPEED } from './constants';
import { gameLifecycle } from './game-lifecycle';

export { setInputScale, virtualJoystick, VirtualJoystick } from './input-state';

let mouseX = 0;
let isDragging = false;
let gameStateRef: GameState | null = null;
let activeTouchId: number | null = null;

// Variaveis para controle relativo (Touch)
let touchStartX = 0;
let armyStartX = 0;

// Teclas de direção mantidas pressionadas (a repetição do SO não influencia o movimento)
const KEY_DIRECTION: Record<string, -1 | 1> = { arrowleft: -1, a: -1, arrowright: 1, d: 1 };
const heldKeys = new Set<string>();

export function getMouseX(): number {
  return mouseX;
}

export function setGameStateRef(gs: GameState): void {
  gameStateRef = gs;
}

export function resetInput(): void {
  activeTouchId = null;
  isDragging = false;
  heldKeys.clear();
  virtualJoystick.end();
}

/** Moves the target once per fixed step; opposite keys cancel out. */
export function updateKeyboardMovement(dtMs: number, minX = 0, maxX = BASE_WIDTH): void {
  let left = 0;
  let right = 0;
  for (const key of heldKeys) {
    if (KEY_DIRECTION[key] < 0) left = 1;
    else right = 1;
  }
  const direction = right - left;
  if (direction === 0) return;
  mouseX = Math.max(minX, Math.min(maxX, mouseX + direction * KEYBOARD_SPEED * dtMs / 1000));
}

// Converter coordenadas da tela para coordenadas do canvas
function screenToCanvasX(screenX: number, canvasRect: DOMRect): number {
  return (screenX - canvasRect.left) / getCurrentScale();
}

export type HapticPattern = 'light' | 'medium' | 'heavy' | 'success' | 'failure' | 'warning';

const HAPTIC_PATTERNS: Record<HapticPattern, number | number[]> = {
  light: 10,       // Short (shot)
  medium: 40,      // Medium (impact)
  heavy: 80,       // Heavy (damage)
  success: [40, 30, 40], // Positive (powerup)
  failure: [50, 50, 100], // Negative (game over/critical damage)
  warning: [30, 50, 30]   // Alert
};

// Throttling para evitar sobrecarga de vibração
let lastHapticTime = 0;
const HAPTIC_THROTTLE = 50; // ms

/* v8 ignore start */
export function vibrate(pattern: number | number[]): void {
  if (!SettingsManager.getInstance().hapticsEnabled) return;

  if (typeof navigator !== 'undefined' && navigator.vibrate) {
    try {
      navigator.vibrate(pattern);
    } catch {
      // Ignore vibration errors
    }
  }
}
/* v8 ignore stop */

export function triggerHaptic(type: HapticPattern): void {
  const now = Date.now();

  // Throttle apenas para vibrações curtas/frequentes ('light')
  if (type === 'light') {
    if (now - lastHapticTime < HAPTIC_THROTTLE) return;
  }

  lastHapticTime = now;
  const pattern = HAPTIC_PATTERNS[type];
  vibrate(pattern);
}

export function setupInput(canvas: HTMLCanvasElement, onTouchEffect?: (x: number, y: number) => void): void {
  // Mouse events (Desktop - Absolute positioning is fine/expected for mouse)
  gameLifecycle.addEventListener(canvas, 'mousedown', (e) => {
    isDragging = true;
    mouseX = screenToCanvasX(e.clientX, canvas.getBoundingClientRect());
  });

  gameLifecycle.addEventListener(canvas, 'mousemove', (e) => {
    if (isDragging) {
      mouseX = screenToCanvasX(e.clientX, canvas.getBoundingClientRect());
    }
  });

  gameLifecycle.addEventListener(canvas, 'mouseup', () => {
    isDragging = false;
  });

  gameLifecycle.addEventListener(canvas, 'mouseleave', () => {
    isDragging = false;
  });

  // Touch events (Mobile - Relative positioning for better experience)
  // Robust multi-touch handling: Track specific finger ID
  /* v8 ignore start */
  gameLifecycle.addEventListener(canvas, 'touchstart', (e) => {
    // Não prevenir default aqui para permitir que game.ts trate o game over
    if (gameStateRef && !gameStateRef.isGameOver) {
      // Check if touch is not on UI elements (like Super Cannon button)
      const target = e.target as HTMLElement;
      if (target.tagName !== 'BUTTON') {
        e.preventDefault();
      }
    }

    // Only accept a new touch if we aren't already dragging
    if (activeTouchId === null && e.changedTouches.length > 0) {
      const touch = e.changedTouches[0];
      activeTouchId = touch.identifier;

      const rect = canvas.getBoundingClientRect();
      const touchX = screenToCanvasX(touch.clientX, rect);

      touchStartX = touchX;
      armyStartX = mouseX; // Anchor to current position
      isDragging = true;

      // Start virtual joystick for visualization
      virtualJoystick.start(touch.clientX, touch.clientY);

      // Visual Feedback
      if (onTouchEffect) {
          onTouchEffect(touch.clientX, touch.clientY);
      }
    }
  }, { passive: false });

  gameLifecycle.addEventListener(canvas, 'touchmove', (e) => {
    if (gameStateRef && !gameStateRef.isGameOver) {
       e.preventDefault(); // Stop scrolling/zooming
    }

    if (activeTouchId !== null) {
      // Find the active touch
      for (let i = 0; i < e.changedTouches.length; i++) {
        if (e.changedTouches[i].identifier === activeTouchId) {
          const touch = e.changedTouches[i];
          const rect = canvas.getBoundingClientRect();
          const currentTouchX = screenToCanvasX(touch.clientX, rect);

          // Relative movement
          const delta = currentTouchX - touchStartX;

          let newX = armyStartX + delta * SENSITIVITY;

          // Clamp to screen bounds
          newX = Math.max(0, Math.min(BASE_WIDTH, newX));

          mouseX = newX;

          // Joystick visual update
          virtualJoystick.move(touch.clientX, touch.clientY);
          break;
        }
      }
    }
  }, { passive: false });

  gameLifecycle.addEventListener(canvas, 'touchend', (e) => {
    if (activeTouchId !== null) {
      for (let i = 0; i < e.changedTouches.length; i++) {
        if (e.changedTouches[i].identifier === activeTouchId) {
          activeTouchId = null;
          isDragging = false;
          virtualJoystick.end();
          break;
        }
      }
    }
  });
  /* v8 ignore stop */

  /* v8 ignore start */
  gameLifecycle.addEventListener(canvas, 'touchcancel', (e) => {
    if (activeTouchId !== null) {
      for (let i = 0; i < e.changedTouches.length; i++) {
        if (e.changedTouches[i].identifier === activeTouchId) {
          activeTouchId = null;
          isDragging = false;
          virtualJoystick.end();
          break;
        }
      }
    }
  });
  /* v8 ignore stop */

  // Keyboard (desktop): only tracks which keys are down; updateKeyboardMovement() moves the army
  gameLifecycle.addEventListener(document, 'keydown', (e) => {
    const key = e.key.toLowerCase();
    if (key in KEY_DIRECTION && !e.ctrlKey && !e.metaKey && !e.altKey) heldKeys.add(key);
  });
  gameLifecycle.addEventListener(document, 'keyup', (e) => {
    heldKeys.delete(e.key.toLowerCase());
  });
  // A keyup is never delivered to a window that lost focus
  gameLifecycle.addEventListener(window, 'blur', () => heldKeys.clear());
}

export function initializeMousePosition(canvasWidth: number): void {
  mouseX = canvasWidth / 2;
}
