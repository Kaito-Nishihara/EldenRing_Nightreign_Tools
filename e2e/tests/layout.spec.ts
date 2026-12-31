import { test, expect, type Page } from "@playwright/test";
import { SCREENS, WIDE_MIN_WIDTH } from "./screens";

// 画面の幅ごとの並び(画面の共通仕様 3.5、7 章)

/** 画面を開き、マスタの読み込みが終わるまで待つ */
async function open(page: Page, path: string) {
  await page.goto(path);
  await page.waitForLoadState("networkidle");
}

/**
 * 横にスクロールできる要素を挙げる。
 * 画面の本体はレイアウトの中の枠でスクロールするので、文書の幅だけを見ると、枠の中のはみ出しを見落とす。
 * 端数の丸めで 1px ずれることがあるので、1px までは数えない。
 */
async function horizontalScrollers(page: Page): Promise<string[]> {
  return page.evaluate(() =>
    [document.documentElement, ...document.querySelectorAll<HTMLElement>("body *")]
      .filter((el) => {
        const overflowX = getComputedStyle(el).overflowX;
        const scrollable = el === document.documentElement || overflowX === "auto" || overflowX === "scroll";
        return scrollable && el.scrollWidth - el.clientWidth > 1;
      })
      .map((el) => `${el.tagName.toLowerCase()}.${[...el.classList].slice(0, 3).join(".")} (${el.scrollWidth - el.clientWidth}px)`),
  );
}

for (const screen of SCREENS) {
  test(`AC-UI-02: 幅 360px で${screen.name}を開くと、横のスクロールが出ない`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await open(page, screen.path);

    expect(await horizontalScrollers(page)).toEqual([]);
  });
}

// 操作の枠が左のパネルとボトムシートで入れ替わる 2 つの画面。管理の画面は鍵がないと操作の枠を出さない
for (const screen of SCREENS.filter((s) => s.path === "/" || s.path === "/record")) {
  test(`AC-UI-03: ${screen.name}は幅 767px でマップの下にボトムシートを出し、768px で左に操作のパネルを出す`, async ({ page }) => {
    const map = page.getByRole("region", { name: "マップ" });
    const handle = page.getByRole("button", { name: /／ 開く$/ });
    const panel = page.locator("aside");

    await page.setViewportSize({ width: WIDE_MIN_WIDTH - 1, height: 800 });
    await open(page, screen.path);
    await expect(handle).toBeVisible();
    const narrowMap = (await map.boundingBox())!;
    const narrowPanel = (await panel.boundingBox())!;
    expect(narrowPanel.y).toBeGreaterThan(narrowMap.y);

    await page.setViewportSize({ width: WIDE_MIN_WIDTH, height: 800 });
    await expect(handle).toBeHidden();
    const wideMap = (await map.boundingBox())!;
    const widePanel = (await panel.boundingBox())!;
    expect(widePanel.x + widePanel.width).toBeLessThanOrEqual(wideMap.x);
  });
}
