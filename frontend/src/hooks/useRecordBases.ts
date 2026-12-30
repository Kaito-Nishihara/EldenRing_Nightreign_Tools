"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { getBasePoints, getFacilityTypes, getFieldBosses } from "@/lib/api";
import { NORMAL_MAP_ID, baseMapId, facilityBasePoints, type FacilityBasePoint } from "@/lib/recordBases";
import { fieldBossBasePoints, type FieldBossBasePoint } from "@/lib/recordFieldBosses";
import type { BasePoint, FacilityType, FieldBoss } from "@/types";

/** 地変を変えて拠点の施設を空にしたときの文言(AC-REC-39) */
export const BASES_CLEARED_MESSAGE = "地変を変えたので、拠点の施設を空にしました";

/** 地変を変えて強敵のボスを空にしたときの文言(プレイ記録 3.8) */
export const FIELD_BOSSES_CLEARED_MESSAGE = "地変を変えたので、強敵のボスを空にしました";

/** 地変を変えて拠点の施設と強敵のボスの両方を空にしたときの文言。知らせを 1 つにまとめる(プレイ記録 3.8) */
export const BASES_AND_FIELD_BOSSES_CLEARED_MESSAGE = "地変を変えたので、拠点の施設と強敵のボスを空にしました";

/**
 * プレイ記録の「拠点」と「強敵」のタブで使うマスタを取る(プレイ記録 3.7、3.8)。
 * 2 つのタブは、同じ決まりで選んだ 1 つのマップの拠点候補地を出す。
 * 施設の種類とフィールドボスと通常のマップの拠点候補地は 1 度だけ取り、地変のマップの拠点候補地は地変を選んだときに取って覚えておく。
 * retry を呼ぶと取り直す。
 *
 * @param jihenId 条件の地変。null は地変なし
 */
export function useRecordBases(jihenId: string | null) {
  const [facilityTypes, setFacilityTypes] = useState<FacilityType[]>([]);
  const [fieldBosses, setFieldBosses] = useState<FieldBoss[]>([]);
  // マップごとの拠点候補地。まだ取っていないマップは鍵を持たない
  const [pointsByMap, setPointsByMap] = useState<Record<string, BasePoint[]>>({});
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setError(null);
    Promise.all([getFacilityTypes(), getFieldBosses(), getBasePoints(NORMAL_MAP_ID)])
      .then(([types, bosses, normal]) => {
        if (cancelled) return;
        setFacilityTypes(types);
        setFieldBosses(bosses);
        setPointsByMap((previous) => ({ ...previous, [NORMAL_MAP_ID]: normal }));
      })
      .catch((reason: unknown) => {
        if (!cancelled) setError(errorMessage(reason));
      });
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  const jihenLoaded = jihenId === null || jihenId in pointsByMap;
  useEffect(() => {
    if (jihenId === null || jihenLoaded) return;
    let cancelled = false;
    getBasePoints(jihenId)
      .then((points) => {
        if (!cancelled) setPointsByMap((previous) => ({ ...previous, [jihenId]: points }));
      })
      .catch((reason: unknown) => {
        if (!cancelled) setError(errorMessage(reason));
      });
    return () => {
      cancelled = true;
    };
  }, [jihenId, jihenLoaded, attempt]);

  // 通常のマップと地変のマップの両方を取り終えるまで、出すマップを決めない
  const loading = error === null && (!(NORMAL_MAP_ID in pointsByMap) || !jihenLoaded);
  const mapId = loading || error !== null ? null : baseMapId(jihenId, jihenId === null ? [] : pointsByMap[jihenId]);
  const basePoints: FacilityBasePoint[] = mapId === null ? [] : facilityBasePoints(pointsByMap[mapId] ?? []);
  const fieldBossPoints: FieldBossBasePoint[] = mapId === null ? [] : fieldBossBasePoints(pointsByMap[mapId] ?? []);

  return {
    /** 「拠点」と「強敵」のタブに出すマップ。取り終えるまでと失敗したときは null */
    mapId,
    /** 出す拠点候補地(大拠点と小拠点) */
    basePoints,
    /** 出す強敵の拠点候補地 */
    fieldBossPoints,
    facilityTypes,
    /** 表示中のフィールドボス */
    fieldBosses,
    loading,
    /** 取得に失敗したときの文言(画面の共通仕様 3.10)。成功していれば null */
    error,
    retry: () => setAttempt((n) => n + 1),
  };
}

/** 地変を変えたときに空にする入力 */
export interface MapBoundInputs {
  /** 拠点の施設を 1 つ以上入れているか */
  hasBases: boolean;
  /** 強敵のボスを 1 つ以上入れているか */
  hasFieldBosses: boolean;
  clearBases: () => void;
  clearFieldBosses: () => void;
}

/**
 * 出す拠点候補地のマップが変わったら、入れた拠点の施設と強敵のボスを空にして知らせる(プレイ記録 3.7、3.8、AC-REC-39)。
 * 両方を空にしたときは、知らせを 1 つにまとめる。
 * マップを初めて決めたとき(画面を開いたときと下書きを戻したとき)は空にしない。
 *
 * @param mapId 出す拠点候補地のマップ。まだ決まっていなければ null で、そのときは何もしない
 * @param inputs 空にする入力。どちらも入れていなければ空にせず、知らせも出さない
 */
export function useClearOnMapChange(mapId: string | null, inputs: MapBoundInputs) {
  const { hasBases, hasFieldBosses, clearBases, clearFieldBosses } = inputs;
  const previous = useRef<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (mapId === null) return;
    const before = previous.current;
    previous.current = mapId;
    if (before === null || before === mapId || (!hasBases && !hasFieldBosses)) return;
    if (hasBases) clearBases();
    if (hasFieldBosses) clearFieldBosses();
    setMessage(clearedMessage(hasBases, hasFieldBosses));
  }, [mapId, hasBases, hasFieldBosses, clearBases, clearFieldBosses]);

  // 知らせの部品は閉じる処理が替わると時間を数え直すので、同じ関数を返す
  const dismiss = useCallback(() => setMessage(null), []);
  return {
    /** 出す知らせの文言。出さないときは null */
    message,
    dismiss,
  };
}

function clearedMessage(bases: boolean, fieldBosses: boolean): string {
  if (bases && fieldBosses) return BASES_AND_FIELD_BOSSES_CLEARED_MESSAGE;
  return bases ? BASES_CLEARED_MESSAGE : FIELD_BOSSES_CLEARED_MESSAGE;
}

function errorMessage(reason: unknown): string {
  return reason instanceof Error ? reason.message : "マスタを取得できませんでした";
}
