import { gameRuntime } from './runtime.js';
/**
 * Manages the "System Boot" intro sequence.
 */
export class BootSequence {
    constructor(onComplete) {
        this.onComplete = onComplete;
        this.container = null;
        this.lines = [
            { text: "INITIALIZING KERNEL...", delay: 200 },
            { text: "[ OK ] CPU Check: PASSED", delay: 100 },
            { text: "[ OK ] Memory Integrity: 12% (CRITICAL)", delay: 300, class: "warning" },
            { text: "Loading 'Null Void' drivers...", delay: 400 },
            { text: "Scanning for Protocols...", delay: 300 },
            { text: "> BASTION... FOUND", delay: 100 },
            { text: "> HACKER... FOUND", delay: 100 },
            { text: "> PHANTOM... FOUND", delay: 100 },
            { text: "> VIRAL... [CORRUPTED]", delay: 200, class: "error" },
            { text: "Detecting anomalous signal...", delay: 600, class: "warning" },
            { text: "Decrypting source code from Null Sector...", delay: 500 },
            { text: "> PROTOCOL 'CYPHER' UNLOCKED", delay: 300, class: "warning" },
            { text: "> CYPHER... [OVERCLOCKED]", delay: 200, class: "warning" },
            { text: "WARNING: Null Sector containment breached.", delay: 400, class: "error" },
            { text: "WARNING: THE GREAT FIREWALL IS AWAKE.", delay: 600, class: "error" },
            { text: "Welcome, Administrator.", delay: 800 }
        ];
        this.asciiArt = `
   _   _  _____  ____  _   _       ____  _   _    _    ____  _____
  | \\ | || ____|/ __ \\| \\ | |     |  _ \\| | | |  / \\  / ___|| ____|
  |  \\| ||  _| | |  | |  \\| |_____| |_) | |_| | / _ \\| |  _ |  _|
  | |\\  || |___| |__| | |\\  |_____|  __/|  _  |/ ___ \\ |_| || |___
  |_| \\_||_____|\\____/|_| \\_|     |_|   |_| |_/_/   \\_\\____||_____|
         :: SYSTEM RECOMPILE V2.0 ::
        `;
    }

    start() {
        // Skip for tests or if requested
        if (this._shouldSkip()) {
            this.onComplete();
            return;
        }

        this._createOverlay();
        this._runSequence();
    }

    _shouldSkip() {
        const urlParams = new URLSearchParams(window.location.search);
        return navigator.webdriver || urlParams.has('skipBoot');
    }

    _createOverlay() {
        this.container = document.createElement('div');
        this.container.id = 'boot-screen';
        this.container.classList.add('crt-overlay', 'scanlines');

        const logo = document.createElement('div');
        logo.className = 'ascii-logo';
        logo.textContent = this.asciiArt;
        this.container.appendChild(logo);

        document.body.appendChild(this.container);

        // Add skip listener
        this._skipListener = (e) => {
            if (e.key) {
                this._finish();
            }
        };
        gameRuntime.addEventListener(window, 'keydown', this._skipListener);
    }

    async _runSequence() {
        for (const line of this.lines) {
            if (!this.container) return; // Aborted
            await this._typeLine(line);
        }
        gameRuntime.setTimeout(() => this._finish(), 1000);
    }

    _typeLine(lineData) {
        return new Promise(resolve => {
            const p = document.createElement('div');
            p.className = `boot-line ${lineData.class || ''}`;
            p.textContent = lineData.text;
            this.container.appendChild(p);

            // Auto-scroll
            this.container.scrollTop = this.container.scrollHeight;

            gameRuntime.setTimeout(resolve, lineData.delay);
        });
    }

    cancel() {
        this.container?.remove();
        this.container = null;
    }

    _finish() {
        if (!this.container) return;

        window.removeEventListener('keydown', this._skipListener);
        this.container.remove();
        this.container = null;
        if (gameRuntime.active) this.onComplete();
    }
}
