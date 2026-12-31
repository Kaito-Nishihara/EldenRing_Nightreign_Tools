import type { Metadata } from "next";
import Link from "next/link";
import { buttonClassName } from "@/components/ui/Button";
import Panel from "@/components/ui/Panel";

export const metadata: Metadata = {
  title: "見つかりません | Nightreign Tools",
};

/**
 * どの画面にも当たらないパスに出すページ(画面の一覧と遷移 2 章)。
 * 迷った人が戻れるよう、パターン検索への入口だけを置く。
 */
export default function NotFound() {
  return (
    <main className="flex min-h-full items-center justify-center p-4">
      <Panel ornate className="flex w-full max-w-md flex-col items-center gap-4 text-center">
        <p aria-hidden className="font-display text-sm tracking-widest text-azure-deep">
          NOT FOUND
        </p>
        <h1 className="font-serif text-lg font-extrabold text-azure-bright md:text-xl">この場所は霧に包まれています</h1>
        <p className="text-sm text-ash-soft">お探しのページは見つかりませんでした。</p>
        <Link href="/" className={buttonClassName("primary", "w-full")}>
          パターン検索へ戻る
        </Link>
      </Panel>
    </main>
  );
}
