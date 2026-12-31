import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, fireEvent, cleanup, within } from "@testing-library/react";
import FieldBossPanel from "@/components/record/FieldBossPanel";
import type { FieldBossBasePoint, FieldBossInput } from "@/lib/recordFieldBosses";
import type { FieldBoss } from "@/types";

afterEach(cleanup);

const fieldBosses: FieldBoss[] = [
  { id: 1, nameJa: "亜人の女王", tier: "normal" },
  { id: 2, nameJa: "黄金カバ", tier: "normal" },
  { id: 12, nameJa: "黄金樹の化身", tier: "dreadful" },
];
const north: FieldBossBasePoint = { id: 30, mapId: "normal", kind: "field_boss", x: 100, y: 100 };
const south: FieldBossBasePoint = { id: 31, mapId: "normal", kind: "field_boss", x: 200, y: 200 };

function renderPanel(selected: FieldBossBasePoint | null, entries: FieldBossInput[] = []) {
  const onChange = vi.fn();
  render(
    <FieldBossPanel
      points={[north, south]}
      entries={entries}
      fieldBosses={fieldBosses}
      filledCount={entries.length}
      selected={selected}
      onChange={onChange}
    />
  );
  return onChange;
}

/** マップで選んだ強敵の欄。一覧の欄と同じ名前なので、一覧の外の最初の欄を取る */
function selectedField(name: string): HTMLSelectElement {
  return screen.getAllByLabelText(name)[0] as HTMLSelectElement;
}

describe("FieldBossPanel(プレイ記録 3.8)", () => {
  it("AC-REC-51: 選択の欄に「フィールドボス」と「恐るべき強敵」の 2 つの組で、ボスが並ぶ", () => {
    renderPanel(north);

    const field = selectedField("強敵 30 番のフィールドボス");
    const groups = within(field).getAllByRole("group");
    expect(groups.map((group) => group.getAttribute("label"))).toEqual(["フィールドボス", "恐るべき強敵"]);
    expect(within(groups[0]).getAllByRole("option").map((o) => o.textContent)).toEqual(["亜人の女王", "黄金カバ"]);
    expect(within(groups[1]).getAllByRole("option").map((o) => o.textContent)).toEqual(["黄金樹の化身"]);
    // 初めの値は「選ばない」
    expect(field.value).toBe("");
  });

  it("AC-REC-50: マップで選んだ強敵で恐るべき強敵を選ぶと、その識別子を渡す", () => {
    const onChange = renderPanel(north);

    fireEvent.change(selectedField("強敵 30 番のフィールドボス"), { target: { value: "12" } });

    expect(onChange).toHaveBeenCalledWith(30, 12);
  });

  it("「選ばない」に戻すと、null を渡す", () => {
    const onChange = renderPanel(north, [{ basePointId: 30, fieldBossId: 12 }]);

    fireEvent.change(selectedField("強敵 30 番のフィールドボス"), { target: { value: "" } });

    expect(onChange).toHaveBeenCalledWith(30, null);
  });

  it("AC-REC-55: 一覧には出している強敵ごとに欄があり、マップで選ばなくても入れられる", () => {
    const onChange = renderPanel(null);

    expect(screen.getByText("一覧から選ぶ(キーボードで操作するとき)")).toBeTruthy();
    fireEvent.change(screen.getByLabelText("強敵 31 番のフィールドボス"), { target: { value: "1" } });

    expect(screen.getByLabelText("強敵 30 番のフィールドボス")).toBeTruthy();
    expect(onChange).toHaveBeenCalledWith(31, 1);
  });

  it("入れたボスが一覧にないときも、選んだ値を残す", () => {
    renderPanel(north, [{ basePointId: 30, fieldBossId: 99 }]);

    expect(selectedField("強敵 30 番のフィールドボス").value).toBe("99");
  });
});
