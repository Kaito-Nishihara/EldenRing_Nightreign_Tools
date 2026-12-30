import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, act, waitFor } from "@testing-library/react";
import type { BasePoint, FacilityType, FieldBoss } from "@/types";

// API は差し替える
const getFacilityTypes = vi.fn();
const getBasePoints = vi.fn();
const getFieldBosses = vi.fn();
vi.mock("@/lib/api", () => ({
  getFacilityTypes: () => getFacilityTypes(),
  getFieldBosses: () => getFieldBosses(),
  getBasePoints: (mapId: string) => getBasePoints(mapId),
}));

import {
  BASES_AND_FIELD_BOSSES_CLEARED_MESSAGE,
  BASES_CLEARED_MESSAGE,
  FIELD_BOSSES_CLEARED_MESSAGE,
  useClearOnMapChange,
  useRecordBases,
} from "@/hooks/useRecordBases";

const FACILITY_TYPES: FacilityType[] = [{ id: "small_fort", nameJa: "小砦", baseKind: "major", hasAttribute: true }];

const FIELD_BOSSES: FieldBoss[] = [
  { id: 1, nameJa: "亜人の女王", tier: "normal" },
  { id: 12, nameJa: "黄金樹の化身", tier: "dreadful" },
];

const POINTS: Record<string, BasePoint[]> = {
  normal: [
    { id: 7, mapId: "normal", kind: "major", x: 1, y: 1 },
    { id: 17, mapId: "normal", kind: "minor", x: 2, y: 2 },
    { id: 28, mapId: "normal", kind: "field_boss", x: 3, y: 3 },
  ],
  rotted_forest: [
    { id: 50, mapId: "rotted_forest", kind: "major", x: 4, y: 4 },
    { id: 51, mapId: "rotted_forest", kind: "field_boss", x: 5, y: 5 },
  ],
  crater: [],
};

beforeEach(() => {
  getFacilityTypes.mockReset().mockResolvedValue(FACILITY_TYPES);
  getFieldBosses.mockReset().mockResolvedValue(FIELD_BOSSES);
  getBasePoints.mockReset().mockImplementation((mapId: string) => Promise.resolve(POINTS[mapId] ?? []));
});

describe("useRecordBases(プレイ記録 3.7)", () => {
  it("地変なしでは、通常のマップの大拠点と小拠点を出す", async () => {
    const { result } = renderHook(() => useRecordBases(null));

    await waitFor(() => expect(result.current.mapId).toBe("normal"));
    expect(result.current.basePoints.map((p) => p.id)).toEqual([7, 17]);
    expect(result.current.facilityTypes).toEqual(FACILITY_TYPES);
  });

  it("強敵のタブには、拠点のタブと同じマップの強敵だけを出し、フィールドボスも取る(プレイ記録 3.8)", async () => {
    const { result, rerender } = renderHook(({ jihenId }) => useRecordBases(jihenId), {
      initialProps: { jihenId: null as string | null },
    });
    await waitFor(() => expect(result.current.mapId).toBe("normal"));
    expect(result.current.fieldBossPoints.map((p) => p.id)).toEqual([28]);
    expect(result.current.fieldBosses).toEqual(FIELD_BOSSES);

    rerender({ jihenId: "rotted_forest" });

    await waitFor(() => expect(result.current.mapId).toBe("rotted_forest"));
    expect(result.current.fieldBossPoints.map((p) => p.id)).toEqual([51]);
  });

  it("AC-REC-56: フィールドボスの取得に失敗すると、ほかのマスタと同じく文言を返す", async () => {
    getFieldBosses.mockRejectedValue(new Error("マスタを取得できませんでした"));

    const { result } = renderHook(() => useRecordBases(null));

    await waitFor(() => expect(result.current.error).toBe("マスタを取得できませんでした"));
    expect(result.current.mapId).toBeNull();
  });

  it("地変のマップに拠点候補地があればそのマップ、なければ通常のマップを出す", async () => {
    const { result, rerender } = renderHook(({ jihenId }) => useRecordBases(jihenId), {
      initialProps: { jihenId: "rotted_forest" as string | null },
    });
    await waitFor(() => expect(result.current.mapId).toBe("rotted_forest"));
    expect(result.current.basePoints.map((p) => p.id)).toEqual([50]);

    rerender({ jihenId: "crater" });

    await waitFor(() => expect(result.current.mapId).toBe("normal"));
  });

  it("取得に失敗すると文言を返し、出すマップを決めない", async () => {
    getFacilityTypes.mockRejectedValue(new Error("マスタを取得できませんでした"));

    const { result } = renderHook(() => useRecordBases(null));

    await waitFor(() => expect(result.current.error).toBe("マスタを取得できませんでした"));
    expect(result.current.mapId).toBeNull();
  });
});

describe("useClearOnMapChange(プレイ記録 3.7、3.8)", () => {
  function render(hasBases: boolean, hasFieldBosses: boolean, initialMapId: string | null) {
    const clearBases = vi.fn();
    const clearFieldBosses = vi.fn();
    const hook = renderHook(
      ({ mapId }) => useClearOnMapChange(mapId, { hasBases, hasFieldBosses, clearBases, clearFieldBosses }),
      { initialProps: { mapId: initialMapId } }
    );
    return { ...hook, clearBases, clearFieldBosses };
  }

  it("AC-REC-39: 拠点を入れた後に出すマップが変わると、施設を空にして知らせる", () => {
    const { result, rerender, clearBases, clearFieldBosses } = render(true, false, "normal");

    rerender({ mapId: null });
    rerender({ mapId: "rotted_forest" });

    expect(clearBases).toHaveBeenCalledTimes(1);
    expect(clearFieldBosses).not.toHaveBeenCalled();
    expect(result.current.message).toBe(BASES_CLEARED_MESSAGE);
    act(() => result.current.dismiss());
    expect(result.current.message).toBeNull();
  });

  it("強敵だけを入れた後に出すマップが変わると、強敵のボスを空にして知らせる", () => {
    const { result, rerender, clearBases, clearFieldBosses } = render(false, true, "normal");

    rerender({ mapId: "rotted_forest" });

    expect(clearBases).not.toHaveBeenCalled();
    expect(clearFieldBosses).toHaveBeenCalledTimes(1);
    expect(result.current.message).toBe(FIELD_BOSSES_CLEARED_MESSAGE);
  });

  it("拠点と強敵の両方を空にしたときは、知らせを 1 つにまとめる", () => {
    const { result, rerender, clearBases, clearFieldBosses } = render(true, true, "normal");

    rerender({ mapId: "rotted_forest" });

    expect(clearBases).toHaveBeenCalledTimes(1);
    expect(clearFieldBosses).toHaveBeenCalledTimes(1);
    expect(result.current.message).toBe(BASES_AND_FIELD_BOSSES_CLEARED_MESSAGE);
  });

  it("マップを初めて決めたときと、同じマップに戻ったときは空にしない", () => {
    const { result, rerender, clearBases } = render(true, true, null);

    rerender({ mapId: "rotted_forest" });
    rerender({ mapId: null });
    rerender({ mapId: "rotted_forest" });

    expect(clearBases).not.toHaveBeenCalled();
    expect(result.current.message).toBeNull();
  });

  it("拠点も強敵も入れていなければ、マップが変わっても知らせない", () => {
    const { result, rerender, clearBases, clearFieldBosses } = render(false, false, "normal");

    rerender({ mapId: "rotted_forest" });

    expect(clearBases).not.toHaveBeenCalled();
    expect(clearFieldBosses).not.toHaveBeenCalled();
    expect(result.current.message).toBeNull();
  });
});
