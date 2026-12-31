import { test, expect } from "@playwright/test";

// キーボードだけの操作(画面の共通仕様 3.7、7 章)

/** Tab を押す回数の上限。届かない欄があっても、テストが止まらないようにする */
const MAX_TABS = 100;

test("AC-UI-06: Tab キーだけで、ヘッダーの 3 つの入口と条件のパネルのすべての欄に移れ、フォーカスの輪郭が見える", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await page.waitForLoadState("networkidle");

  // 届くべき要素に印を付ける。隠れている要素(畳んだ夜の王など)は数えない
  const expected = await page.evaluate(() => {
    const header = [...document.querySelectorAll<HTMLElement>('nav[aria-label="画面"] a')];
    const panel = document.getElementById("conditions-title")?.closest("section");
    const fields = panel
      ? [...panel.querySelectorAll<HTMLElement>("a, button, select, input, textarea")].filter(
          (el) => !(el as HTMLButtonElement).disabled && el.checkVisibility(),
        )
      : [];
    return [...header, ...fields].map((el, index) => {
      el.dataset.e2eTarget = String(index);
      return el.textContent?.trim() || el.getAttribute("aria-label") || el.tagName;
    });
  });
  expect(expected.length).toBeGreaterThan(3);

  const reached = new Set<string>();
  const noOutline: string[] = [];
  for (let i = 0; i < MAX_TABS && reached.size < expected.length; i++) {
    await page.keyboard.press("Tab");
    const focused = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null;
      if (!el || el === document.body) return null;
      const style = getComputedStyle(el);
      return {
        target: el.dataset.e2eTarget ?? null,
        label: el.textContent?.trim() || el.getAttribute("aria-label") || el.tagName,
        outline: style.outlineStyle !== "none" && parseFloat(style.outlineWidth) >= 2,
      };
    });
    if (!focused) continue;
    if (focused.target !== null) reached.add(focused.target);
    if (!focused.outline) noOutline.push(focused.label);
  }

  const missing = expected.filter((_, index) => !reached.has(String(index)));
  expect(missing, "Tab で届かない欄").toEqual([]);
  expect(noOutline, "フォーカスの輪郭が出ない要素").toEqual([]);
});
