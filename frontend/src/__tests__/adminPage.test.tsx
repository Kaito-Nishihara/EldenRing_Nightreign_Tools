import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, cleanup, within, act } from "@testing-library/react";
import { clearAdminKey, saveAdminKey } from "@/lib/adminKey";
import type { AdminPlaceKind } from "@/types";

// 管理用の API は差し替える
const adminListPlaces = vi.fn();
const adminUpdatePlace = vi.fn();
const adminCreatePlace = vi.fn();
vi.mock("@/lib/api", () => ({
  adminListPlaces: (...args: unknown[]) => adminListPlaces(...args),
  adminCreatePlace: (...args: unknown[]) => adminCreatePlace(...args),
  adminUpdatePlace: (...args: unknown[]) => adminUpdatePlace(...args),
}));
vi.mock("@/hooks/useMasterData", () => ({
  useMasterData: () => ({ bosses: [], jihenList: [], spawnPoints: [], loading: false, error: null }),
}));
// マップは Konva で描くので、jsdom では枠だけに差し替える
vi.mock("@/components/map/MapCanvas", () => ({ default: () => <div data-testid="map" /> }));

import AdminPage from "@/app/admin/page";

const spawn = { id: 9, nameJa: "南の教会", x: 500, y: 900, isHidden: false };

beforeEach(() => {
  adminListPlaces.mockReset().mockImplementation((kind: AdminPlaceKind) => Promise.resolve(kind === "spawn-points" ? [spawn] : []));
  adminUpdatePlace.mockReset();
  adminCreatePlace.mockReset();
  sessionStorage.clear();
});

afterEach(() => {
  cleanup();
});

describe("マスタの管理の画面(マスタの管理 3 章)", () => {
  it("AC-ADM-15: 鍵のない状態で開くと、鍵の入力の欄だけが出て、マップが出ない", () => {
    render(<AdminPage />);

    expect(screen.getByLabelText("管理用の鍵", { selector: "input" })).toBeTruthy();
    expect(screen.queryByTestId("map")).toBeNull();
    expect(adminListPlaces).not.toHaveBeenCalled();
  });

  it("AC-ADM-08: 「非表示にする」を押すと確かめの枠が出て、確かめると一覧の行に「非表示」の印が付く", async () => {
    saveAdminKey("correct-admin-key-0001");
    adminUpdatePlace.mockResolvedValue({ ...spawn, isHidden: true });
    render(<AdminPage />);

    fireEvent.click(await screen.findByRole("button", { name: "南の教会" }));
    fireEvent.click(screen.getByRole("button", { name: "非表示にする" }));
    const dialog = screen.getByRole("dialog", { name: "開始地点を非表示にしますか" });
    fireEvent.click(within(dialog).getByRole("button", { name: "非表示にする" }));

    // 選んだ行は押した時点で current になっているので、返ってきた後に出る「表示に戻す」を先に待つ
    expect(await screen.findByRole("button", { name: "表示に戻す" })).toBeTruthy();
    expect(screen.getByRole("button", { name: /南の教会/, current: true }).textContent).toContain("非表示");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(adminUpdatePlace).toHaveBeenCalledWith("spawn-points", 9, { nameJa: "南の教会", x: 500, y: 900, isHidden: true }, "correct-admin-key-0001");
  });

  it("AC-ADM-29: 拠点候補地で種類に「強敵」を選んで保存すると、kind を field_boss で送り、一覧の行に「強敵」と出る", async () => {
    saveAdminKey("correct-admin-key-0001");
    adminCreatePlace.mockResolvedValue({ id: 1001, mapId: "normal", kind: "field_boss", nameJa: null, x: 400, y: 300, isHidden: false });
    render(<AdminPage />);

    fireEvent.click(await screen.findByRole("button", { name: "拠点候補地" }));
    fireEvent.change(screen.getByLabelText("種類"), { target: { value: "field_boss" } });
    fireEvent.change(screen.getByLabelText("X"), { target: { value: "400" } });
    fireEvent.change(screen.getByLabelText("Y"), { target: { value: "300" } });
    fireEvent.click(screen.getByRole("button", { name: "保存する" }));

    expect(await screen.findByRole("button", { name: "1001 番" })).toBeTruthy();
    expect(screen.getByRole("cell", { name: "強敵" })).toBeTruthy();
    expect(adminCreatePlace).toHaveBeenCalledWith(
      "base-points",
      { mapId: "normal", kind: "field_boss", nameJa: null, x: 400, y: 300, isHidden: undefined },
      "correct-admin-key-0001"
    );
  });

  it("AC-ADM-37: フィールドボスを選ぶと、マップが出ず、一覧に 22 件が分類の名前と並んで出る", async () => {
    saveAdminKey("correct-admin-key-0001");
    const bosses = Array.from({ length: 22 }, (_, i) => ({
      id: i + 1,
      nameJa: `ボス${i + 1}`,
      tier: i < 11 ? "normal" : "dreadful",
      isHidden: false,
    }));
    adminListPlaces.mockImplementation((kind: AdminPlaceKind) =>
      Promise.resolve(kind === "field-bosses" ? bosses : kind === "spawn-points" ? [spawn] : [])
    );
    render(<AdminPage />);

    fireEvent.click(await screen.findByRole("button", { name: "フィールドボス" }));

    expect(screen.queryByTestId("map")).toBeNull();
    expect(screen.queryByLabelText("マップ")).toBeNull();
    expect(screen.queryByLabelText("X")).toBeNull();
    expect(screen.getByRole("heading", { name: "登録済み 22 件" })).toBeTruthy();
    expect(screen.getAllByRole("cell", { name: "通常" })).toHaveLength(11);
    expect(screen.getAllByRole("cell", { name: "恐るべき強敵" })).toHaveLength(11);
  });

  it("AC-ADM-38: フィールドボスの名前を入れ、分類に「恐るべき強敵」を選んで保存すると、一覧の行に「恐るべき強敵」と出る", async () => {
    saveAdminKey("correct-admin-key-0001");
    adminCreatePlace.mockResolvedValue({ id: 1001, nameJa: "試しのボス", tier: "dreadful", isHidden: false });
    render(<AdminPage />);

    fireEvent.click(await screen.findByRole("button", { name: "フィールドボス" }));
    expect((screen.getByLabelText("分類") as HTMLSelectElement).value).toBe("normal");
    fireEvent.change(screen.getByLabelText("名前"), { target: { value: "試しのボス" } });
    fireEvent.change(screen.getByLabelText("分類"), { target: { value: "dreadful" } });
    fireEvent.click(screen.getByRole("button", { name: "保存する" }));

    expect(await screen.findByRole("button", { name: "試しのボス" })).toBeTruthy();
    expect(screen.getByRole("cell", { name: "恐るべき強敵" })).toBeTruthy();
    expect(adminCreatePlace).toHaveBeenCalledWith(
      "field-bosses",
      { nameJa: "試しのボス", tier: "dreadful", isHidden: undefined },
      "correct-admin-key-0001"
    );
  });

  it("フィールドボスを直している途中で「新しく登録する」を押すと、新しく登録する状態に戻る(マスタの管理 3.3)", async () => {
    saveAdminKey("correct-admin-key-0001");
    adminListPlaces.mockImplementation((kind: AdminPlaceKind) =>
      Promise.resolve(kind === "field-bosses" ? [{ id: 1, nameJa: "亜人の女王", tier: "normal", isHidden: false }] : [])
    );
    render(<AdminPage />);

    fireEvent.click(await screen.findByRole("button", { name: "フィールドボス" }));
    fireEvent.click(screen.getByRole("button", { name: "亜人の女王" }));
    expect(screen.getByRole("heading", { name: "フィールドボス「亜人の女王」を直す" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "新しく登録する" }));

    expect(screen.getByRole("heading", { name: "フィールドボスを登録する" })).toBeTruthy();
    expect((screen.getByLabelText("名前") as HTMLInputElement).value).toBe("");
  });

  it("AC-ADM-41: 拠点候補地で種類に「固定」を選び、名前に「封牢」と入れて保存すると、kind を fixed で送り、一覧の行に「固定」と出る", async () => {
    saveAdminKey("correct-admin-key-0001");
    adminCreatePlace.mockResolvedValue({ id: 1002, mapId: "normal", kind: "fixed", nameJa: "封牢", x: 300, y: 700, isHidden: false });
    render(<AdminPage />);

    fireEvent.click(await screen.findByRole("button", { name: "拠点候補地" }));
    fireEvent.change(screen.getByLabelText("種類"), { target: { value: "fixed" } });
    fireEvent.change(screen.getByLabelText("名前"), { target: { value: "封牢" } });
    fireEvent.change(screen.getByLabelText("X"), { target: { value: "300" } });
    fireEvent.change(screen.getByLabelText("Y"), { target: { value: "700" } });
    fireEvent.click(screen.getByRole("button", { name: "保存する" }));

    expect(await screen.findByRole("button", { name: "封牢" })).toBeTruthy();
    expect(screen.getByRole("cell", { name: "固定" })).toBeTruthy();
    expect(adminCreatePlace).toHaveBeenCalledWith(
      "base-points",
      { mapId: "normal", kind: "fixed", nameJa: "封牢", x: 300, y: 700, isHidden: undefined },
      "correct-admin-key-0001"
    );
  });

  it("AC-ADM-42: 拠点候補地で種類に「固定」を選び、名前を空のまま保存すると、名前の欄の下に誤りを出して送らない", async () => {
    saveAdminKey("correct-admin-key-0001");
    render(<AdminPage />);

    fireEvent.click(await screen.findByRole("button", { name: "拠点候補地" }));
    expect(screen.getByLabelText("名前(任意)")).toBeTruthy();
    fireEvent.change(screen.getByLabelText("種類"), { target: { value: "fixed" } });
    fireEvent.change(screen.getByLabelText("X"), { target: { value: "300" } });
    fireEvent.change(screen.getByLabelText("Y"), { target: { value: "700" } });
    fireEvent.click(screen.getByRole("button", { name: "保存する" }));

    expect(screen.getByText("名前を入れてください")).toBeTruthy();
    expect(screen.getByLabelText("名前").getAttribute("aria-invalid")).toBe("true");
    expect(adminCreatePlace).not.toHaveBeenCalled();
  });

  it("確かめの枠で「やめる」を押すと、送らずに閉じる", async () => {
    saveAdminKey("correct-admin-key-0001");
    render(<AdminPage />);

    fireEvent.click(await screen.findByRole("button", { name: "南の教会" }));
    fireEvent.click(screen.getByRole("button", { name: "非表示にする" }));
    fireEvent.click(screen.getByRole("button", { name: "やめる" }));

    expect(screen.queryByRole("dialog")).toBeNull();
    expect(adminUpdatePlace).not.toHaveBeenCalled();
  });

  it("鍵を消して入力の欄に戻っても、入れかけた名前と座標を残す(マスタの管理 3.1)", async () => {
    saveAdminKey("correct-admin-key-0001");
    render(<AdminPage />);
    fireEvent.click(await screen.findByRole("button", { name: "南の教会" }));
    fireEvent.change(screen.getByLabelText("名前"), { target: { value: "南の教会(直し)" } });

    act(() => clearAdminKey());
    expect(screen.queryByTestId("map")).toBeNull();
    act(() => saveAdminKey("correct-admin-key-0001"));

    expect(((await screen.findByLabelText("名前")) as HTMLInputElement).value).toBe("南の教会(直し)");
    expect((screen.getByLabelText("X") as HTMLInputElement).value).toBe("500.00");
  });
});
