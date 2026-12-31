import { describe, it, expect } from "vitest";
import {
  fieldBossBasePoints,
  fieldBossLabel,
  fieldBossPointLabel,
  groupFieldBosses,
  putFieldBoss,
} from "@/lib/recordFieldBosses";
import type { BasePoint, FieldBoss } from "@/types";

const FIELD_BOSSES: FieldBoss[] = [
  { id: 1, nameJa: "亜人の女王", tier: "normal" },
  { id: 2, nameJa: "黄金カバ", tier: "normal" },
  { id: 12, nameJa: "黄金樹の化身", tier: "dreadful" },
];

function point(id: number, kind: BasePoint["kind"], nameJa?: string): BasePoint {
  return { id, kind, mapId: "normal", nameJa, x: 100, y: 100 };
}

describe("lib/recordFieldBosses(プレイ記録 3.8)", () => {
  it("強敵の拠点候補地だけを残し、大拠点と小拠点と固定は出さない", () => {
    const points = [point(7, "major"), point(17, "minor"), point(30, "field_boss"), point(40, "fixed", "円卓")];

    expect(fieldBossBasePoints(points).map((p) => p.id)).toEqual([30]);
  });

  it("一覧の行の名前は、名前があれば名前、なければ「強敵 30 番」", () => {
    const [unnamed, named] = fieldBossBasePoints([point(30, "field_boss"), point(31, "field_boss", "北の崖")]);

    expect(fieldBossPointLabel(unnamed)).toBe("強敵 30 番");
    expect(fieldBossPointLabel(named)).toBe("北の崖");
  });

  it("AC-REC-51: フィールドボスを「フィールドボス」と「恐るべき強敵」の 2 つの組に分ける", () => {
    expect(groupFieldBosses(FIELD_BOSSES).map((g) => [g.label, g.bosses.map((b) => b.id)])).toEqual([
      ["フィールドボス", [1, 2]],
      ["恐るべき強敵", [12]],
    ]);
  });

  it("AC-REC-50: 恐るべき強敵の名前には「赤」の印を付け、通常のボスには付けない", () => {
    expect(fieldBossLabel({ basePointId: 30, fieldBossId: 12 }, FIELD_BOSSES)).toBe("赤 黄金樹の化身");
    expect(fieldBossLabel({ basePointId: 30, fieldBossId: 1 }, FIELD_BOSSES)).toBe("亜人の女王");
    // 非表示にされて一覧にないボスは、識別子を出す
    expect(fieldBossLabel({ basePointId: 30, fieldBossId: 99 }, FIELD_BOSSES)).toBe("99");
  });

  it("入れ直すと前の値を置き換え、null なら外す", () => {
    const entries = putFieldBoss([{ basePointId: 30, fieldBossId: 1 }], 30, 12);

    expect(entries).toEqual([{ basePointId: 30, fieldBossId: 12 }]);
    expect(putFieldBoss(entries, 30, null)).toEqual([]);
  });
});
