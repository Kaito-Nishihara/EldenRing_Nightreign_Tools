import { describe, it, expect, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import NotFound from "@/app/not-found";

afterEach(() => {
  cleanup();
});

describe("見つからないページ", () => {
  // 実際のパス(/no-such-page)で出ることは、ブラウザで確かめる
  it("AC-NAV-04: 霧の文言と、パターン検索への入口を出す", () => {
    render(<NotFound />);

    expect(screen.getByRole("heading", { name: "この場所は霧に包まれています" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "パターン検索へ戻る" }).getAttribute("href")).toBe("/");
  });
});
