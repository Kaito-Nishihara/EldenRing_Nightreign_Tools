"use client";

import { useId, useRef, type KeyboardEvent, type ReactNode } from "react";

interface TabOption<T extends string> {
  value: T;
  label: string;
}

interface TabsProps<T extends string> {
  options: readonly TabOption<T>[];
  value: T;
  onChange: (value: T) => void;
  /** 何を切り替えるか。読み上げソフトに伝える */
  ariaLabel: string;
  /** 選んでいるタブの中身 */
  children: ReactNode;
}

/**
 * タブ(WAI-ARIA の tablist)。見た目は切り替え(画面の共通仕様 3.7)にそろえる。
 * 左右の矢印のキーで隣のタブへ移り、選ぶ。選んだタブは青の文字と下の線にし、色だけで示さない(aria-selected)。
 */
export default function Tabs<T extends string>({ options, value, onChange, ariaLabel, children }: TabsProps<T>) {
  const baseId = useId();
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const tabId = (option: T) => `${baseId}-tab-${option}`;
  const panelId = `${baseId}-panel`;

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (step === 0) return;
    event.preventDefault();
    const next = (index + step + options.length) % options.length;
    onChange(options[next].value);
    tabRefs.current[next]?.focus();
  };

  return (
    <div className="flex flex-col gap-4">
      <div role="tablist" aria-label={ariaLabel} className="flex border border-line-strong">
        {options.map((option, index) => {
          const selected = option.value === value;
          return (
            <button
              key={option.value}
              ref={(element) => {
                tabRefs.current[index] = element;
              }}
              id={tabId(option.value)}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={panelId}
              tabIndex={selected ? 0 : -1}
              onClick={() => onChange(option.value)}
              onKeyDown={(event) => onKeyDown(event, index)}
              className={`min-h-11 flex-1 whitespace-nowrap border-b-2 px-3 text-sm transition-colors duration-200 ease-out ${
                selected ? "border-azure bg-night-sunk text-azure" : "border-transparent text-ash-soft hover:text-azure-bright"
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>
      <div role="tabpanel" id={panelId} aria-labelledby={tabId(value)} className="flex flex-col gap-4">
        {children}
      </div>
    </div>
  );
}
