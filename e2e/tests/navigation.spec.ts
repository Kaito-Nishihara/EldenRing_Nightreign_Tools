import { test, expect } from "@playwright/test";

// 画面をまたぐ動き(画面の一覧と遷移 7 章)

/** 記録を保存するテストの備考。記録は消さないので、手元に残った記録をテストのものだと見分ける(実行環境の共通仕様 5.1) */
const E2E_NOTE = "e2e のテスト";

/** 保存の後に、画面が勝手に移らないことを待つ長さ(AC-NAV-06) */
const STAY_MS = 5000;

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
});

test("AC-NAV-03: パターン検索で条件を選んで「この条件で記録する」を押すと、記録の画面に同じ条件が選ばれた状態で移る", async ({ page }) => {
  await page.goto("/");
  await page.waitForLoadState("networkidle");

  await page.getByRole("button", { name: "三つ首の獣" }).click();
  const spawn = page.getByLabel("開始地点");
  await spawn.selectOption({ index: 1 });
  const spawnName = (await spawn.locator("option:checked").textContent())!.trim();

  await page.getByRole("link", { name: "この条件で記録する" }).click();
  await page.waitForURL(/\/record\?/);
  await page.waitForLoadState("networkidle");

  // 夜の王と開始地点がそろっているので、今回の条件は名前だけの短い表示に畳まれている(プレイ記録 3.1)
  const conditions = page.getByRole("region", { name: "今回の条件" });
  await expect(conditions.getByText("三つ首の獣", { exact: true })).toBeVisible();
  await expect(conditions.getByText(`地変なし ／ ${spawnName}`)).toBeVisible();
});

test("AC-NAV-06: 記録を保存して 5 秒待っても、プレイ記録の画面に留まる", async ({ page }) => {
  await page.goto("/record?boss=gladius&spawn=1");
  await page.waitForLoadState("networkidle");

  // マップを押す代わりに、キーボードの操作のための一覧から 1 日目の第 1 次を選ぶ
  await page.getByRole("button", { name: /^DAY I 第 1 次:/ }).click();
  await page.getByText("一覧から選ぶ(キーボードで操作するとき)").first().click();
  await page.getByLabel("DAY I 第 1 次の収縮候補地").selectOption({ index: 1 });
  await page.getByLabel(/^備考/).fill(E2E_NOTE);

  await page.getByRole("button", { name: "記録を保存する" }).click();
  await expect(page.getByText("記録を保存しました")).toBeVisible();

  await page.waitForTimeout(STAY_MS);
  expect(new URL(page.url()).pathname).toBe("/record");
});
