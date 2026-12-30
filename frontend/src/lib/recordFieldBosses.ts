import type { BasePoint, FieldBoss, FieldBossTier } from "@/types";

/**
 * プレイ記録の強敵のフィールドボスの決まり(プレイ記録 3.8、決定の記録 0023)。
 * 画面の状態に頼らない計算だけを置き、フックと部品から使う。
 */

/** 1 つの強敵の拠点候補地に入れたフィールドボス */
export interface FieldBossInput {
  basePointId: number;
  fieldBossId: number;
}

/** 強敵の拠点候補地 */
export type FieldBossBasePoint = BasePoint & { kind: "field_boss" };

/** 選択の欄の組。この順に並べる(プレイ記録 3.8) */
export const FIELD_BOSS_GROUPS: readonly { tier: FieldBossTier; label: string }[] = [
  { tier: "normal", label: "フィールドボス" },
  { tier: "dreadful", label: "恐るべき強敵" },
];

/** 恐るべき強敵の名前の前に付ける印。色だけで分類を示さないためである(プレイ記録 3.8) */
export const DREADFUL_MARK = "赤";

/** 強敵の拠点候補地だけを残す */
export function fieldBossBasePoints(points: BasePoint[]): FieldBossBasePoint[] {
  return points.filter((point): point is FieldBossBasePoint => point.kind === "field_boss");
}

/** 強敵の一覧の行の名前。名前があれば名前、なければ「強敵 30 番」の形 */
export function fieldBossPointLabel(point: FieldBossBasePoint): string {
  return point.nameJa || `強敵 ${point.id} 番`;
}

/** フィールドボスを分類ごとに分ける。組の中は受け取った順(識別子の順)のままにする */
export function groupFieldBosses(fieldBosses: FieldBoss[]): { tier: FieldBossTier; label: string; bosses: FieldBoss[] }[] {
  return FIELD_BOSS_GROUPS.map((group) => ({ ...group, bosses: fieldBosses.filter((boss) => boss.tier === group.tier) }));
}

/**
 * マップの丸の下に出すボスの名前。恐るべき強敵なら印を付ける(例: 「赤 黄金樹の化身」)。
 * フィールドボスが一覧に見つからなければ識別子を出す。
 */
export function fieldBossLabel(input: FieldBossInput, fieldBosses: FieldBoss[]): string {
  const boss = fieldBosses.find((candidate) => candidate.id === input.fieldBossId);
  if (boss === undefined) {
    return String(input.fieldBossId);
  }
  return boss.tier === "dreadful" ? `${DREADFUL_MARK} ${boss.nameJa}` : boss.nameJa;
}

/**
 * 強敵の拠点候補地のフィールドボスを入れ直す。
 * null(「選ばない」)なら、その場所の入力を外す(プレイ記録 3.8)。
 * 同じフィールドボスを違う場所に入れてもよい(決定の記録 0023)。
 */
export function putFieldBoss(
  fieldBosses: readonly FieldBossInput[],
  basePointId: number,
  fieldBossId: number | null
): FieldBossInput[] {
  const others = fieldBosses.filter((entry) => entry.basePointId !== basePointId);
  return fieldBossId === null ? others : [...others, { basePointId, fieldBossId }];
}
