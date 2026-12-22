"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { getBasePoints, getFacilityTypes } from "@/lib/api";
import { NORMAL_MAP_ID, baseMapId, facilityBasePoints, type FacilityBasePoint } from "@/lib/recordBases";
import type { BasePoint, FacilityType } from "@/types";

/** 地変を変えて拠点の施設を空にしたときの文言(AC-REC-39) */
export const BASES_CLEARED_MESSAGE = "地変を変えたので、拠点の施設を空にしました";

/**
 * プレイ記録の「拠点」のタブで使うマスタを取る(プレイ記録 3.7)。
 * 施設の種類と通常のマップの拠点候補地は 1 度だけ取り、地変のマップの拠点候補地は地変を選んだときに取って覚えておく。
 * retry を呼ぶと取り直す。
 *
 * @param jihenId 条件の地変。null は地変なし
 */
export function useRecordBases(jihenId: string | null) {
  const [facilityTypes, setFacilityTypes] = useState<FacilityType[]>([]);
  // マップごとの拠点候補地。まだ取っていないマップは鍵を持たない
  const [pointsByMap, setPointsByMap] = useState<Record<string, BasePoint[]>>({});
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setError(null);
    Promise.all([getFacilityTypes(), getBasePoints(NORMAL_MAP_ID)])
      .then(([types, normal]) => {
        if (cancelled) return;
        setFacilityTypes(types);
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

  return {
    /** 「拠点」のタブに出すマップ。取り終えるまでと失敗したときは null */
    mapId,
    /** 出す拠点候補地(大拠点と小拠点) */
    basePoints,
    facilityTypes,
    loading,
    /** 取得に失敗したときの文言(画面の共通仕様 3.10)。成功していれば null */
    error,
    retry: () => setAttempt((n) => n + 1),
  };
}

/**
 * 出す拠点候補地のマップが変わったら、入れた拠点の施設を空にして知らせる(プレイ記録 3.7、AC-REC-39)。
 * マップを初めて決めたとき(画面を開いたときと下書きを戻したとき)は空にしない。
 *
 * @param mapId 出す拠点候補地のマップ。まだ決まっていなければ null で、そのときは何もしない
 * @param hasBases 拠点の施設を 1 つ以上入れているか。入れていなければ空にせず、知らせも出さない
 * @param clearBases 拠点の施設を空にする
 */
export function useClearBasesOnMapChange(mapId: string | null, hasBases: boolean, clearBases: () => void) {
  const previous = useRef<string | null>(null);
  const [cleared, setCleared] = useState(false);

  useEffect(() => {
    if (mapId === null) return;
    const before = previous.current;
    previous.current = mapId;
    if (before !== null && before !== mapId && hasBases) {
      clearBases();
      setCleared(true);
    }
  }, [mapId, hasBases, clearBases]);

  // 知らせの部品は閉じる処理が替わると時間を数え直すので、同じ関数を返す
  const dismissCleared = useCallback(() => setCleared(false), []);
  return { cleared, dismissCleared };
}

function errorMessage(reason: unknown): string {
  return reason instanceof Error ? reason.message : "マスタを取得できませんでした";
}
