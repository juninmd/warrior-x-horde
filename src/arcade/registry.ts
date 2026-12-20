import type { GameDefinition, GameId } from './types';

export const GAME_DEFINITIONS: GameDefinition[] = [
  {
    id: 'warrior-x-horde',
    title: 'Warrior x Horde',
    subtitle: 'Crowd Runner',
    description: 'Lidere um pelotão contra hordas alienígenas, multiplicando seu exército pelos portais e enfrentando chefes em 10 capítulos.',
    icon: '⚔️',
    accent: '#ff416c',
    tags: ['Survivor', 'Hordas', 'Chefes'],
    load: () => import('../games/warrior'),
  },
  {
    id: 'tower-defense',
    title: 'Tower Defense',
    subtitle: 'Neon Defense',
    description: 'Defenda o núcleo em 7 setores, instale 11 tipos de torres, conecte a grade de ressonância e escolha mods roguelite.',
    icon: '🛡️',
    accent: '#22d3ee',
    tags: ['Estratégia', 'Torres', 'Roguelite'],
    load: () => import('../games/tower-defense'),
  },
  {
    id: 'agar',
    title: 'Agar',
    subtitle: 'Kernel.io · Neon-Phage',
    description: 'Assuma um protocolo antivírus, devore pacotes de dados, ative habilidades e sobreviva à Purga do Sistema até 5000 KB.',
    icon: '🦠',
    accent: '#d946ef',
    tags: ['Arena', 'Protocolos', 'Multiplayer opcional'],
    load: () => import('../games/agar'),
  },
];

export function getGameDefinition(id: GameId): GameDefinition | undefined {
  return GAME_DEFINITIONS.find((game) => game.id === id);
}
