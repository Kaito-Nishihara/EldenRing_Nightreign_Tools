import type { Metadata } from "next";
// 書体は @fontsource のパッケージから読み、自分のサイトから配る(画面の共通仕様 3.3、決定の記録 0020)。
// next/font/google はビルドのときに千件を超えるファイルを同時に取りに行き、手元の Docker では通らないため使わない。
// 使う太さの CSS だけを読む。日本語の書体は文字の範囲ごとに分かれていて、ブラウザは画面に出る文字の範囲だけを読む
import "@fontsource/noto-sans-jp/400.css";
import "@fontsource/noto-sans-jp/700.css";
import "@fontsource/shippori-mincho-b1/600.css";
import "@fontsource/shippori-mincho-b1/800.css";
// 英字の飾り(NIGHTREIGN、DAY I)だけに使う
import "@fontsource/cinzel/500.css";
import "@fontsource/cinzel/700.css";
import SiteHeader from "@/components/layout/SiteHeader";
import "./globals.css";

export const metadata: Metadata = {
  title: "収縮パターン帳 | Nightreign Tools",
  description:
    "エルデンリング ナイトレインのマップ収縮(夜の雨)を記録し、同じ条件の過去のパターンを見るアプリ",
};

/**
 * ルートレイアウト。
 * 上に高さ 56px のヘッダーを固定し、残りの高さを各画面に渡す(画面の共通仕様 3.6)。
 */
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body className="flex h-dvh flex-col antialiased">
        <SiteHeader />
        <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
      </body>
    </html>
  );
}
