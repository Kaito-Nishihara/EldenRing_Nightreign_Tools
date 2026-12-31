import type { BaseAttribute, BasePoint, FacilityType } from "@/types";

/**
 * プレイ記録の拠点の施設の決まり(プレイ記録 3.7、決定の記録 0022)。
 * 画面の状態に頼らない計算だけを置き、フックと部品から使う。
 */

/** 通常のマップの識別子 */
export const NORMAL_MAP_ID = "normal";

/** 属性の識別子と名前。選択の欄はこの順に並べる(プレイ記録 4 章の表の順) */
export const BASE_ATTRIBUTES: readonly { id: BaseAttribute; label: string }[] = [
  { id: "fire", label: "炎" },
  { id: "magic", label: "魔力" },
  { id: "holy", label: "聖" },
  { id: "lightning", label: "雷" },
  { id: "frost", label: "冷気" },
  { id: "poison", label: "毒" },
  { id: "scarlet_rot", label: "腐敗" },
  { id: "bleed", label: "出血" },
  { id: "sleep", label: "睡眠" },
  { id: "madness", label: "発狂" },
  { id: "death", label: "死" },
];

/** 1 つの拠点候補地に入れた施設 */
export interface BaseInput {
  basePointId: number;
  facilityTypeId: string;
  /** null は属性なし */
  attribute: BaseAttribute | null;
}

/** 施設を入れられる拠点候補地の種類。強敵と固定は施設を入れない */
export type FacilityBaseKind = FacilityType["baseKind"];

/** 施設を入れられる拠点候補地(大拠点と小拠点) */
export type FacilityBasePoint = BasePoint & { kind: FacilityBaseKind };

export function isBaseAttribute(value: unknown): value is BaseAttribute {
  return BASE_ATTRIBUTES.some((attribute) => attribute.id === value);
}

/** 施設を入れられる拠点候補地だけを残す */
export function facilityBasePoints(points: BasePoint[]): FacilityBasePoint[] {
  return points.filter((point): point is FacilityBasePoint => point.kind === "major" || point.kind === "minor");
}

/**
 * 「拠点」のタブに出す拠点候補地のマップ。
 * 地変のマップに施設を入れられる拠点候補地が 1 つ以上あれば、そのマップにする。なければ通常のマップにする。
 */
export function baseMapId(jihenId: string | null, jihenPoints: BasePoint[]): string {
  return jihenId !== null && facilityBasePoints(jihenPoints).length > 0 ? jihenId : NORMAL_MAP_ID;
}

/** 拠点候補地の名前。名前があれば名前、なければ「大拠点 7 番」の形 */
export function basePointLabel(point: FacilityBasePoint): string {
  return point.nameJa || `${point.kind === "major" ? "大拠点" : "小拠点"} ${point.id} 番`;
}

/** その拠点候補地に入れられる施設の種類。大拠点なら大拠点の施設、小拠点なら小拠点の施設だけ */
export function facilitiesFor(kind: FacilityBaseKind, facilityTypes: FacilityType[]): FacilityType[] {
  return facilityTypes.filter((facility) => facility.baseKind === kind);
}

/** 施設と属性の表示。例: 「小砦(炎)」。属性がなければ「教会」。施設の種類が見つからなければ識別子を出す */
export function facilityLabel(input: BaseInput, facilityTypes: FacilityType[]): string {
  const name = facilityTypes.find((facility) => facility.id === input.facilityTypeId)?.nameJa ?? input.facilityTypeId;
  const attribute = BASE_ATTRIBUTES.find((candidate) => candidate.id === input.attribute)?.label;
  return attribute ? `${name}(${attribute})` : name;
}

/**
 * 拠点候補地の施設を入れ直す。
 * 施設の種類が null(「選ばない」)なら、その拠点候補地の入力を外す(プレイ記録 3.7)。
 * 属性を持たない施設を選んだときは、属性を null にする。
 */
export function putBase(
  bases: readonly BaseInput[],
  basePointId: number,
  facility: FacilityType | null,
  attribute: BaseAttribute | null
): BaseInput[] {
  const others = bases.filter((base) => base.basePointId !== basePointId);
  if (facility === null) {
    return others;
  }
  return [...others, { basePointId, facilityTypeId: facility.id, attribute: facility.hasAttribute ? attribute : null }];
}

/** 出している拠点候補地のうち、入力のある数。タブの「拠点 3 / 27」と「強敵 2 / 10」の分子 */
export function countBases(bases: readonly { basePointId: number }[], points: readonly BasePoint[]): number {
  return bases.filter((base) => points.some((point) => point.id === base.basePointId)).length;
}
