/**
 * Per-session lifecycle tracker for Kernel.io. Every timer, animation frame
 * and global listener created by the game flows through this object so the
 * unified arcade shell can tear the session down without leftovers.
 */
class GameRuntime {
    constructor() {
        this.controller = new AbortController();
        this.timeouts = new Set();
        this.intervals = new Set();
        this.rafs = new Set();
        this.active = false;
    }

    reset() {
        this.destroy();
        this.controller = new AbortController();
        this.active = true;
    }

    setTimeout(fn, ms) {
        const id = setTimeout(() => {
            this.timeouts.delete(id);
            fn();
        }, ms);
        this.timeouts.add(id);
        return id;
    }

    clearTimeout(id) {
        this.timeouts.delete(id);
        clearTimeout(id);
    }

    setInterval(fn, ms) {
        const id = setInterval(fn, ms);
        this.intervals.add(id);
        return id;
    }

    clearInterval(id) {
        this.intervals.delete(id);
        clearInterval(id);
    }

    requestAnimationFrame(fn) {
        const id = requestAnimationFrame((time) => {
            this.rafs.delete(id);
            fn(time);
        });
        this.rafs.add(id);
        return id;
    }

    cancelAnimationFrame(id) {
        this.rafs.delete(id);
        cancelAnimationFrame(id);
    }

    addEventListener(target, type, listener, options) {
        const opts = typeof options === 'object' && options
            ? { ...options, signal: this.controller.signal }
            : { signal: this.controller.signal };
        target.addEventListener(type, listener, opts);
    }

    destroy() {
        this.active = false;
        this.controller.abort();
        for (const id of this.timeouts) clearTimeout(id);
        for (const id of this.intervals) clearInterval(id);
        for (const id of this.rafs) cancelAnimationFrame(id);
        this.timeouts.clear();
        this.intervals.clear();
        this.rafs.clear();
    }
}

export const gameRuntime = new GameRuntime();
