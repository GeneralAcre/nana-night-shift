export type NPCMood = 'happy' | 'neutral' | 'sad' | 'excited' | 'angry';
export type NPCType = 'tourist' | 'staff' | 'local';
export type BarGenre = 'rock' | 'pop' | 'edm';
export type MissionType = 'matchmaker' | 'peacekeeper' | 'hypeman';
export type MissionStatus = 'idle' | 'active' | 'completed' | 'failed';

export interface BarData {
  id: string;
  name: string;
  genre: BarGenre;
  signColor: number;
  x: number;
  z: number;
  side: 'left' | 'right';
}

export interface NPCData {
  id: string;
  name: string;
  type: NPCType;
  mood: NPCMood;
  position: { x: number; z: number };
  target: { x: number; z: number };
  bodyColor: number;
  preference?: BarGenre;
  isInMission: boolean;
  moodTimer: number;
  speed: number;
}

export interface MissionData {
  type: MissionType;
  status: MissionStatus;
  title: string;
  description: string;
  hint: string;
  targetId?: string;
  targetId2?: string;
  timeRemaining: number;
  reward: number;
}

export interface GameStateData {
  vibe: number;
  socialPoints: number;
  score: number;
  currentMission: MissionData | null;
  completedMissions: MissionType[];
  neonMode: boolean;
  neonModeCooldown: number;
  nearbyNPCId: string | null;
  nearbyNPCName: string | null;
  nearbyNPCMood: NPCMood | null;
  nearbyNPCType: NPCType | null;
  interactionOpen: boolean;
  message: string | null;
  messageTimer: number;
  gameTime: number;
}
