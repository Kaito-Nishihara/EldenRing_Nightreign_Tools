import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, fireEvent, cleanup, within } from "@testing-library/react";
import BasePanel from "@/components/record/BasePanel";
import Tabs from "@/components/ui/Tabs";
import type { BaseInput, FacilityBasePoint } from "@/lib/recordBases";
import type { FacilityType } from "@/types";

afterEach(cleanup);

const facilityTypes: FacilityType[] = [
  { id: "small_fort", nameJa: "小砦", baseKind: "major", hasAttribute: true },
  { id: "ruins", nameJa: "遺跡", baseKind: "major", hasAttribute: true },
  { id: "church", nameJa: "教会", baseKind: "minor", hasAttribute: false },
  { id: "sorcerers_rise", nameJa: "魔術師塔", baseKind: "minor", hasAttribute: false },
  { id: "village", nameJa: "村", baseKind: "minor", hasAttribute: false },
];
const major: FacilityBasePoint = { id: 7, mapId: "normal", kind: "major", x: 100, y: 100 };
const minor: FacilityBasePoint = { id: 17, mapId: "normal", kind: "minor", x: 200, y: 200 };

function renderPanel(selected: FacilityBasePoint | null, bases: BaseInput[] = []) {
  const onChange = vi.fn();
  render(
    <BasePanel
      basePoints={[major, minor]}
      bases={bases}
      facilityTypes={facilityTypes}
      filledCount={bases.length}
      selected={selected}
      onChange={onChange}
    />
  );
  return onChange;
}

/** マップで選んだ拠点候補地の欄。一覧の欄と同じ名前なので、一覧の外の最初の欄を取る */
function selectedField(name: string): HTMLSelectElement {
  return screen.getAllByLabelText(name)[0] as HTMLSelectElement;
}

describe("BasePanel(プレイ記録 3.7)", () => {
  it("AC-REC-34: 大拠点で施設に「小砦」を選ぶと、属性の欄が出て、選んだ施設を渡す", () => {
    const onChange = renderPanel(major);

    fireEvent.change(selectedField("大拠点 7 番の施設"), { target: { value: "small_fort" } });

    expect(onChange).toHaveBeenCalledWith(7, facilityTypes[0], null);
  });

  it("AC-REC-34: 小砦を入れた大拠点で属性に「炎」を選ぶと、fire を渡す", () => {
    const onChange = renderPanel(major, [{ basePointId: 7, facilityTypeId: "small_fort", attribute: null }]);

    fireEvent.change(selectedField("大拠点 7 番の属性"), { target: { value: "fire" } });

    expect(onChange).toHaveBeenCalledWith(7, facilityTypes[0], "fire");
  });

  it("AC-REC-35: 小拠点の施設の欄には「教会」「魔術師塔」「村」だけが並び、属性の欄が出ない", () => {
    renderPanel(minor, [{ basePointId: 17, facilityTypeId: "church", attribute: null }]);

    const options = within(selectedField("小拠点 17 番の施設")).getAllByRole("option").map((option) => option.textContent);
    expect(options).toEqual(["選ばない", "教会", "魔術師塔", "村"]);
    expect(screen.queryByLabelText("小拠点 17 番の属性")).toBeNull();
  });

  it("施設の種類を「選ばない」に戻すと、null を渡す", () => {
    const onChange = renderPanel(major, [{ basePointId: 7, facilityTypeId: "small_fort", attribute: "fire" }]);

    fireEvent.change(selectedField("大拠点 7 番の施設"), { target: { value: "" } });

    expect(onChange).toHaveBeenCalledWith(7, null, "fire");
  });

  it("AC-REC-40: 一覧には出している拠点候補地ごとに施設の欄があり、マップで選ばなくても入れられる", () => {
    const onChange = renderPanel(null);

    expect(screen.getByText("一覧から選ぶ(キーボードで操作するとき)")).toBeTruthy();
    fireEvent.change(screen.getByLabelText("小拠点 17 番の施設"), { target: { value: "church" } });

    expect(screen.getByLabelText("大拠点 7 番の施設")).toBeTruthy();
    expect(onChange).toHaveBeenCalledWith(17, facilityTypes[2], null);
  });
});

describe("Tabs", () => {
  it("右の矢印のキーで隣のタブを選ぶ", () => {
    const onChange = vi.fn();
    render(
      <Tabs
        ariaLabel="入力するもの"
        options={[
          { value: "shrink", label: "収縮" },
          { value: "bases", label: "拠点 1 / 27" },
        ]}
        value="shrink"
        onChange={onChange}
      >
        <p>中身</p>
      </Tabs>
    );

    const shrink = screen.getByRole("tab", { name: "収縮" });
    expect(shrink.getAttribute("aria-selected")).toBe("true");
    fireEvent.keyDown(shrink, { key: "ArrowRight" });

    expect(onChange).toHaveBeenCalledWith("bases");
    expect(screen.getByRole("tabpanel").textContent).toBe("中身");
  });
});
