export interface PlayerStats {
  pace: number;
  shooting: number;
  passing: number;
  dribbling: number;
  defending: number;
  physical: number;
}

export interface AlternativeMatch {
  playerName: string;
  resemblancePercentage: number;
  reason: string;
}

export interface LookalikeResult {
  playerName: string;
  resemblancePercentage: number;
  currentClub: string;
  nationality: string;
  position: string; // e.g., "Forward", "Midfielder", "Defender", "Goalkeeper"
  playerVibe: string; // short fun nickname: e.g. "The Maestro", "Clinical Finisher"
  sharedFeatures: string[]; // e.g., ["Sharp cheekbones", "Structured hair", "Athletic brow"]
  matchReasoning: string;
  stats: PlayerStats;
  funFact: string;
  alternativeMatches: AlternativeMatch[];
}

export interface HistoryEntry {
  id: string;
  timestamp: string;
  userImage: string; // base64 string
  result: LookalikeResult;
}
