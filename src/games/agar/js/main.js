import { gameRuntime } from './runtime.js';
import { InputHandler } from './input.js';
import { Renderer } from './renderer.js';
import { UIManager } from './ui.js';
import { Game } from './game.js';
import { LoreSystem } from './lore_system.js';
import { DatabaseUI } from './database_ui.js';
import { BootSequence } from './boot_sequence.js';
import { PowerUp } from './powerup.js';
import { Food } from './food.js';
import { Bot } from './bot.js';

let activeSession = null;
let activeBoot = null;
let sessionActive = false;

function initGame() {
    if (!sessionActive || !gameRuntime.active) return;
    const canvas = document.getElementById('gameCanvas');
    const mobileDashBtn = document.getElementById('mobile-dash-btn');
    if (!canvas) return;

    function resize() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    gameRuntime.addEventListener(window, 'resize', resize);
    resize();
    const ctx = canvas.getContext('2d');

    const input = new InputHandler(canvas, mobileDashBtn);
    const renderer = new Renderer(canvas, ctx);
    const ui = new UIManager();
    const loreSystem = new LoreSystem();
    const databaseUI = new DatabaseUI(loreSystem);

    ui.checkOmniUnlock(loreSystem);

    const game = new Game(canvas, renderer, input, ui, loreSystem);
    activeSession = { game, databaseUI };

    // Expose for testing/debugging
    Object.defineProperties(window, {
        game: { get: () => game, configurable: true },
        player: { get: () => game.player, configurable: true },
        bots: { get: () => game.bots, configurable: true },
        foods: { get: () => game.foods, configurable: true },
        firewall: { get: () => game.firewall, configurable: true },
        particleSystem: { get: () => game.particleSystem, configurable: true },
        triggerPurge: { get: () => game.triggerPurge.bind(game), configurable: true },
        loreSystem: { get: () => loreSystem, configurable: true }
    });

    console.log("[SYSTEM] Game Initialized");
}

export function startAgarGame() {
    sessionActive = true;
    gameRuntime.reset();

    window.PowerUp = PowerUp;
    window.Bot = Bot;
    window.Food = Food;

    activeBoot = new BootSequence(initGame);
    activeBoot.start();
}

export function stopAgarGame() {
    sessionActive = false;
    activeBoot?.cancel();
    activeBoot = null;
    activeSession?.game?.destroy();
    activeSession = null;
    gameRuntime.destroy();

    delete window.game;
    delete window.player;
    delete window.bots;
    delete window.foods;
    delete window.firewall;
    delete window.particleSystem;
    delete window.triggerPurge;
    delete window.loreSystem;
    delete window.PowerUp;
    delete window.Bot;
    delete window.Food;

    document.body.classList.remove('glitch-mode');
    document.querySelectorAll('.boot-screen, .narrative-toast, .lore-popup, .raid-warning, .purge-alert, .corruption-alert').forEach(el => el.remove());
}
