// Markup for Warrior x Horde, extracted from the original index.html.
export const WARRIOR_MARKUP = `<div class="game-container">
    <h1 class="game-title">⚔️ Crowd Runner ⚔️</h1>
    <p class="game-subtitle">Multiplique seu exército e destrua as hordas!</p>

    <div class="game-canvas-wrapper">
        <canvas id="gameCanvas" width="480" height="800" role="img" aria-label="Área do jogo"></canvas>

        <div class="top-controls">
          <button id="pauseBtnTop" class="icon-btn" title="Pausar (P)" aria-label="Pausar">⏸️</button>
          <button id="settingsBtn" class="icon-btn" title="Configurações" aria-label="Configurações">⚙️</button>
        </div>

        <!-- Start Screen Overlay -->
        <div id="startScreen" class="glass-overlay active">
            <div class="start-screen-content">
                <div class="game-logo">WARRIOR <br>X<br> HORDE</div>
                <p class="start-screen-description">Lidere seu exército contra a invasão alienígena!</p>

                <div class="tutorial-hand">
                    <div class="hand-icon">👆</div>
                    <div class="hand-text">ARRASTE PARA MOVER</div>
                </div>

                <ol class="how-to" aria-label="Como jogar">
                    <li><span class="how-to-ico">👆</span><span><b>Arraste</b> na tela (ou use <b>A/D</b> e setas) para mover o exército.</span></li>
                    <li><span class="how-to-ico">🚪</span><span><b>Portais verdes/azuis</b> multiplicam suas tropas. <b>Vermelhos</b> as reduzem.</span></li>
                    <li><span class="how-to-ico">🔫</span><span>Seus soldados <b>atiram sozinhos</b>. Elimine as hordas antes que cheguem.</span></li>
                    <li><span class="how-to-ico">💰</span><span>Ganhe moedas e use a <b>loja à direita</b>. Use o <b>⚡ SUPER</b> à esquerda.</span></li>
                </ol>

                <button class="start-btn" id="startBtnOverlay">JOGAR AGORA</button>
                <button class="story-link-btn" id="storyBtn" type="button">📖 Ver a história</button>
            </div>
        </div>
    </div>

    <div class="controls-hint">
      <p>Arraste para mover | A/D ou setas para mover | P para pausar</p>
    </div>

  </div>

  <!-- Story Modal -->
  <div id="storyModal" class="story-modal">
    <div class="story-content">
      <h2>🛸 A Invasão Alienígena 🛸</h2>
      <p>O ano é <span class="highlight">2157</span>. A humanidade prosperava em paz até que naves alienígenas surgiram nos céus.</p>
      <p>Os alienígenas, conhecidos como <span class="highlight">"Os Devoradores"</span>, vieram de uma galáxia distante para colher os recursos da Terra e escravizar a humanidade.</p>
      <p>Uma <span class="highlight">nave-mãe gigantesca</span> paira sobre cada cidade, enviando hordas infinitas de zumbis infectados - humanos transformados pelo vírus alienígena.</p>
      <p>Você lidera o último pelotão de resistência. Atravesse os campos de batalha, recrute novos soldados, e <span class="highlight">destrua a nave-mãe</span> para libertar sua cidade!</p>
      <p>⚔️ <span class="highlight">Multiplique seu exército</span> passando pelos portais verdes e azuis.</p>
      <p>💀 <span class="highlight">Evite os portais vermelhos</span> que diminuem suas tropas.</p>
      <p>🛸 <span class="highlight">No Level 10</span>, enfrente a Nave-Mãe alienígena!</p>
      <button class="story-close-btn">Entendi! Vamos lutar! ⚔️</button>
    </div>
  </div>`;
