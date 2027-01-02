import { test, expect, type Page } from "@playwright/test";
import { E2E_NOTE } from "./screens";

// 一式の結合のテストで通す主な流れ(CI/CD と AWS への配置 7.2)

/** 画面が呼ぶ Gateway。画面と同じく、ホストのネットワークで呼ぶ */
const GATEWAY_URL = process.env.E2E_GATEWAY_URL ?? "http://localhost:8080";

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
});

/** パターン検索で、三つ首の獣と 1 番目の開始地点を選び、開始地点の識別子を返す */
async function chooseConditions(page: Page): Promise<string> {
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: "三つ首の獣" }).click();
  const spawn = page.getByLabel("開始地点");
  await spawn.selectOption({ index: 1 });
  return spawn.inputValue();
}

/** パターン検索の件数の文言から、この条件の記録の数を読む。記録がないときは空の文言を出すので 0 とする */
async function recordCount(page: Page): Promise<number> {
  const status = page.getByText(/^この条件の記録 \d+ 件/);
  const empty = page.getByText("この条件の記録はまだありません");
  await expect(status.or(empty)).toBeVisible();
  if (await empty.isVisible()) return 0;
  return Number((await status.textContent())!.match(/記録 (\d+) 件/)![1]);
}

/** 記録の画面で、1 日目の第 1 次をキーボードの操作のための一覧から選ぶ */
async function fillFirstSlot(page: Page) {
  await page.getByRole("button", { name: /^DAY I 第 1 次:/ }).click();
  await page.getByText("一覧から選ぶ(キーボードで操作するとき)").first().click();
  await page.getByLabel("DAY I 第 1 次の収縮候補地").selectOption({ index: 1 });
}

test("AC-PAT-10: 画面で夜の王と開始地点を選ぶと、検索のボタンを押さずにパターンの一覧が出る", async ({ page }) => {
  await chooseConditions(page);

  // 記録の有無で、件数と一覧か、空の文言のどちらかが出る。どちらも検索の結果である
  expect(await recordCount(page)).toBeGreaterThanOrEqual(0);
  await expect(page.getByRole("button", { name: /検索/ })).toHaveCount(0);
});

test("AC-REC-08: 記録を保存した直後に同じ条件でパターン検索をすると、件数が 1 増えている", async ({ page }) => {
  const spawnId = await chooseConditions(page);
  const before = await recordCount(page);

  await page.goto(`/record?boss=gladius&spawn=${spawnId}`);
  await page.waitForLoadState("networkidle");
  await fillFirstSlot(page);
  await page.getByLabel(/^備考/).fill(E2E_NOTE);
  await page.getByRole("button", { name: "記録を保存する" }).click();
  await expect(page.getByText("記録を保存しました")).toBeVisible();

  await page.goto(`/?boss=gladius&spawn=${spawnId}`);
  await page.waitForLoadState("networkidle");
  expect(await recordCount(page)).toBe(before + 1);
});

test("AC-ADM-09: Gateway に X-Admin-Key なしで拠点の開始地点を登録すると 401 が返り、行が増えない", async ({ request }) => {
  const list = async () => (await (await request.get(`${GATEWAY_URL}/api/v1/spawn-points`)).json()) as unknown[];
  const before = (await list()).length;

  const response = await request.post(`${GATEWAY_URL}/api/v1/admin/spawn-points`, {
    data: { nameJa: "e2e のテスト", x: 512, y: 512 },
  });

  expect(response.status()).toBe(401);
  expect((await list()).length).toBe(before);
});

// record-service を止めてから走らせる(playwright.config.ts の record-down の組)
test("AC-REC-14: record-service を止めて保存すると、入力が残っていることを知らせ、スロットの内容が残る @record-down", async ({ page }) => {
  await page.goto("/record?boss=gladius&spawn=1");
  await page.waitForLoadState("networkidle");
  await fillFirstSlot(page);
  const filled = page.getByRole("button", { name: /^DAY I 第 1 次:/ });
  const label = await filled.getAttribute("aria-label");
  // 止め忘れて保存できてしまったときも、テストの記録だと見分けられるようにする
  await page.getByLabel(/^備考/).fill(E2E_NOTE);

  await page.getByRole("button", { name: "記録を保存する" }).click();

  await expect(page.getByText("保存できませんでした。入力は残っています。時間をおいてもう一度保存してください")).toBeVisible();
  await expect(filled).toHaveAttribute("aria-label", label!);
  expect(label).not.toContain("未入力");
});
