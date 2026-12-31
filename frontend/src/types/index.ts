/** ボス */
export interface Boss {
  id: string;
  nameJa: string;
  nameEn?: string;
  imagePath?: string;
  weaknesses: string[];
  isDlc: boolean;
  unlockCondition?: string;
}

/** 地変 */
export interface Jihen {
  id: string;
  nameJa: string;
  imagePath?: string;
  area: string;
  centerX: number;
  centerY: number;
  isDlc: boolean;
  unlockCondition?: string;
}

/** 収縮候補地 */
export interface ShrinkZone {
  id: number;
  nameJa: string;
  iconPath?: string;
  centerX: number;
  centerY: number;
  radius: number;
}

/** 夜ボス（最終ボス=夜の王とは別） */
export interface NightBoss {
  id: number;
  nameJa: string;
  day: number;
}

/** 第二収縮地点候補（座標のみ管理、夜ボスとの紐付けは記録画面で行う） */
export interface SecondShrinkPoint {
  id: number;
  nameJa: string;
  x: number;
  y: number;
}

/** 開始地点 */
export interface SpawnPoint {
  id: number;
  nameJa: string;
  x: number;
  y: number;
}

/** 拠点の種類(決定の記録 0018、0021)。major は大拠点、minor は小拠点、field_boss は強敵、fixed は毎回同じ場所にある拠点 */
export type BasePointKind = "major" | "minor" | "field_boss" | "fixed";

/** 拠点候補地。マップごとに持ち、大拠点、小拠点、強敵の種類を持つ */
export interface BasePoint {
  id: number;
  mapId: string;
  kind: BasePointKind;
  nameJa?: string;
  x: number;
  y: number;
}

/**
 * 拠点の施設の属性(プレイ記録 4 章)。夜の王の弱点の識別子にそろえる。
 * 大拠点の施設にだけ付く。
 */
export type BaseAttribute =
  | "fire"
  | "magic"
  | "holy"
  | "lightning"
  | "frost"
  | "poison"
  | "scarlet_rot"
  | "bleed"
  | "sleep"
  | "madness"
  | "death";

/** 施設の種類(GET /api/v1/facility-types、決定の記録 0022)。拠点候補地にプレイごとに出る建物 */
export interface FacilityType {
  id: string;
  nameJa: string;
  /** どの拠点候補地に出る施設か */
  baseKind: "major" | "minor";
  /** 属性を持つ施設か。大拠点の施設だけが持つ */
  hasAttribute: boolean;
}

/** フィールドボスの分類(決定の記録 0019)。normal は通常のフィールドボス、dreadful は恐るべき強敵 */
export type FieldBossTier = "normal" | "dreadful";

/** フィールドボス。座標を持たず、場所とは結び付けない */
export interface FieldBoss {
  id: number;
  nameJa: string;
  tier: FieldBossTier;
}

/**
 * 管理用の API が受け持つ種類(マスタの管理 4.2)。API のパスの一部になる。
 * フィールドボスだけは座標を持たない
 */
export type AdminPlaceKind = "spawn-points" | "shrink-zones" | "second-shrink-points" | "base-points" | "field-bosses";

/** 管理用の開始地点。プレイヤー向けの形に isHidden を足したもの */
export interface AdminSpawnPoint extends SpawnPoint {
  isHidden: boolean;
}

/** 管理用の収縮候補地 */
export interface AdminShrinkZone extends ShrinkZone {
  isHidden: boolean;
}

/** 管理用の第二収縮地点 */
export interface AdminSecondShrinkPoint extends SecondShrinkPoint {
  isHidden: boolean;
}

/** 管理用の拠点候補地 */
export interface AdminBasePoint extends BasePoint {
  isHidden: boolean;
}

/** 管理用のフィールドボス */
export interface AdminFieldBoss extends FieldBoss {
  isHidden: boolean;
}

/** 種類ごとの、管理用の API の出力の形 */
export interface AdminPlaceDtoMap {
  "spawn-points": AdminSpawnPoint;
  "shrink-zones": AdminShrinkZone;
  "second-shrink-points": AdminSecondShrinkPoint;
  "base-points": AdminBasePoint;
  "field-bosses": AdminFieldBoss;
}

/** パターン */
export interface Pattern {
  patternIndex: number;
  recordCount: number;
  lastRecordedAt: string;
  entries: PatternEntry[];
}

/**
 * パターンの収縮先(日と段階ごと)。パターン検索 4 章。
 * 第 1 次は zone(収縮候補地)だけ、第 2 次は secondShrinkPoint(第二収縮地点)だけを持つ(決定の記録 0008)。
 */
export interface PatternEntry {
  day: 1 | 2;
  phase: 1 | 2;
  zone: ShrinkZone | null;
  secondShrinkPoint: SecondShrinkPoint | null;
}

/** パターン検索レスポンス */
export interface PatternResponse {
  totalRecords: number;
  patterns: Pattern[];
}

/** プレイ記録の保存の入力(POST /api/v1/play-records、プレイ記録 4 章) */
export interface CreatePlayRecordRequest {
  bossId: string;
  jihenId: string | null;
  spawnPointId: number;
  day1NightBossId: number | null;
  day2NightBossId: number | null;
  note: string | null;
  entries: CreatePlayRecordEntry[];
  /** 拠点候補地ごとの施設。空なら施設を記録しない */
  bases: CreatePlayRecordBase[];
  /** 強敵の拠点候補地ごとのフィールドボス。空なら記録しない */
  fieldBosses: CreatePlayRecordFieldBoss[];
}

/** 保存する強敵の拠点候補地のフィールドボス(決定の記録 0023) */
export interface CreatePlayRecordFieldBoss {
  basePointId: number;
  fieldBossId: number;
}

/** 保存する拠点候補地の施設(決定の記録 0022) */
export interface CreatePlayRecordBase {
  basePointId: number;
  facilityTypeId: string;
  /** null は属性なし */
  attribute: BaseAttribute | null;
}

/**
 * 保存する収縮先。第 1 次は zoneId(収縮候補地)だけ、第 2 次は secondShrinkPointId(第二収縮地点)だけを持つ(決定の記録 0008)。
 */
export interface CreatePlayRecordEntry {
  day: 1 | 2;
  phase: 1 | 2;
  zoneId: number | null;
  secondShrinkPointId: number | null;
}

/** プレイ記録の保存の出力(201) */
export interface CreatePlayRecordResponse {
  id: number;
  createdAt: string;
}

// ==========================================
// ビルドシミュレーター
// ==========================================

/** 遺物効果ランク別数値 */
export interface RelicEffectRank {
  rank: number;
  /** 数で表せない効果(unit が none)では null */
  value: number | null;
  unit: "multiplier" | "percent" | "flat" | "per_sec" | "none";
  hasDemerit: boolean;
}

/** 遺物効果マスタ */
export interface RelicEffect {
  id: number;
  categoryId: string;
  categoryNameJa: string;
  /** 分類の並び順。小さいほうが先(ビルドシミュレーター 3.2) */
  categorySortOrder: number;
  nameJa: string;
  isDeep: boolean;
  effectSign: "positive" | "negative";
  calcType: "multiply" | "percent_add" | "flat_add" | "special";
  attribute: string | null;
  stackable: "yes" | "no" | "conditional";
  rankMin: number;
  rankMax: number;
  conditionJa: string | null;
  notesJa: string | null;
  ranks: RelicEffectRank[];
}
