// Markup for Agar (Kernel.io / Neon-Phage), extracted from the original index.html.
export const AGAR_MARKUP = `<!-- Game Layer -->
    <canvas id="gameCanvas"></canvas>

    <!-- UI Layer -->
    <div id="ui-layer">
        <div class="crt-overlay"></div>
        <div class="scanlines"></div>
        <div id="terminal-ticker" class="terminal-ticker hidden"></div>
        <div id="fps-counter" class="hidden">60 FPS</div>
        <div id="integrity-container" class="hidden digital-noise-panel">
            <span id="integrity-text">SYSTEM INTEGRITY</span>
            <div id="integrity-bar"></div>
        </div>

        <div id="score-board" class="hidden digital-noise-panel">
            <span class="hud-label">DATA</span><span id="score-display">0 KB</span>
        </div>

        <div id="leaderboard" class="neon-glow hidden digital-noise-panel">
            <h3>LEADERBOARD</h3>
            <ol id="leaderboard-list"></ol>
        </div>

        <div id="ability-hud" class="hidden digital-noise-panel">
            <div id="ability-icon">
                <span id="ability-key">E</span>
                <div id="ability-overlay"></div>
            </div>
            <span id="ability-label">ABILITY</span>
        </div>

        <div id="minimap-container" class="hidden">
            <canvas id="minimap-canvas" width="150" height="150"></canvas>
        </div>

        <div id="warning-message" class="hidden">
            ⚠️ ALERT: FIREWALL DETECTED ⚠️
            <p class="sub-warning">PURGE PROTOCOL ACTIVE</p>
        </div>

        <div id="start-screen" class="overlay active">
            <header class="start-header">
                <h1 class="glitch-text" data-text="NEON-PHAGE: RECOMPILE">NEON-PHAGE: RECOMPILE</h1>
                <p class="subtitle">BACKUP PROTOCOL INITIATED</p>
                <p class="lore-text">Your mission: Accumulate 5000 KB of data to force the Recompile.</p>
            </header>

            <div class="start-main">
                <section class="start-panel protocol-panel">
                <h2 class="panel-title">// SELECT PROTOCOL</h2>
                <div id="protocol-selection">
                    <div class="protocol-card" data-id="BASTION">
                        <h3>BASTION</h3>
                        <p>HIGH DEFENSE</p>
                    </div>
                    <div class="protocol-card selected" data-id="HACKER">
                        <h3>HACKER</h3>
                        <p>BALANCED</p>
                    </div>
                    <div class="protocol-card" data-id="PHANTOM">
                        <h3>PHANTOM</h3>
                        <p>SPEED</p>
                    </div>
                    <div class="protocol-card" data-id="VIRAL">
                        <h3>VIRAL</h3>
                        <p>HIGH RISK</p>
                    </div>
                    <div class="protocol-card" data-id="CYPHER">
                        <h3>CYPHER</h3>
                        <p>TEMPORAL CONTROL</p>
                    </div>
                    <div class="protocol-card" data-id="ARCHITECT">
                        <h3>ARCHITECT</h3>
                        <p>SOURCE CODE</p>
                    </div>
                    <div class="protocol-card hidden" data-id="OMNI" id="omni-protocol-card">
                        <h3>OMNI</h3>
                        <p>THE AWAKENING</p>
                    </div>
                    <div class="protocol-card" data-id="STALKER">
                        <h3>STALKER</h3>
                        <p>STEALTH PROTOCOL</p>
                    </div>
                    <div class="protocol-card" data-id="SYMBIOTE">
                        <h3>SYMBIOTE</h3>
                        <p>BIO-DIGITAL STRAIN</p>
                    </div>
                    <div class="protocol-card protocol-card--eclipse" data-id="ECLIPSE">
                        <h3>ECLIPSE</h3>
                        <p>PHASE SHIFT</p>
                    </div>
                    <div class="protocol-card protocol-card--soulbound" data-id="SOULBOUND">
                        <h3>SOULBOUND</h3>
                        <p>SOUL STORM</p>
                    </div>
                    <div class="protocol-card protocol-card--syndicate" data-id="SYNDICATE">
                        <h3>SYNDICATE</h3>
                        <p>MERCENARY</p>
                    </div>
                    <div class="protocol-card protocol-card--mirage" data-id="MIRAGE">
                        <h3>MIRAGE</h3>
                        <p>HOLOGRAM DECOYS</p>
                    </div>
                    <div class="protocol-card" data-id="CHRONOS">
                        <h3>CHRONOS</h3>
                        <p>TIME REVERSAL</p>
                    </div>
                    <div class="protocol-card protocol-card--astral" data-id="ASTRAL">
                        <h3>ASTRAL</h3>
                        <p>STAR LIGHT</p>
                    </div>
                    <div class="protocol-card protocol-card--swarm" data-id="SWARM">
                        <h3>SWARM</h3>
                        <p>HIVE MIND</p>
                    </div>
                    <div class="protocol-card" data-id="NEXUS">
                        <h3>NEXUS</h3>
                        <p>CORE STRUCTURE</p>
                    </div>
                    <div class="protocol-card" data-id="AEON">
                        <h3>AEON</h3>
                        <p>TIME ANCHOR</p>
                    </div>
                    <div class="protocol-card" data-id="FORGE">
                        <h3>FORGE</h3>
                        <p>THE QUANTUM ANVIL</p>
                    </div>
                    <div class="protocol-card" data-id="SYNAPSE">
                        <h3>SYNAPSE</h3>
                        <p>NEURAL OVERRIDE</p>
                    </div>
                    <div class="protocol-card" data-id="KINETIC">
                        <h3>KINETIC</h3>
                        <p>MOMENTUM SHOCKWAVE</p>
                    </div>
                    <div class="protocol-card" data-id="MAGNETAR">
                        <h3>MAGNETAR</h3>
                        <p>GRAVITATIONAL PULL</p>
                    </div>
                    <div class="protocol-card" data-id="VAMPYR">
                        <h3>VAMPYR</h3>
                        <p>CRIMSON HARVEST</p>
                    </div>
                    <div class="protocol-card" data-id="BREAKER">
                        <h3>BREAKER</h3>
                        <p>ARMOR PIERCING</p>
                    </div>
                    <div class="protocol-card" data-id="HARVEST">
                        <h3>HARVEST</h3>
                        <p>DATA REAPING</p>
                    </div>
                    <div class="protocol-card" data-id="SPECTER">
                        <h3>SPECTER</h3>
                        <p>GHOST WALK</p>
                    </div>
                    <div class="protocol-card" data-id="QUANTUM">
                        <h3>QUANTUM</h3>
                        <p>ENTANGLEMENT</p>
                    </div>
                </div>
                <p id="protocol-desc" class="protocol-desc" aria-live="polite"></p>
            </section>

            <aside class="start-panel config-panel">
                <div id="mutation-toggles" class="mutation-container">
                    <h2 class="panel-title panel-title--magenta">🧪 MUTATION ENGINE</h2>
                    <label class="mutation-btn"><input type="checkbox" id="mut-chaos" value="chaos-mode"> CHAOS MODE</label>
                    <label class="mutation-btn"><input type="checkbox" id="mut-scarcity" value="scarcity"> SCARCITY</label>
                    <label class="mutation-btn"><input type="checkbox" id="mut-gigantism" value="gigantism"> GIGANTISM</label>
                    <label class="mutation-btn"><input type="checkbox" id="mut-hyper-decay" value="hyper-decay"> HYPER DECAY</label>
                </div>

                <div id="skin-selection">
                    <label for="skin-selector" class="panel-title">SKIN</label>
                    <select id="skin-selector">
                        <option value="DEFAULT">DEFAULT NEON</option>
                        <option value="GLITCH">GLITCHED</option>
                        <option value="MATRIX">DATA STREAM</option>
                        <option value="NEON_PULSE">NEON PULSE</option>
                    </select>
                </div>

                <h2 class="panel-title">PILOT</h2>
                <input type="text" id="player-name" placeholder="PILOT NAME" maxlength="12" aria-label="Pilot name">
                <input type="text" id="room-id" placeholder="ROOM ID (OPTIONAL)" maxlength="12" aria-label="Room ID (optional)">
                <button id="start-btn">EXECUTE BOOT SEQUENCE</button>
                <button id="database-btn" class="secondary-btn">ACCESS ARCHIVES</button>
            </aside>
            </div>
        </div>

        <div id="database-modal" class="hidden" role="dialog" aria-modal="true" aria-labelledby="archives-title">
            <div class="modal-content">
                <button id="close-db-btn" aria-label="Close system archives">X</button>
                <h2 id="archives-title">SYSTEM ARCHIVES</h2>

                <div class="db-section">
                    <h3>// LORE ARCHIVE</h3>
                    <div id="lore-list"></div>
                </div>

                <div class="db-section">
                    <h3>// ENTITIES</h3>
                    <ul>
                        <li style="color: #FF4444"><strong>SEEKER (Red):</strong> Fast hunters. Avoid if they are larger.</li>
                        <li style="color: #4444FF"><strong>WARDEN (Blue):</strong> Slow and massive. Sector defenders.</li>
                        <li style="color: #00FF41"><strong>GLITCH (Green):</strong> Unstable. Can teleport.</li>
                        <li class="db-danger" style="color: #FF0000;"><strong>CORRUPTER (Dark):</strong> ⚠️ DANGER ⚠️<br>
                        "Trojan Horse". If you eat one, your data will be corrupted. Causes massive mass loss if ingested, even if you are larger.</li>
                        <li style="color: #FFD700"><strong>CACHE (Golden):</strong> Old data. Massive bonus.</li>
                        <li style="color: #FFD700"><strong>CYPHER (Golden):</strong> Temporal Protocol. Manipulates the system clock.</li>
                    </ul>
                </div>

                <div class="db-section">
                    <h3>// EVENTS (ALERT)</h3>
                    <p class="db-event"><strong>PURGE (Glitch Storm):</strong> The System will attempt to delete you periodically. The screen will invert and <strong>Seekers Elite</strong> will appear. SURVIVE.</p>
                </div>

                <div class="db-section">
                    <h3>// CONTROLS</h3>
                    <p><strong>MOUSE:</strong> Movement</p>
                    <p><strong>SPACE:</strong> Dash (Eject mass for boost)</p>
                    <p><strong>E:</strong> Protocol ability</p>
                    <p><strong>WHEEL:</strong> Tactical zoom</p>
                </div>
            </div>
        </div>

        <button id="mobile-dash-btn" class="hidden">DASH</button>

        <!-- Mobile Joystick -->
        <div id="joystick-base" class="hidden">
            <div id="joystick-stick"></div>
        </div>

        <div id="game-over-screen" class="overlay hidden digital-noise-panel post-mortem-panel">
            <h1 class="error-text">SYSTEM FAILURE</h1>
            <p>Integrity Compromised or Code Overwritten.</p>
            <p>Saved Data: <span id="final-score">0</span> KB</p>
            <button id="restart-btn">TRY AGAIN</button>
        </div>

        <div id="win-screen" class="overlay hidden digital-noise-panel post-mortem-panel">
            <h1 class="win-text">RECOMPILE COMPLETE</h1>
            <p>The system has been rebooted successfully.</p>
            <p>You saved the Mainframe.</p>
            <button id="win-btn">NEW SIMULATION</button>
        </div>

        <div id="true-win-screen" class="overlay hidden digital-noise-panel post-mortem-panel">
            <div class="true-win-content">
                <h1 class="omni-text">OMNI AWAKENING</h1>
                <p class="omni-lead">The Mainframe is now one with the Void.</p>
                <p class="omni-sub">All archives have been assimilated.</p>
                <p class="omni-sub">You are no longer a program. You are the System.</p>
                <button id="true-win-btn">RESTART</button>
            </div>
        </div>
    </div>`;
