import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { SCREENS } from "./screens";

// 見えにくさと動き(画面の共通仕様 3.4、7 章)

/** 落とす重大度。axe の重大度は minor、moderate、serious、critical の 4 つ */
const FAILING_IMPACTS = new Set(["serious", "critical"]);

/** 画面を開き、マスタの読み込みが終わるまで待つ */
async function open(page: Page, path: string) {
  await page.goto(path);
  await page.waitForLoadState("networkidle");
}

/**
 * axe で検査し、落とす重大度の違反を挙げる。
 * 違反ごとに、当たった要素を 5 つまで添える。
 */
async function seriousViolations(page: Page): Promise<string[]> {
  const { violations } = await new AxeBuilder({ page }).analyze();
  return violations
    .filter((v) => FAILING_IMPACTS.has(v.impact ?? ""))
    .map((v) => `${v.id}(${v.impact}): ${v.nodes.map((n) => n.target.join(" ")).slice(0, 5).join(", ")}`);
}

/**
 * 動きの長さが 0 でない要素を挙げる。
 * transition と animation は、カンマで区切って複数の長さを持てるので、すべてを見る。
 */
async function movingElements(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const longest = (value: string) => Math.max(...value.split(",").map((part) => parseFloat(part) || 0));
    return [...document.querySelectorAll<HTMLElement>("body *")]
      .filter((el) => {
        const style = getComputedStyle(el);
        return longest(style.transitionDuration) > 0 || longest(style.animationDuration) > 0;
      })
      .map((el) => `${el.tagName.toLowerCase()}「${(el.textContent ?? "").trim().slice(0, 20)}」`);
  });
}

for (const screen of SCREENS) {
  test(`AC-UI-07: axe の検査で、${screen.name}に重大度 serious 以上の違反がない`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page, screen.path);

    expect(await seriousViolations(page)).toEqual([]);
  });
}

// 記録の画面は、タブを替えるとパネルの中身が入れ替わるので、タブごとに確かめる
for (const tab of ["拠点", "強敵"]) {
  test(`AC-UI-07: axe の検査で、プレイ記録の「${tab}」のタブに重大度 serious 以上の違反がない`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page, "/record");
    await page.getByRole("tab", { name: new RegExp(`^${tab}`) }).click();

    expect(await seriousViolations(page)).toEqual([]);
  });
}

test("AC-UI-05: 動きを減らす設定にすると、ボタンに触れたときの光の変化が起きない", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });

  // 設定がないときは、ボタンに光の変化(長さのある transition)が付いていることを先に確かめる。
  // 付いていなければ、下の確かめは何も見ていないことになる
  await open(page, "/build");
  const button = page.getByRole("button").first();
  expect(await button.evaluate((el) => parseFloat(getComputedStyle(el).transitionDuration))).toBeGreaterThan(0);

  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const screen of SCREENS) {
    await open(page, screen.path);
    await page.getByRole("button").first().hover();
    expect(await movingElements(page), `${screen.name}で動く要素`).toEqual([]);
  }
});
