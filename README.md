# Warrior X Horde

[![CI](https://github.com/juninmd/warrior-x-horde/actions/workflows/ci.yml/badge.svg)](https://github.com/juninmd/warrior-x-horde/actions/workflows/ci.yml)
[![GitHub Pages](https://img.shields.io/badge/GitHub%20Pages-Deployed-222?logo=github)](https://juninmd.github.io/warrior-x-horde/)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white)

> **[Jogue agora!](https://juninmd.github.io/warrior-x-horde/)** — jogo de ação survivor-like onde você comanda um exército contra hordas de zumbis.

## Sobre

Jogo web em TypeScript (Vite) renderizado em Canvas 2D, com uma camada WebGL via PixiJS v8 para sprites e fallback automático para Canvas 2D quando não há WebGL. Você conduz um pelotão por 10 capítulos, atravessa portais que alteram o exército, enfrenta chefes com 3 fases, escolhe perks após cada chefe e compra reforços na loja com moedas. Também pode ser empacotado como app Android via Capacitor e instalado como PWA.

## Funcionalidades

- **Gameplay survivor-like:** hordas progressivas, 10 capítulos com biomas próprios e chefes com 3 fases; a nave-mãe é o chefe do capítulo 10 e depois o jogo entra em modo infinito.
- **Portais e caixas misteriosas:** portais alteram o exército (`+`, `×`, `-`, `÷`, cadência, dano e super guerreiros), incluindo pares de tabuada; caixas misteriosas podem ser destruídas a tiro ou coletadas por contato para efeitos benéficos ou ruins.
- **Progressão:** 8 perks empilháveis (escolha 1 de 3 após cada chefe), loja com 6 itens e preços dinâmicos, 11 skins de herói desbloqueadas por recorde.
- **Super Cannon:** rajada devastadora com recarga, atalho de teclado e botão dedicado.
- **Inimigos variados:** zumbis `runner`, `tank` e `spitter` (ataque à distância), mini-bosses e projéteis de chefe.
- **Performance:** object pooling (soldados, balas, partículas, textos flutuantes), spatial hash grid para colisões, sprites procedurais e cenário em cache, *fixed timestep* de 60 Hz e `QualityManager` com resolução/efeitos dinâmicos.
- **Mobile e acessibilidade:** toque com joystick virtual, haptics, Wake Lock API, PWA com service worker (`public/sw.js`), modo de alto contraste e rótulos ARIA.
- **Áudio:** `HTMLAudioElement` com clonagem para sons simultâneos, throttle de reprodução e mudo persistido.
- **Build Android:** projeto Capacitor em `android/`.

## Como jogar

| Entrada | Ação |
|---|---|
| Arrastar (mouse ou toque) | Mover o exército |
| `A` / `D` ou `←` / `→` | Mover o exército |
| `Espaço` | Ativar o Super Cannon |
| `P` ou `Esc` | Pausar / retomar |

O disparo é **automático**: os soldados atiram sozinhos no inimigo mais próximo dentro do alcance. Use a loja na coluna direita durante a partida e o botão **⚡ SUPER**. Dica: priorize portais de crescimento, guarde o Super Cannon para hordas/chefes difíceis e fique atento às caixas misteriosas.

## Screenshots

Capturas versionadas em `docs/screenshots/` (os testes E2E gravam novas capturas em `test-results/screenshots/`):

![Tela inicial](docs/screenshots/01-start-screen.png)
![Gameplay](docs/screenshots/02-gameplay.png)

## Requisitos

- Node.js 22 (versão usada no CI)
- pnpm 10.33.2 (campo `packageManager` do `package.json`; o CI usa `--frozen-lockfile` com `pnpm-lock.yaml`)
- Opcional para E2E: Chromium do Playwright (`pnpm exec playwright install chromium`)
- Opcional para Android: Android Studio + JDK/SDK configurados para o projeto Capacitor

## Instalação

```bash
pnpm install
# opcional, para rodar os testes E2E localmente:
pnpm exec playwright install chromium
```

## Configuração

Não há variáveis de ambiente obrigatórias. As opcionais são:

| Variável | Uso |
|---|---|
| `VITE_BASE` | Caminho público base do build Vite. Padrão `/`; o workflow de GitHub Pages usa `/warrior-x-horde/`. |
| `PW_CHROMIUM` | Caminho de um binário Chromium customizado para o Playwright. |

O jogo persiste progresso e preferências em `localStorage` (`crowdHighScore`, `crowdHighScoreDist`, `crowdCoins`, `crowdLeaderboard`, `crowdRunnerSettings`, `crowdHeroSkin`, `crowdRunnerMute`, `wxhIntroSeen`); se o armazenamento estiver bloqueado, a inicialização continua com valores padrão.

## Uso

```bash
pnpm run dev          # servidor de desenvolvimento (Vite, http://localhost:5173)
pnpm run build        # tsc --noEmit + vite build (saída em dist/)
pnpm run preview      # serve o build de produção
pnpm run start        # alias para vite preview
pnpm run cap:sync     # build + cap sync (copia dist/ para o projeto Android)
pnpm run cap:android  # cap:sync + abre o Android Studio
```

## Testes, lint e tipos

```bash
pnpm run lint        # eslint src
pnpm run typecheck   # tsc --noEmit
pnpm test            # vitest em modo watch; use `pnpm exec vitest run` para execução única
pnpm run coverage    # vitest run --coverage; thresholds de 100% (linhas, funções, branches, statements)
pnpm run e2e         # Playwright (tests/e2e); sobe `npm run dev` automaticamente
pnpm run e2e:shots   # Playwright só no projeto chromium (gera imagens)
```

## Arquitetura

- **Entrada:** `index.html` carrega `src/game.ts` via Vite; `src/game.ts` inicializa canvas, input, áudio, UI, Pixi (quando há WebGL) e o loop principal.
- **Loop:** `game.ts` usa timestep fixo de 60 Hz com acumulador. `fixedUpdate` executa câmera/perspectiva, movimento e formação, tiro automático, projéteis de chefe/inimigos, spawns, colisões, perks e história; a renderização roda uma vez por frame. `hitStop` e slow-motion pausam/desaceleram a simulação sem travar a renderização.
- **Renderização:** `renderer.ts` desenha o mundo em Canvas 2D (pista em perspectiva, portais, caixas, partículas, HUD em `hud.ts`), com sprites procedurais em cache (`soldier-art.ts`, `boss-art.ts`, `biome-art.ts`, `gate-art.ts`, `renderer-boss.ts`). `pixi-layer.ts` desenha sprites de unidades em uma camada WebGL sobreposta; sem WebGL, o fallback Canvas 2D assume. `quality.ts` reduz resolução/partículas e aplica modo de economia de energia conforme FPS.
- **Entidades e sistemas:** `entities.ts` cria soldados, hordas, portais, chefes, mini-bosses, caixas e moedas usando pools (`soldierPool.ts`, `pool.ts`). `movement.ts`, `collisions.ts` (com `spatial.ts`), `shooting.ts`, `enemy-ai.ts`, `boss-ai.ts`, `spawner.ts` e `rewards.ts` concentram as regras de jogo; `rewards.ts` é a fonte única de recompensas e `getMods()` em `perks.ts` centraliza modificadores.
- **Loja e UI:** `shop-catalog.ts` é puro (catálogo, preços dinâmicos, cooldowns e bloqueios); `shop.ts` aplica compras. `ui-overlay.ts`, `ui-perks.ts`, `ui-settings.ts`, `ui-skins.ts` gerenciam menus DOM; `hud.ts` desenha o HUD no canvas.
- **Estado e testes:** `gameState.ts` mantém o estado mutável da partida; `window.__wxh` expõe apenas em DEV os ganchos usados pelos testes E2E. Os testes unitários ficam em `tests/` (Vitest + JSDOM, cobertura de 100%) e os E2E em `tests/e2e/` (Playwright).

## Gates de CI

| Workflow | O que faz |
|---|---|
| `ci.yml` (CI) | Em push/PR para `main`/`master`: job `check` (install congelado, lint, typecheck, coverage 100%), job `e2e` em matriz (`homologation` e `rest`, com cache do Chromium/Playwright) e o gate agregado `build-and-test` exigido pela proteção de branch. |
| `validate.yml` (Validate) | Workflow reutilizável `juninmd/base-actions` (`reusable-validate.yml`), incluindo checagem de segredos versionados. |
| `security.yml` (Security Scan) | Workflow reutilizável `juninmd/base-actions` (`reusable-security-scan.yml`); push na `master`, semanal e manual. |
| `sast.yml` (SAST) | Workflow reutilizável `juninmd/base-actions` (`reusable-sast.yml`) com Semgrep/Trivy/TruffleHog/zizmor; push em `master` e manual. |
| `pages.yml` (Deploy GitHub Pages) | Build com `VITE_BASE=/warrior-x-horde/` e deploy do artefato `dist/` no GitHub Pages a cada push na `master` (ou manual). |
| `docker.yml` (Build and Push Docker Image) | Build e push da imagem via `reusable-docker-build.yml`; push na `master` e manual. |

## Estrutura

```
warrior-x-horde/
├── src/                 # Código do jogo (game.ts, renderer.ts, pixi-layer.ts, sistemas, HUD e UI)
├── public/              # Sprites, áudio, ícones, manifest e service worker (sw.js)
├── tests/               # Testes unitários (Vitest)
│   └── e2e/             # Testes E2E (Playwright)
├── docs/screenshots/    # Capturas versionadas de telas
├── docs/evidence/       # Evidências visuais de validação
├── android/             # Projeto Capacitor Android
├── .github/workflows/   # CI, validação, segurança, SAST, Pages e Docker
└── Dockerfile           # Build Vite (Node 22) servido por nginx
```

## Licença

ISC
