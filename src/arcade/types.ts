export type GameId = 'warrior-x-horde' | 'tower-defense' | 'agar';

export interface GameInstance {
  destroy(): void;
}

export interface GameModule {
  mount(container: HTMLElement): GameInstance | Promise<GameInstance>;
}

export interface GameDefinition {
  id: GameId;
  title: string;
  subtitle: string;
  description: string;
  icon: string;
  accent: string;
  tags: string[];
  load: () => Promise<GameModule>;
}
