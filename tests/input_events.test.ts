import { describe, it, expect, vi, beforeEach, afterEach, beforeAll } from 'vitest';
import { setupInput, getMouseX, initializeMousePosition, resetInput, updateKeyboardMovement } from '../src/input';
import { KEYBOARD_SPEED } from '../src/constants';

describe('Input Events', () => {
  let canvas: HTMLCanvasElement;
  let mockBoundingRect: DOMRect;

  beforeAll(() => {
    canvas = document.createElement('canvas');
    canvas.id = 'gameCanvas';
    canvas.width = 480;
    mockBoundingRect = { left: 0, width: 480 } as DOMRect;
    vi.spyOn(canvas, 'getBoundingClientRect').mockReturnValue(mockBoundingRect);
    document.body.appendChild(canvas);

    setupInput(canvas);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('should handle mouse events', () => {
    // Initial position
    initializeMousePosition(480);
    expect(getMouseX()).toBe(240);

    // mousedown
    canvas.dispatchEvent(new MouseEvent('mousedown', { clientX: 100 }));
    expect(getMouseX()).toBe(100);

    // mousemove (dragging)
    canvas.dispatchEvent(new MouseEvent('mousemove', { clientX: 150 }));
    expect(getMouseX()).toBe(150);

    // mouseup
    canvas.dispatchEvent(new MouseEvent('mouseup'));

    // mousemove (not dragging)
    canvas.dispatchEvent(new MouseEvent('mousemove', { clientX: 200 }));
    expect(getMouseX()).toBe(150); // should not change
  });

  describe('keyboard', () => {
    const STEP = 1000 / 60;
    const press = (key: string, init: KeyboardEventInit = {}) => document.dispatchEvent(new KeyboardEvent('keydown', { key, ...init }));
    const release = (key: string) => document.dispatchEvent(new KeyboardEvent('keyup', { key }));
    const run = (steps: number, minX?: number, maxX?: number) => {
      for (let i = 0; i < steps; i++) updateKeyboardMovement(STEP, minX, maxX);
    };

    beforeEach(() => {
      resetInput();
      initializeMousePosition(480);
    });

    it.each([['ArrowRight', 1], ['d', 1], ['D', 1], ['ArrowLeft', -1], ['a', -1], ['A', -1]])(
      'moves continuously while %s is held, without OS key repeat',
      (key, direction) => {
        press(key);
        run(15); // 250 ms
        expect(getMouseX()).toBeCloseTo(240 + direction * KEYBOARD_SPEED * 0.25, 3);
        release(key);
        run(15);
        expect(getMouseX()).toBeCloseTo(240 + direction * KEYBOARD_SPEED * 0.25, 3);
      },
    );

    it('does not go faster when the OS repeats the key or both aliases are held', () => {
      press('ArrowRight');
      for (let i = 0; i < 20; i++) press('ArrowRight', { repeat: true });
      press('d');
      run(15);
      expect(getMouseX()).toBeCloseTo(240 + KEYBOARD_SPEED * 0.25, 3);
    });

    it('cancels opposite keys and resumes when one is released', () => {
      press('ArrowLeft');
      press('ArrowRight');
      run(30);
      expect(getMouseX()).toBe(240);
      release('ArrowLeft');
      run(6);
      expect(getMouseX()).toBeGreaterThan(240);
    });

    it('stops at the playable edge so the way back is immediate', () => {
      press('ArrowLeft');
      run(120, 50, 430);
      expect(getMouseX()).toBe(50);
      release('ArrowLeft');
      press('ArrowRight');
      run(1, 50, 430);
      expect(getMouseX()).toBeGreaterThan(50);
      run(120);
      expect(getMouseX()).toBe(480);
    });

    it('ignores browser shortcuts and forgets held keys when the window loses focus', () => {
      press('d', { ctrlKey: true });
      press('a', { metaKey: true });
      press('ArrowLeft', { altKey: true });
      run(10);
      expect(getMouseX()).toBe(240);

      press('ArrowRight');
      window.dispatchEvent(new Event('blur'));
      run(10);
      expect(getMouseX()).toBe(240);
    });

    it('does not leave the mouse stuck dragging the army', () => {
      press('ArrowRight');
      release('ArrowRight');
      canvas.dispatchEvent(new MouseEvent('mousemove', { clientX: 20 }));
      expect(getMouseX()).toBe(240);
    });
  });
});
