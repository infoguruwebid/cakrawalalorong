export type Difficulty = 'biasa' | 'satria' | 'tulah';

export type RakaStance = 'casual' | 'combat';

export type WaskitaTier = 'tinggi' | 'menengah' | 'kritis';

export type StatusEffectType =
  | 'bleed'
  | 'poison_blind'
  | 'moss_armor'
  | 'tulah'
  | 'parry_stance'
  | 'high_ground'
  | 'rajah_ward'
  | 'lotus_curse';

export interface StatusEffect {
  type: StatusEffectType;
  label: string;
  turns: number;
  potency: number;
  description: string;
}

export type ItemCategory = 'ramuan' | 'jimat' | 'mustika';

export interface ItemDef {
  id: string;
  name: string;
  category: ItemCategory;
  description: string;
  effectSummary: string;
  priceKuping: number;
  maxStack: number;
}

export interface InventoryEntry {
  itemId: string;
  quantity: number;
}

export type EnemyRole = 'ambusher' | 'harasser' | 'bruiser' | 'boss';

export interface EnemySkill {
  id: string;
  name: string;
  description: string;
  damageMin: number;
  damageMax: number;
  waskitaDamage?: number;
  inflictStatus?: Omit<StatusEffect, 'description'> & { description: string };
  selfBuff?: Omit<StatusEffect, 'description'> & { description: string };
  phaseMin?: 1 | 2;
}

export interface EnemyTemplate {
  id: string;
  name: string;
  title: string;
  role: EnemyRole;
  image: string;
  maxHp: number;
  armor: number;
  initiative: number;
  weakness: string;
  rewardKuping: number;
  codexId: string;
  skills: EnemySkill[];
}

export interface CombatEnemy extends EnemyTemplate {
  instanceId: string;
  hp: number;
  phase: 1 | 2;
  statuses: StatusEffect[];
  intentIndex: number;
}

export type CombatActionId =
  | 'serang_keris'
  | 'silat_tangkis'
  | 'rajah_lorong'
  | 'tapa_brata'
  | 'buka_lorong'
  | 'pindah_posisi'
  | 'use_item';

export interface CombatTurnSlot {
  actorId: string; // 'raka' | instanceId
  name: string;
  isPlayer: boolean;
  initiative: number;
  alive: boolean;
}

export interface CombatLogEntry {
  id: string;
  turn: number;
  actor: string;
  tone: 'player' | 'enemy' | 'rajah' | 'tulah' | 'system';
  message: string;
}

export interface CombatState {
  nodeId: string;
  nodeName: string;
  environmentTag: string;
  turn: number;
  phase: 'player_input' | 'animating' | 'victory' | 'defeat';
  enemies: CombatEnemy[];
  turnOrder: CombatTurnSlot[];
  activeActorIndex: number;
  rakaStatuses: StatusEffect[];
  cooldowns: Record<string, number>;
  comboCount: number;
  overdriveUsed: number;
  logs: CombatLogEntry[];
  defeatReason?: string;
}

export type NodeStatus = 'unexplored' | 'scouted' | 'cleared' | 'corrupted';

export interface MapNode {
  id: string;
  order: number;
  name: string;
  subtitle: string;
  zoneType: 'hub' | 'transition' | 'swamp' | 'chokepoint' | 'boss';
  xPercent: number;
  yPercent: number;
  connections: string[];
  environmentEffect: string;
  hazard?: string;
  npcId?: 'ki-wira' | 'pramoedya' | 'nyai-sumi';
  encounterEnemyIds?: string[];
  loreSnippet: string;
  unlockCodexIds: string[];
}

export type CodexCategory = 'lore' | 'tokoh' | 'bestiary' | 'peta';

export interface CodexEntry {
  id: string;
  category: CodexCategory;
  title: string;
  subtitle: string;
  image?: string;
  summary: string;
  detail: string;
  statsSummary?: string;
}

export type RaidStatus = 'hub' | 'exploring' | 'combat' | 'victory' | 'defeated';

export interface SaveState {
  raidCode: string;
  slotNumber: number;
  pawangAlias: string;
  chapter: number;
  difficulty: Difficulty;
  currentNodeId: string;
  rakaHp: number;
  rakaMaxHp: number;
  rakaWaskita: number;
  rakaMaxWaskita: number;
  kerisLevel: number;
  rajahLevel: number;
  kuping: number;
  stance: RakaStance;
  inventory: InventoryEntry[];
  relics: string[];
  mapState: Record<string, NodeStatus>;
  codexUnlocked: string[];
  turnCount: number;
  status: RaidStatus;
  updatedAt: string;
}

export interface PlayerSettings {
  masterVolume: number;
  bgmVolume: number;
  sfxVolume: number;
  isMuted: boolean;
  visualQuality: 'high' | 'balanced' | 'minimal';
  particlesEnabled: boolean;
  screenShake: boolean;
  textSpeed: 'normal' | 'fast';
  confirmRiskyActions: boolean;
}

export interface PlayerProfile {
  id: number;
  pawangCode: string;
  username: string;
  email: string;
  isGuest: boolean;
}
