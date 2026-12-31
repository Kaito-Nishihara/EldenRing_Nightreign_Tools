/**
 * テストで開く 4 つの画面(画面の一覧と遷移 2 章)。
 * 管理の画面は、鍵がないときの表示(鍵の入力だけ)を開く。
 */
export const SCREENS = [
  { path: "/", name: "パターン検索" },
  { path: "/record", name: "プレイ記録" },
  { path: "/build", name: "ビルドシミュレーター" },
  { path: "/admin", name: "マスタの管理" },
] as const;

/** 操作の枠をボトムシートにするか、左のパネルにするかの境(画面の共通仕様 3.5)。この幅から左のパネルにする */
export const WIDE_MIN_WIDTH = 768;
