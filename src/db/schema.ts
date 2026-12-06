import {
  boolean,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core";
import type { InventoryEntry, NodeStatus } from "@/game/types";

export const players = pgTable("players", {
  id: serial("id").primaryKey(),
  pawangCode: text("pawang_code").notNull().unique(),
  username: text("username").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const sessions = pgTable("sessions", {
  id: serial("id").primaryKey(),
  playerId: integer("player_id")
    .notNull()
    .references(() => players.id, { onDelete: "cascade" }),
  tokenHash: text("token_hash").notNull().unique(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const saveSlots = pgTable("save_slots", {
  id: serial("id").primaryKey(),
  raidCode: text("raid_code").notNull().unique(),
  playerId: integer("player_id")
    .notNull()
    .references(() => players.id, { onDelete: "cascade" }),
  slotNumber: integer("slot_number").notNull(),
  pawangAlias: text("pawang_alias").notNull(),
  chapter: integer("chapter").default(1).notNull(),
  difficulty: text("difficulty").default("biasa").notNull(),
  currentNodeId: text("current_node_id").default("padepokan-karanganyar").notNull(),
  rakaHp: integer("raka_hp").default(130).notNull(),
  rakaMaxHp: integer("raka_max_hp").default(130).notNull(),
  rakaWaskita: integer("raka_waskita").default(100).notNull(),
  rakaMaxWaskita: integer("raka_max_waskita").default(100).notNull(),
  kerisLevel: integer("keris_level").default(1).notNull(),
  rajahLevel: integer("rajah_level").default(1).notNull(),
  kuping: integer("kuping").default(85).notNull(),
  stance: text("stance").default("casual").notNull(),
  inventoryJson: jsonb("inventory_json").$type<InventoryEntry[]>().notNull(),
  relicsJson: jsonb("relics_json").$type<string[]>().notNull(),
  mapStateJson: jsonb("map_state_json").$type<Record<string, NodeStatus>>().notNull(),
  codexUnlockedJson: jsonb("codex_unlocked_json").$type<string[]>().notNull(),
  turnCount: integer("turn_count").default(0).notNull(),
  status: text("status").default("hub").notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const hallOfPawang = pgTable("hall_of_pawang", {
  id: serial("id").primaryKey(),
  recordCode: text("record_code").notNull().unique(),
  playerId: integer("player_id").references(() => players.id, { onDelete: "set null" }),
  pawangName: text("pawang_name").notNull(),
  difficulty: text("difficulty").notNull(),
  totalTurns: integer("total_turns").notNull(),
  remainingHp: integer("remaining_hp").notNull(),
  remainingWaskita: integer("remaining_waskita").notNull(),
  kerisLevel: integer("keris_level").notNull(),
  rajahLevel: integer("rajah_level").notNull(),
  score: integer("score").notNull(),
  clearedAt: timestamp("cleared_at").defaultNow().notNull(),
});

export const playerSettings = pgTable("player_settings", {
  id: serial("id").primaryKey(),
  playerId: integer("player_id")
    .notNull()
    .unique()
    .references(() => players.id, { onDelete: "cascade" }),
  masterVolume: integer("master_volume").default(72).notNull(),
  bgmVolume: integer("bgm_volume").default(60).notNull(),
  sfxVolume: integer("sfx_volume").default(85).notNull(),
  isMuted: boolean("is_muted").default(false).notNull(),
  visualQuality: text("visual_quality").default("high").notNull(),
  particlesEnabled: boolean("particles_enabled").default(true).notNull(),
  screenShake: boolean("screen_shake").default(true).notNull(),
  textSpeed: text("text_speed").default("normal").notNull(),
  confirmRiskyActions: boolean("confirm_risky_actions").default(true).notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});
