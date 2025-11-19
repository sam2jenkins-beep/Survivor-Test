
export enum ViewState {
  DASHBOARD = 'DASHBOARD',
  CHAT = 'CHAT',
  SCENARIO = 'SCENARIO',
  ALLIANCE = 'ALLIANCE',
  WIKI = 'WIKI'
}

export enum GamePhase {
  PRE_GAME = 'Pre-Game / Casting',
  EARLY_GAME = 'Tribal Phase (Early)',
  SWAP = 'Tribe Swap',
  MERGE = 'The Merge',
  END_GAME = 'End Game / Jury'
}

export interface Message {
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

export interface Player {
  id: string;
  name: string;
  trustLevel: number; // 0-100
  strategicValue: number; // 0-100
  notes: string;
  status: 'active' | 'eliminated' | 'jury';
  archetype?: string;
}

export interface AppData {
  phase: GamePhase;
  messages: Message[];
  players: Player[];
  timestamp: string;
  app: string;
}

export interface StaticScenario {
  text: string;
  phase: GamePhase;
}
