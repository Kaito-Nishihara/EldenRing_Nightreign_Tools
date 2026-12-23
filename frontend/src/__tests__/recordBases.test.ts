import { describe, it, expect } from "vitest";
import {
  baseMapId,
  basePointLabel,
  countBases,
  facilitiesFor,
  facilityBasePoints,
  facilityLabel,
  putBase,
} from "@/lib/recordBases";
import type { BasePoint, FacilityType } from "@/types";

const FACILITY_TYPES: FacilityType[] = [
  { id: "small_fort", nameJa: "小砦", baseKind: "major", hasAttribute: true },
  { id: "ruins", nameJa: "遺跡", baseKind: "major", hasAttribute: true },
  { id: "church", nameJa: "教会", baseKind: "minor", hasAttribute: false },
  { id: "sorcerers_rise", nameJa: "魔術師塔", baseKind: "minor", hasAttribute: false },
  { id: "village", nameJa: "村", baseKind: "minor", hasAttribute: false },
];

function point(id: number, kind: BasePoint["kind"], mapId = "normal", nameJa?: string): BasePoint {
  return { id, kind, mapId, nameJa, x: 100, y: 100 };
}

describe("lib/recordBases(プレイ記録 3.7)", () => {
  it("大拠点と小拠点だけを残し、強敵と固定は出さない", () => {
    const points = [point(7, "major"), point(17, "minor"), point(28, "field_boss"), point(40, "fixed", "normal", "円卓")];

    expect(facilityBasePoints(points).map((p) => p.id)).toEqual([7, 17]);
  });

  it("地変のマップに大拠点か小拠点があればそのマップ、なければ通常のマップを出す", () => {
    expect(baseMapId("rotted_forest", [point(50, "major", "rotted_forest")])).toBe("rotted_forest");
    expect(baseMapId("crater", [point(60, "fixed", "crater", "火口の拠点")])).toBe("normal");
    expect(baseMapId("crater", [])).toBe("normal");
    expect(baseMapId(null, [])).toBe("normal");
  });

  it("拠点候補地の名前は、名前があれば名前、なければ「大拠点 7 番」の形にする", () => {
    expect(basePointLabel({ ...point(7, "major"), kind: "major" })).toBe("大拠点 7 番");
    expect(basePointLabel({ ...point(17, "minor"), kind: "minor" })).toBe("小拠点 17 番");
    expect(basePointLabel({ ...point(5, "major", "normal", "湖沼"), kind: "major" })).toBe("湖沼");
  });

  it("AC-REC-35: 小拠点に入れられる施設は「教会」「魔術師塔」「村」だけ", () => {
    expect(facilitiesFor("minor", FACILITY_TYPES).map((f) => f.nameJa)).toEqual(["教会", "魔術師塔", "村"]);
  });

  it("AC-REC-34: 施設と属性は「小砦(炎)」、属性がなければ「教会」と出す", () => {
    expect(facilityLabel({ basePointId: 7, facilityTypeId: "small_fort", attribute: "fire" }, FACILITY_TYPES)).toBe("小砦(炎)");
    expect(facilityLabel({ basePointId: 17, facilityTypeId: "church", attribute: null }, FACILITY_TYPES)).toBe("教会");
  });

  it("同じ拠点候補地に入れ直すと置き換わり、null を渡すと外れる", () => {
    const smallFort = FACILITY_TYPES[0];
    const ruins = FACILITY_TYPES[1];
    const first = putBase([], 7, smallFort, "fire");
    const replaced = putBase(first, 7, ruins, "holy");

    expect(replaced).toEqual([{ basePointId: 7, facilityTypeId: "ruins", attribute: "holy" }]);
    expect(putBase(replaced, 7, null, null)).toEqual([]);
  });

  it("入れた数は、出している拠点候補地の分だけを数える", () => {
    const bases = [
      { basePointId: 7, facilityTypeId: "small_fort", attribute: null },
      { basePointId: 99, facilityTypeId: "church", attribute: null },
    ];

    expect(countBases(bases, [point(7, "major"), point(17, "minor")])).toBe(1);
  });
});
