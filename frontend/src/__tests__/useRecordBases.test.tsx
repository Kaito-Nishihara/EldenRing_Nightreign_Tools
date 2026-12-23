import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, act, waitFor } from "@testing-library/react";
import type { BasePoint, FacilityType } from "@/types";

// API は差し替える
const getFacilityTypes = vi.fn();
const getBasePoints = vi.fn();
vi.mock("@/lib/api", () => ({
  getFacilityTypes: () => getFacilityTypes(),
  getBasePoints: (mapId: string) => getBasePoints(mapId),
}));

import { useClearBasesOnMapChange, useRecordBases } from "@/hooks/useRecordBases";

const FACILITY_TYPES: FacilityType[] = [{ id: "small_fort", nameJa: "小砦", baseKind: "major", hasAttribute: true }];

const POINTS: Record<string, BasePoint[]> = {
  normal: [
    { id: 7, mapId: "normal", kind: "major", x: 1, y: 1 },
    { id: 17, mapId: "normal", kind: "minor", x: 2, y: 2 },
    { id: 28, mapId: "normal", kind: "field_boss", x: 3, y: 3 },
  ],
  rotted_forest: [{ id: 50, mapId: "rotted_forest", kind: "major", x: 4, y: 4 }],
  crater: [],
};

beforeEach(() => {
  getFacilityTypes.mockReset().mockResolvedValue(FACILITY_TYPES);
  getBasePoints.mockReset().mockImplementation((mapId: string) => Promise.resolve(POINTS[mapId] ?? []));
});

describe("useRecordBases(プレイ記録 3.7)", () => {
  it("地変なしでは、通常のマップの大拠点と小拠点を出す", async () => {
    const { result } = renderHook(() => useRecordBases(null));

    await waitFor(() => expect(result.current.mapId).toBe("normal"));
    expect(result.current.basePoints.map((p) => p.id)).toEqual([7, 17]);
    expect(result.current.facilityTypes).toEqual(FACILITY_TYPES);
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

describe("useClearBasesOnMapChange(プレイ記録 3.7)", () => {
  it("AC-REC-39: 拠点を入れた後に出すマップが変わると、施設を空にして知らせる", () => {
    const clearBases = vi.fn();
    const { result, rerender } = renderHook(({ mapId }) => useClearBasesOnMapChange(mapId, true, clearBases), {
      initialProps: { mapId: "normal" as string | null },
    });

    rerender({ mapId: null });
    rerender({ mapId: "rotted_forest" });

    expect(clearBases).toHaveBeenCalledTimes(1);
    expect(result.current.cleared).toBe(true);
    act(() => result.current.dismissCleared());
    expect(result.current.cleared).toBe(false);
  });

  it("マップを初めて決めたときと、同じマップに戻ったときは空にしない", () => {
    const clearBases = vi.fn();
    const { result, rerender } = renderHook(({ mapId }) => useClearBasesOnMapChange(mapId, true, clearBases), {
      initialProps: { mapId: null as string | null },
    });

    rerender({ mapId: "rotted_forest" });
    rerender({ mapId: null });
    rerender({ mapId: "rotted_forest" });

    expect(clearBases).not.toHaveBeenCalled();
    expect(result.current.cleared).toBe(false);
  });

  it("拠点を入れていなければ、マップが変わっても知らせない", () => {
    const clearBases = vi.fn();
    const { result, rerender } = renderHook(({ mapId }) => useClearBasesOnMapChange(mapId, false, clearBases), {
      initialProps: { mapId: "normal" as string | null },
    });

    rerender({ mapId: "rotted_forest" });

    expect(clearBases).not.toHaveBeenCalled();
    expect(result.current.cleared).toBe(false);
  });
});
