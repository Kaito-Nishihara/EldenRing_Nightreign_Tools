import { defineConfig, devices } from "@playwright/test";

/**
 * 起動した一式(docker compose up --build)に対して走らせる画面のテスト(実行環境の共通仕様 5.1)。
 * 一式は起動しない。画面はブラウザから localhost:8080 の Gateway を呼ぶので、ホストのネットワークで動かす。
 */
export default defineConfig({
  testDir: "./tests",
  // 記録を保存するテストが同じデータベースを使うので、並べて走らせない
  workers: 1,
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: 0,
  reporter: [["list"]],
  outputDir: "./test-results",
  use: {
    baseURL: process.env.E2E_BASE_URL ?? "http://localhost:3000",
    locale: "ja-JP",
    timezoneId: "Asia/Tokyo",
    screenshot: "only-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
});
