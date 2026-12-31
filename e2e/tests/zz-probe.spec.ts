import { test, expect } from "@playwright/test";

// 結合の検査が落ちるかを確かめる一時的なテスト(次のコミットで消す)
test("落ちるはずのテスト", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("ありえない文言")).toBeVisible({ timeout: 2000 });
});
