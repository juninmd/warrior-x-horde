// utils.ts - Shared Helper Functions
import { Army } from './types';
import { THEMES, ThemeConfig } from './constants';

// --- Math & Color Utilities ---

/**
 * Darkens or lightens a hex color
 * @param color Hex color (e.g., "#FF0000")
 * @param percent Percentage to shade (-100 to 100). Positive lightens, negative darkens.
 */
export function shadeColor(color: string, percent: number): string {
  // Basic validation to avoid crashes
  if (!color || !color.startsWith('#') || color.length < 7) return color;

  const num = parseInt(color.replace('#', ''), 16);
  const amt = Math.round(2.55 * percent);
  const R = (num >> 16) + amt;
  const G = (num >> 8 & 0x00FF) + amt;
  const B = (num & 0x0000FF) + amt;
  return '#' + (0x1000000 + (R < 255 ? R < 1 ? 0 : R : 255) * 0x10000 +
    (G < 255 ? G < 1 ? 0 : G : 255) * 0x100 +
    (B < 255 ? B < 1 ? 0 : B : 255)).toString(16).slice(1);
}

// --- Collision & Physics Utilities ---

export interface Rect {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

/**
 * Calculates the bounding box of an army based on its soldiers.
 */
export function getArmyBounds(army: Army): Rect {
  let left = Infinity, right = -Infinity, top = Infinity, bottom = -Infinity;
  let hasAlive = false;
  for (const soldier of army.soldiers) {
    if (soldier.isAlive) {
      hasAlive = true;
      left = Math.min(left, soldier.x - soldier.size);
      right = Math.max(right, soldier.x + soldier.size);
      top = Math.min(top, soldier.y - soldier.size);
      bottom = Math.max(bottom, soldier.y + soldier.size);
    }
  }
  if (!hasAlive) {
    return { left: army.centerX, right: army.centerX, top: army.centerY, bottom: army.centerY };
  }
  return { left, right, top, bottom };
}

/**
 * Checks if two bounding boxes overlap.
 */
export function checkBounds(a: Rect, b: Rect): boolean {
  return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
}

/**
 * Helper to create a rect from a center point and dimensions
 */
export function getEntityBounds(x: number, y: number, width: number, height: number): Rect {
  return {
    left: x,
    right: x + width,
    top: y,
    bottom: y + height
  };
}

// --- Biome Utilities ---

export function getBiomeColors(level: number): ThemeConfig {
  // 1-10 are predefined
  if (THEMES[level]) {
    return THEMES[level];
  }

  // For levels > 10, cycle through themes 1-10 or generate procedural
  // Simple cycling for now, maybe with a twist later
  // Formula: ((level - 1) % 10) + 1
  // This maps 11 -> 1, 12 -> 2, etc.
  const themeIndex = ((level - 1) % 10) + 1;
  return THEMES[themeIndex];
}

// --- Array Utilities ---

/**
 * Removes an element from an array in O(1) time by swapping it with the last element.
 * WARNING: Does NOT preserve array order. Use only when order is irrelevant.
 * @param array The array to modify
 * @param index The index of the element to remove
 */
export function fastRemove<T>(array: T[], index: number): void {
  if (index < 0 || index >= array.length) return;
  const lastIndex = array.length - 1;
  if (index !== lastIndex) {
    array[index] = array[lastIndex];
  }
  array.pop();
}

/** Run duration as MM:SS; minutes keep counting past 60 (an ISO clock would wrap to 00). */
export function formatRunTime(ms: number): string {
    const total = Math.max(0, Math.floor(ms / 1000));
    return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}
