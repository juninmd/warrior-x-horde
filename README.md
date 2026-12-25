# Warrior x Horde: arcade no navegador

[![CI](https://github.com/juninmd/warrior-x-horde/actions/workflows/ci.yml/badge.svg)](https://github.com/juninmd/warrior-x-horde/actions/workflows/ci.yml)
[![Jogar](https://img.shields.io/badge/jogar-agora-ff416c)](https://juninmd.github.io/warrior-x-horde/)

Três jogos completos em um site só, no computador ou no celular, sem cadastro e sem instalação.

**[Jogar agora](https://juninmd.github.io/warrior-x-horde/)**

![Menu do arcade com os três jogos](docs/readme/menu.png)

## Os jogos

### Warrior x Horde

Leve um pelotão pela estrada, escolha os portais que multiplicam o exército e derrube o chefe no fim de cada capítulo. São 10 capítulos e depois um modo infinito, com 8 melhorias empilháveis, 6 itens na loja e 11 visuais de herói liberados por recorde. Os soldados atiram sozinhos.

![Pelotão enfrentando o primeiro chefe, com um par de portais no caminho](docs/readme/warrior.png)

| Ação | Computador | Celular |
|---|---|---|
| Mover | arrastar, `A`/`D` ou setas | arrastar |
| Super Canhão | `Espaço` | botão ⚡ SUPER |
| Pausar | `P` ou `Esc` | botão ⏸️ |

### Tower Defense (Neon Defense)

Defenda o núcleo em 7 setores com 11 torres e 4 visuais. Torres de tipos diferentes próximas entre si se reforçam, e a cada 5 ondas você escolhe uma modificação para o resto da partida.

![Torres ao lado do caminho e a área de alcance de uma torre nova](docs/readme/tower-defense.png)

`1` a `0` escolhem a torre, `Espaço` chama a onda e depois acelera, `U` melhora, `Backspace` vende, `Esc` cancela ou pausa. Tudo também funciona por toque.

### Agar (Kernel.io / Neon-Phage)

Escolha um protocolo, absorva dados e fuja de quem é maior que você. Cada protocolo tem uma habilidade própria.

![Célula verde do jogador entre dados e outros programas](docs/readme/agar.png)

Mova com o mouse ou o joystick de toque. `Espaço` acelera, `E` ou o botão direito usa a habilidade, e a roda do mouse muda o zoom. O campo de sala para jogar em grupo só funciona se o site estiver no mesmo endereço de um servidor Socket.IO, que não faz parte deste repositório. No site publicado o jogo é individual.

## No celular

O menu e os jogos se ajustam à tela, e o botão **☰ Menu** volta para a seleção a qualquer momento. Cada jogo guarda o próprio progresso no navegador. Para abrir um jogo direto, use `#warrior-x-horde`, `#tower-defense` ou `#agar` no fim do endereço.

<img src="docs/readme/menu-celular.png" alt="Menu do arcade no celular" width="280">

## Rodar no seu computador

Precisa de Node.js 22 e pnpm 10.33.2.

```bash
pnpm install
pnpm run dev        # http://localhost:5173
pnpm run build      # confere os tipos e gera dist/
pnpm run preview    # serve o que foi gerado
```

Nenhuma variável de ambiente é obrigatória. `VITE_BASE` muda o caminho público do site (o GitHub Pages usa `/warrior-x-horde/`).

Para o Android, `pnpm run cap:android` gera o site, copia para o projeto Capacitor em `android/` e abre o Android Studio.

## Testes

```bash
pnpm run lint
pnpm run typecheck
pnpm run coverage                         # testes unitários com cobertura
pnpm exec playwright install chromium     # só na primeira vez
pnpm run e2e                              # abre os jogos no navegador; sobe o servidor sozinho
```

O CI exige 100% de cobertura nos módulos medidos. O menu, os jogos portados e alguns módulos do Warrior (colisões, inimigos, HUD e desenho) ficam fora dessa conta, listados em `vite.config.ts`, e são conferidos pelos testes no navegador. `PW_CHROMIUM` aponta para outro Chromium, se você já tiver um.

## Como é feito

| Parte | Onde | Com o quê |
|---|---|---|
| Menu e troca de jogos | `src/main.ts`, `src/arcade/` | TypeScript e DOM; cada jogo só é baixado quando é aberto |
| Warrior x Horde | `src/game.ts` e vizinhos, `src/games/warrior/` | Canvas 2D com camada WebGL (PixiJS 8) e volta automática para Canvas 2D |
| Tower Defense | `src/games/tower-defense/` | React 19, Tailwind CSS 4, Canvas 2D, Web Audio |
| Agar | `src/games/agar/` | Módulos ES e Canvas 2D |
| Testes | `tests/`, `tests/e2e/` | Vitest e Playwright |

Cada jogo exporta `mount(container)` e devolve `destroy()`, que para o laço, os temporizadores, os sons e os ouvintes de eventos. É isso que permite trocar de jogo sem recarregar a página. As convenções para contribuir estão em [AGENTS.md](AGENTS.md).

<details>
<summary>Publicação e verificações automáticas</summary>

| Workflow | O que faz |
|---|---|
| `ci.yml` | Lint, tipos, cobertura e testes no navegador em cada PR |
| `pages.yml` | Publica o site no GitHub Pages a cada push na `master` |
| `docker.yml` | Gera a imagem Docker (nginx servindo `dist/`) a cada push na `master` |
| `validate.yml`, `security.yml`, `sast.yml`, `comments-scan.yml` | Validação e busca de segredos e falhas, com os workflows de `juninmd/base-actions` |
| `release-drafter.yml` | Rascunho das notas de versão |

</details>

## Licença

ISC
