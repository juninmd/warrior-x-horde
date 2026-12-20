import { gameRuntime } from './runtime.js';
/**
 * Manages the Database Modal interaction and content population.
 */
export class DatabaseUI {
    /**
     * @param {import('./lore_system.js').LoreSystem} loreSystem - The lore system instance.
     */
    constructor(loreSystem) {
        this.loreSystem = loreSystem;
        this.modal = document.getElementById('database-modal');
        this.openBtn = document.getElementById('database-btn');
        this.closeBtn = document.getElementById('close-db-btn');
        this.loreList = document.getElementById('lore-list');

        this._initListeners();
    }

    _initListeners() {
        if (this.openBtn) {
            this.openBtn.addEventListener('click', () => this.open());
        }
        if (this.closeBtn) {
            this.closeBtn.addEventListener('click', () => this.close());
        }
        if (this.modal) {
            this.modal.addEventListener('click', (e) => {
                if (e.target === this.modal) this.close();
            });
        }
        gameRuntime.addEventListener(document, 'keydown', (e) => {
            if (e.key === 'Escape' && this.modal && !this.modal.classList.contains('hidden')) {
                this.close();
            }
        });
    }

    open() {
        if (!this.modal) return;
        this.populateLore();
        this.modal.classList.remove('hidden');
        this.closeBtn?.focus();
    }

    close() {
        if (!this.modal) return;
        this.modal.classList.add('hidden');
        this.openBtn?.focus();
    }

    populateLore() {
        if (!this.loreList) return;
        this.loreList.innerHTML = '';

        // Ensure we have access to fragments
        const fragments = this.loreSystem.fragments || [];

        fragments.forEach(fragment => {
            const isUnlocked = this.loreSystem.isUnlocked(fragment.id);
            const entry = document.createElement('div');
            entry.className = 'lore-entry';

            if (!isUnlocked) {
                 entry.classList.add('locked');
                 entry.textContent = `LOG 0x${fragment.id.toString(16).toUpperCase().padStart(2, '0')}: [ENCRYPTED DATA]`;
            } else {
                 entry.textContent = fragment.text;
            }
            this.loreList.appendChild(entry);
        });
    }
}
