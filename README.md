# Warrior X Horde — Arcade Unificado

[![CI](https://github.com/juninmd/warrior-x-horde/actions/workflows/ci.yml/badge.svg)](https://github.com/juninmd/warrior-x-horde/actions/workflows/ci.yml)
[![GitHub Pages](https://img.shields.io/badge/GitHub%20Pages-Deployed-222?logo=github)](https://juninmd.github.io/warrior-x-horde/)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)

> **[Jogue agora!](https://juninmd.github.io/warrior-x-horde/)** — a rota raiz abre o menu inicial do arcade unificado com três jogos completos: **Warrior x Horde**, **Tower Defense (Neon Defense)** e **Agar (Kernel.io / Neon-Phage)**.

## Jogos da coleção

| Jogo | Tema | Destaques | Controles principais |
|---|---|---|---|
| **Warrior x Horde** (Crowd Runner) | Survivor de exército contra hordas alienígenas | 10 capítulos + modo infinito, chefes em 3 fases, portais, perks, loja, 11 skins, Super Cannon, Capa WebGL (PixiJS v8) com fallback Canvas 2D | Arraste / toque, `A`/`D` ou setas; `Espaço` = Super Cannon; `P`/`Esc` = pausa |
| **Tower Defense** (Neon Defense) | Tower defense neon sobre Canvas 2D | 7 setores/5 biomas, 11 torres com upgrades ramificados, grade de ressonância, mods roguelite a cada 5 ondas, 4 skins, sprites procedurais | Mouse/toque para posicionar e selecionar; `1`–`0` torres; `Espaço` inicia onda/velocidade; `U` upgrade; `Backspace` vende; `Esc` cancela/pausa |
| **Agar** (Kernel.io / Neon-Phage) | Arena celular estilo agar.io | Protocolos (Hacker, Bastion, Phantom, Viral, Cyther, etc.), mutações, habilidades, chefe/raid/purga, lore e arquivos, multiplayer opcional via Socket.IO | Mouse ou joystick de toque; `Espaço`/DASH; `E` ou botão direito = habilidade; roda = zoom |

O menu inicial é responsivo (desktop e mobile), e um botão **☰ Menu** fica sempre visível no canto superior esquerdo durante qualquer jogo para voltar à seleção. A rota `/` sempre abre o menu; links diretos opcionais: `/#warrior-x-horde`, `/#tower-defense`, `/#agar` ou `?game=<id>`.

## Menu e ciclo de vida entre jogos

- **Entrada unificada:** `index.html` carrega `src/main.ts`, que monta o seletor em `#arcade-root` e resolve a rota a partir do hash/query. Cada jogo é carregado sob demanda (code-splitting) pelo registro em `src/arcade/registry.ts`.
- **Isolamento de DOM e CSS:** cada adaptador em `src/games/<jogo>/index.ts` injeta o markup do jogo em `#arcade-game-root` e um `<style data-arcade-style="...">` próprio, removido no unmount. Os estilos do menu ficam escopados no shell; os jogos não compartilham canvas, HUD nem listeners.
- **Cleanup completo:** o `destroy()` de cada adaptador cancela `requestAnimationFrame`, `setTimeout`, `setInterval`, remove listeners globais (`window`, `document`, teclado, mouse, pointer, touch, resize), para áudio (`HTMLAudioElement` e `AudioContext`), desmonta canvas/React/DOM e limpa classes/estilos/globais de debug:
  - **Warrior x Horde:** `src/game-lifecycle.ts` rastreia timers, frames e listeners via `AbortController`; o teardown também destrói a aplicação PixiJS/ResizeObserver, fecha áudio e limpa overlays/modais.
  - **Tower Defense:** desmonta o React root, chama `GameEngine.destroy()` (cancela o loop e o timeout de notificação) e `soundManager.destroy()` (desconecta e fecha o `AudioContext`).
  - **Agar:** `src/games/agar/js/runtime.js` centraliza timers/rAF/listeners; `stopAgarGame()` encerra o loop, desconecta o socket, remove overlays e restaura o `body`.
- **Progresso preservado e namespaces isolados no `localStorage`:**
  - Warrior: `crowdHighScore`, `crowdHighScoreDist`, `crowdCoins`, `crowdLeaderboard`, `crowdRunnerSettings`, `crowdHeroSkin`, `crowdRunnerMute`, `wxhIntroSeen`.
  - Tower Defense: `neon-defense:best:<mapId>`, `neon-defense:skin`.
  - Agar: `neon_phage_lore_v1`, `neon_phage_ghosts`.
- **Assets e subpath:** sprites/áudio de Warrior usam `import.meta.env.BASE_URL`; `VITE_BASE` continua configurando o build de GitHub Pages (`/warrior-x-horde/`). Tower Defense e Agar usam sprites procedurais/CSS inline e não dependem de caminhos absolutos.

## Funcionalidades de Warrior x Horde

- **Gameplay survivor-like:** hordas progressivas, 10 capítulos com biomas próprios e chefes com 3 fases; a nave-mãe é o chefe do capítulo 10 e depois o jogo entra em modo infinito.
- **Portais e caixas misteriosas:** portais alteram o exército (`+`, `×`, `-`, `÷`, cadência, dano e super guerreiros); caixas misteriosas podem ser destruídas a tiro ou coletadas por contato.
- **Progressão:** 8 perks empilháveis (escolha 1 de 3 após cada chefe), loja com 6 itens e preços dinâmicos, 11 skins de herói desbloqueadas por recorde.
- **Super Cannon:** rajada devastadora com recarga, atalho de teclado e botão dedicado.
- **Inimigos variados:** zumbis `runner`, `tank` e `spitter`, mini-bosses e projéteis de chefe.
- **Performance:** object pooling (soldados, balas, partículas, textos flutuantes), spatial hash grid, sprites procedurais em cache, *fixed timestep* de 60 Hz e `QualityManager` com resolução/efeitos dinâmicos.
- **Mobile e acessibilidade:** toque, joystick visual, haptics, Wake Lock API, PWA (`public/sw.js`), modo de alto contraste e rótulos ARIA.
- **Áudio:** `HTMLAudioElement` com clonagem para sons simultâneos, throttle e mudo persistido.
- **Build Android:** projeto Capacitor em `android/`.

O disparo é **automático**: os soldados atiram sozinhos no inimigo mais próximo dentro do alcance. Use a loja na coluna direita durante a partida e o botão **⚡ SUPER**. Dica: priorize portais de crescimento, guarde o Super Cannon para hordas/chefes difíceis e fique atento às caixas misteriosas.

## Evidências da unificação

Capturas reais versionadas em `docs/evidence/` (também copiadas para `/workspace/evidence-unification/warrior-x-horde/`):

| Antes | Menu desktop | Menu mobile |
|---|---|---|
| ![Antes](docs/evidence/unify-games-before-warrior.png) | ![Menu desktop](docs/evidence/unify-games-after-menu-desktop.png) | ![Menu mobile](docs/evidence/unify-games-after-menu-mobile.png) |

| Warrior x Horde | Tower Defense | Agar |
|---|---|---|
| ![Warrior](docs/evidence/unify-games-after-warrior.png) | ![Tower Defense](docs/evidence/unify-games-after-tower-defense.png) | ![Agar](docs/evidence/unify-games-after-agar.png) |

![Guardrails do juninmd/base-actions](docs/evidence/base-actions-guardrails.png)

## Requisitos e instalação

- Node.js 22 (versão usada no CI)
- pnpm 10.33.2 (campo `packageManager` do `package.json`; o CI usa `--frozen-lockfile` com `pnpm-lock.yaml`)
- Opcional para E2E: Chromium do Playwright (`pnpm exec playwright install chromium`)
- Opcional para Android: Android Studio + JDK/SDK configurados para o projeto Capacitor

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
pnpm run e2e         # Playwright (tests/e2e); sobe `pnpm run dev` automaticamente
pnpm run e2e:shots   # Playwright só no projeto chromium (gera imagens)
```

Os testes unitários cobrem o `GameLifecycle`, cleanup de áudio/settings e o shell do arcade (`tests/game-lifecycle.test.ts`); os E2E `tests/e2e/arcade-menu.spec.ts` cobrem o menu inicial, abertura dos três jogos, retorno ao menu, troca entre jogos sem erros de console, deep links e ausência de loops órfãos.

## Arquitetura

- **Shell do arcade:** `index.html` → `src/main.ts` → `src/arcade/app.ts` (router hash/query, montagem/desmontagem, botão de retorno, histórico) + `menu.ts`/`registry.ts`/`arcade.css`.
- **Entrada de cada jogo:** `src/games/warrior/index.ts`, `src/games/tower-defense/index.ts`, `src/games/agar/index.ts` expõem `mount(container) => { destroy() }` e carregam markup/CSS/módulos sob demanda.
- **Warrior:** `src/game.ts` expõe `initWarriorGame()`/`teardownWarriorGame()`; `game.ts` usa timestep fixo de 60 Hz com acumulador. `fixedUpdate` executa câmera/perspectiva, movimento e formação, tiro automático, projéteis, spawns, colisões, perks e história. `renderer.ts` desenha em Canvas 2D com sprites procedurais em cache; `pixi-layer.ts` desenha sprites em WebGL sobreposto com fallback automático. `entities.ts`, `movement.ts`, `collisions.ts`, `shooting.ts`, `enemy-ai.ts`, `boss-ai.ts`, `spawner.ts`, `rewards.ts`, `shop-catalog.ts`, `perks.ts` e `ui-*.ts` concentram regras e UI.
- **Tower Defense:** `src/games/tower-defense/` mantém o motor `game/GameEngine.ts` (loop, `WaveManager`, `ProjectileSystem`, `RenderSystem`, `QuadTree`, pools), `SoundManager` Web Audio, sprites procedurais, mapas/temas/skins e HUD React (`components/` com Tailwind CSS 4) da Neon Defense.
- **Agar:** `src/games/agar/js/` mantém o motor vanilla ES modules (jogador, bots/estratégias, protocolos, habilidades, sistemas de purga/raid/singularidade, renderer, UI, lore e rede Socket.IO), com `runtime.js` de lifecycle; `css/` é injetado pelo adaptador.
- **Estado e testes:** `gameState.ts` mantém o estado de Warrior; `window.__wxh` expõe apenas em DEV os ganchos E2E de Warrior, e `window.__arcade` expõe o controle do menu. Testes unitários em `tests/` (Vitest + JSDOM, cobertura 100% dos módulos rastreados) e E2E em `tests/e2e/` (Playwright).

## Gates de CI e guardrails de segurança

Os guardrails de segurança e qualidade são chamados de `juninmd/base-actions` sempre por `@main`:

| Guardrail | Workflow | O que verifica |
|---|---|---|
| Validação de PR | `validate.yml` → `reusable-validate.yml@main` | Build, lint, typecheck, testes, auditoria de dependências e segredos versionados; roda em `pull_request` e push na `master`, com `concurrency` cancelando execuções antigas de PR. |
| Security Scan | `security.yml` → `reusable-security-scan.yml@main` | Segredos no histórico git com Gitleaks + TruffleHog; push na `master`, agendamento semanal pré-existente e dispatch manual. |
| SAST | `sast.yml` → `reusable-sast.yml@main` | TruffleHog, Trivy, Semgrep e zizmor no filesystem atual; push em `main`/`master` e dispatch manual (Semgrep em modo relatório no primeiro ciclo). |
| Comments Scan | `comments-scan.yml` → `reusable-comments-scan.yml@main` | Segredos em issues, PRs, reviews e comentários via Gitleaks + TruffleHog; gatilhos de evento (`issue_comment`, `issues`, `pull_request_review`, `pull_request_review_comment`) e `workflow_dispatch`, sem cron semanal. |
| Release Drafter | `release-drafter.yml` → `reusable-release-drafter.yml@main` | Rascunho de release e autolabeler por Conventional Commits; push na `master` e `pull_request_target`, com configuração em `.github/release-drafter.yml`. |

Higiene aplicada em todos os workflows de `.github/workflows/*.yml`:

- `permissions:` explícito no topo com o menor privilégio necessário (por exemplo, `contents: read`; `packages: write` apenas no build Docker; `pages: write`/`id-token: write` apenas no Pages; escrita apenas no Release Drafter).
- `timeout-minutes` em todos os jobs com runner; jobs chamadores de reusable workflows não declaram timeout, pois o limite fica no workflow reutilizável.
- `concurrency` com `cancel-in-progress: true` nos workflows com gatilho `pull_request`.
- Todas as actions de terceiros fixadas por SHA completo de 40 caracteres com a tag no comentário; actions `juninmd/base-actions/*` permanecem referenciadas por `@main`.

### Workflows operacionais

| Workflow | O que faz |
|---|---|
| `ci.yml` (CI) | Em push/PR para `main`/`master`: job `check` (install congelado, lint, typecheck, coverage 100%), job `e2e` em matriz (`homologation` e `rest`, com cache do Chromium/Playwright) e o gate agregado `build-and-test` exigido pela proteção de branch. |
| `pages.yml` (Deploy GitHub Pages) | Build com `VITE_BASE=/warrior-x-horde/` e deploy do artefato `dist/` no GitHub Pages a cada push na `master` (ou manual), com checks/actions fixados por SHA e timeouts explícitos. |
| `docker.yml` (Build and Push Docker Image) | Build e push da imagem via `reusable-docker-build.yml@main`; push na `master` e manual. |

## Estrutura

```
warrior-x-horde/
├── index.html                  # Shell do arcade (rota raiz = menu)
├── src/
│   ├── main.ts                 # Bootstrap do arcade
│   ├── arcade/                 # Menu, router/histórico, registro, estilos do shell
│   ├── games/                  # Adaptadores + portes de Warrior, Tower Defense e Agar
│   ├── game.ts, renderer.ts…   # Motor de Warrior x Horde
│   └── game-lifecycle.ts       # Rastreador de rAF/timers/listeners de Warrior
├── public/                     # Sprites, áudio, ícones, manifest e service worker
├── tests/                      # Testes unitários (Vitest)
│   └── e2e/                    # Testes E2E (Playwright), inclui arcade-menu.spec.ts
├── docs/screenshots/           # Capturas versionadas de telas
├── docs/evidence/              # Evidências visuais (antes/depois, menu, 3 jogos)
├── android/                    # Projeto Capacitor Android
├── .github/
│   ├── release-drafter.yml     # Configuração do Release Drafter
│   └── workflows/              # CI, guardrails base-actions, Pages e Docker
└── Dockerfile                  # Build Vite (Node 22) servido por nginx
```

## Licença

ISC
