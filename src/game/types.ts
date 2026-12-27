export type LangCode = 'AR' | 'DZ' | 'FR' | 'EN';

export type ActiveModal =
  | null
  | 'garage'
  | 'character'
  | 'shop'
  | 'map'
  | 'profile'
  | 'settings'
  | 'voice';

export type ScreenMode = 'menu' | 'playing' | 'city3d';

export type ShopCategory = 'clothing' | 'weapons' | 'skills' | 'food';

export type ZoneId = 'oued_morra' | 'bayt_hadj' | 'oasis_palms' | 'antar_arena' | 'laghouat_ksar';

export type SummonId = 'khaled' | 'youssef' | 'muhammad' | 'bayt_hadj';

export type GraphicsQuality = '720p' | 'balanced';

export interface ShopItem {
  id: string;
  category: ShopCategory;
  name: Record<LangCode, string>;
  desc: Record<LangCode, string>;
  price: number;
  icon: 'burnous' | 'falcon_cloak' | 'guard_armor' | 'arab_sword' | 'lightning_sword' | 'sharpen' | 'strike_skill' | 'shield_skill' | 'speed_skill' | 'mint_tea';
  atkBonus?: number;
  defBonus?: number;
  speedBonus?: number;
  maxHpBonus?: number;
  healAmount?: number;
  energyAmount?: number;
  maxLevel?: number;
  accent: string;
}

export interface SummonDef {
  id: SummonId;
  cooldownSec: number;
  portrait: string;
  accent: string;
  name: Record<LangCode, string>;
  role: Record<LangCode, string>;
  quote?: Record<LangCode, string>;
  hotkey: string;
}

export interface ZoneDef {
  id: ZoneId;
  name: Record<LangCode, string>;
  desc: Record<LangCode, string>;
  locked?: boolean;
  spawnX: number;
  spawnY: number;
  mapX: number;
  mapY: number;
  accent: string;
}

export interface VehicleDef {
  id: string;
  name: Record<LangCode, string>;
  desc: Record<LangCode, string>;
  speedBonus: number;
  unlocked: boolean;
  comingSoon?: boolean;
  price?: number;
  accent: string;
}

export interface PlayerSave {
  lang: LangCode;
  playerName: string;
  level: number;
  xp: number;
  gold: number;
  hp: number;
  maxHp: number;
  energy: number;
  maxEnergy: number;
  zoneId: ZoneId;
  ownedItems: string[];
  equippedClothing: string;
  equippedWeapon: string;
  equippedVehicle: string;
  ownedVehicles: string[];
  skillLevels: Record<string, number>;
  mintTeaCount: number;
  antarWins: number;
  raidersDefeated: number;
  totalSummons: number;
  lanternsCollected: number;
  goalsScored: number;
  soundEnabled: boolean;
  graphicsQuality: GraphicsQuality;
  compactTouch: boolean;
}

export interface HudSnapshot {
  hp: number;
  maxHp: number;
  energy: number;
  maxEnergy: number;
  shield: number;
  combo: number;
  bossActive: boolean;
  bossName: string;
  bossHp: number;
  bossMaxHp: number;
  bossPhase: number;
  finisherReady: boolean;
  nearBayt: boolean;
  nearBossGate: boolean;
  summonCooldowns: Record<SummonId, number>;
  zoneId: ZoneId;
  enemiesAlive: number;
  lanternsLeft: number;
  goalsScored: number;
  waveReady: boolean;
  victoryBanner: boolean;
  defeatedBanner: boolean;
}
