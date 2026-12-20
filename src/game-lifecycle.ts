// Tracks timers, animation frames and listeners created by an active game so
// switching back to the arcade menu can tear everything down deterministically.
export class GameLifecycle {
  private controller = new AbortController();
  private timeouts = new Set<ReturnType<typeof setTimeout>>();
  private intervals = new Set<ReturnType<typeof setInterval>>();
  private frames = new Set<number>();

  get signal(): AbortSignal {
    return this.controller.signal;
  }

  reset(): void {
    this.destroy();
    this.controller = new AbortController();
  }

  destroy(): void {
    this.controller.abort();
    for (const id of this.timeouts) clearTimeout(id);
    for (const id of this.intervals) clearInterval(id);
    for (const id of this.frames) cancelAnimationFrame(id);
    this.timeouts.clear();
    this.intervals.clear();
    this.frames.clear();
  }

  setTimeout(handler: () => void, ms?: number): ReturnType<typeof setTimeout> {
    const id = setTimeout(() => {
      this.timeouts.delete(id);
      handler();
    }, ms);
    this.timeouts.add(id);
    return id;
  }

  clearTimeout(id: ReturnType<typeof setTimeout>): void {
    this.timeouts.delete(id);
    clearTimeout(id);
  }

  setInterval(handler: () => void, ms?: number): ReturnType<typeof setInterval> {
    const id = setInterval(handler, ms);
    this.intervals.add(id);
    return id;
  }

  clearInterval(id: ReturnType<typeof setInterval>): void {
    this.intervals.delete(id);
    clearInterval(id);
  }

  requestAnimationFrame(callback: FrameRequestCallback): number {
    let id = 0;
    let active = true;
    id = requestAnimationFrame((time) => {
      active = false;
      this.frames.delete(id);
      callback(time);
    });
    if (active) this.frames.add(id);
    return id;
  }

  cancelAnimationFrame(id: number): void {
    this.frames.delete(id);
    cancelAnimationFrame(id);
  }

  addEventListener<K extends keyof WindowEventMap>(
    target: Window, type: K, listener: (event: WindowEventMap[K]) => void, options?: AddEventListenerOptions | boolean,
  ): void;
  addEventListener<K extends keyof DocumentEventMap>(
    target: Document, type: K, listener: (event: DocumentEventMap[K]) => void, options?: AddEventListenerOptions | boolean,
  ): void;
  addEventListener<K extends keyof HTMLElementEventMap>(
    target: HTMLElement, type: K, listener: (event: HTMLElementEventMap[K]) => void, options?: AddEventListenerOptions | boolean,
  ): void;
  addEventListener(
    target: EventTarget,
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: AddEventListenerOptions | boolean,
  ): void;
  addEventListener(
    target: EventTarget,
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: AddEventListenerOptions | boolean,
  ): void {
    const opts = typeof options === 'object'
      ? { ...options, signal: this.signal }
      : { signal: this.signal };
    target.addEventListener(type, listener, opts);
  }
}

export const gameLifecycle = new GameLifecycle();
