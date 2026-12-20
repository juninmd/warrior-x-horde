/**
 * Particle System for visual effects.
 * Handles explosions, trails, and other temporary visual elements.
 */

import { Particle } from './particle.js';

export class ParticleSystem {
    constructor(poolSize = 2000) {
        this.pool = Array.from({ length: poolSize }, () => new Particle());
        this.activeParticles = [];
        this._free = [...this.pool];
        this._recycleIndex = 0;
    }

    _getParticle() {
        if (this._free.length > 0) {
            const p = this._free.pop();
            this.activeParticles.push(p);
            return p;
        }
        if (this.activeParticles.length === 0) {
            const p = new Particle();
            this.activeParticles.push(p);
            return p;
        }
        // Pool exhausted: recycle active particles round-robin, already in activeParticles.
        const p = this.activeParticles[this._recycleIndex];
        this._recycleIndex = (this._recycleIndex + 1) % this.activeParticles.length;
        p.active = false;
        return p;
    }

    emitExplosion(x, y, color, count = 20) {
        for (let i = 0; i < count; i++) {
            const p = this._getParticle();
            p.init(x, y, color, 5, 30);
        }
    }

    emitDash(x, y, color, vx = 0, vy = 0) {
        // Calculate the opposite direction of the player's movement
        const speed = Math.hypot(vx, vy);
        const nx = speed > 0 ? -vx / speed : Math.cos(Math.random() * Math.PI * 2);
        const ny = speed > 0 ? -vy / speed : Math.sin(Math.random() * Math.PI * 2);

        // Emit a richer burst of cyberpunk-colored particles
        const dashColors = [color, '#00ffcc', '#ff00ff', '#ffffff'];
        const numParticles = 25;

        for (let i = 0; i < numParticles; i++) {
            const p = this._getParticle();

            // Random spread angle (cone opposite to movement)
            const spread = (Math.random() - 0.5) * Math.PI;
            const angle = Math.atan2(ny, nx) + spread;

            // Randomly pick a color from the cyberpunk palette
            const pColor = dashColors[Math.floor(Math.random() * dashColors.length)];

            p.init(x, y, pColor, Math.random() * 5 + 2, Math.random() * 15 + 15, Math.random() * 1.5 + 0.5);

            // Override init velocity to point in the cone direction
            const pSpeed = Math.random() * 6 + 2;
            p.velocity.x = Math.cos(angle) * pSpeed;
            p.velocity.y = Math.sin(angle) * pSpeed;

            // Vary shapes for a glitched/cyberpunk look
            p.shape = Math.random() > 0.5 ? 'square' : 'line';
        }
    }

    emitGlitchEffect(x, y, color, count = 30) {
        for (let i = 0; i < count; i++) {
            const p = this._getParticle();
            // High speed, short life, square shape for glitch effect
            p.init(x, y, color, 8, 15, 2);
            p.shape = 'square';
            p.rotationSpeed = (Math.random() - 0.5) * 1.5; // fast spin
        }
    }

    emit(x, y, color, count, speed, size, life) {
        for (let i = 0; i < count; i++) {
            const p = this._getParticle();
            const sizeMultiplier = size ? (0.5 + Math.random()) * size / 2 : 1;
            p.init(x, y, color, speed, life, sizeMultiplier);
        }
    }

    update() {
        for (let i = this.activeParticles.length - 1; i >= 0; i--) {
            const p = this.activeParticles[i];
            p.update();
            if (p.life <= 0) {
                p.active = false;
                // Swap with last element and pop to avoid O(N) splice
                const last = this.activeParticles.pop();
                if (i < this.activeParticles.length) this.activeParticles[i] = last;
                this._free.push(p);
            }
        }
    }

    draw(ctx) {
        // Grouping particles isn't highly beneficial since each has its own translate/rotate/alpha.
        // We will just iterate and draw to keep it clean.
        for (let i = 0; i < this.activeParticles.length; i++) {
            this.activeParticles[i].draw(ctx);
        }
    }
}
