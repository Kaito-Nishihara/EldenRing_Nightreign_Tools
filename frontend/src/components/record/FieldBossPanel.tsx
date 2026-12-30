"use client";

import Panel from "@/components/ui/Panel";
import SectionHeading from "@/components/ui/SectionHeading";
import Select from "@/components/ui/Select";
import Badge from "@/components/ui/Badge";
import {
  fieldBossPointLabel,
  groupFieldBosses,
  type FieldBossBasePoint,
  type FieldBossInput,
} from "@/lib/recordFieldBosses";
import type { FieldBoss } from "@/types";

interface FieldBossPanelProps {
  /** 出している強敵の拠点候補地 */
  points: FieldBossBasePoint[];
  entries: readonly FieldBossInput[];
  /** 表示中のフィールドボス */
  fieldBosses: FieldBoss[];
  /** 出している強敵のうち、フィールドボスを入れた数 */
  filledCount: number;
  /** マップで選んでいる強敵 */
  selected: FieldBossBasePoint | null;
  /** フィールドボスを入れ直す。null なら、その場所の入力を外す */
  onChange: (basePointId: number, fieldBossId: number | null) => void;
}

/**
 * 強敵のフィールドボスのパネル(プレイ記録 3.8)。
 * マップで選んだ強敵に出たフィールドボスを選ぶ欄を出す。
 * マップを使えない人のために、強敵の一覧から選ぶ欄を置く(AC-REC-55)。
 */
export default function FieldBossPanel({ points, entries, fieldBosses, filledCount, selected, onChange }: FieldBossPanelProps) {
  const groups = groupFieldBosses(fieldBosses);
  const entryFor = (point: FieldBossBasePoint) => entries.find((entry) => entry.basePointId === point.id) ?? null;

  return (
    <Panel ornate aria-labelledby="field-boss-title">
      <div className="flex items-start justify-between">
        <SectionHeading eyebrow="Field Bosses" title="強敵のボス" id="field-boss-title" />
        <Badge tone="azure">
          {filledCount} / {points.length}
        </Badge>
      </div>

      <div className="flex flex-col gap-4">
        {selected ? (
          <FieldBossSelect point={selected} entry={entryFor(selected)} groups={groups} onChange={onChange} />
        ) : (
          <p className="text-sm text-ash-soft">マップで強敵の丸を押し、出たフィールドボスを選んでください。</p>
        )}

        <details className="text-sm">
          <summary className="min-h-11 cursor-pointer py-2 text-ash-soft">一覧から選ぶ(キーボードで操作するとき)</summary>
          <ul className="flex flex-col gap-4 pt-2">
            {points.map((point) => (
              <li key={point.id}>
                <FieldBossSelect point={point} entry={entryFor(point)} groups={groups} onChange={onChange} />
              </li>
            ))}
          </ul>
        </details>
      </div>
    </Panel>
  );
}

interface FieldBossSelectProps {
  point: FieldBossBasePoint;
  entry: FieldBossInput | null;
  groups: ReturnType<typeof groupFieldBosses>;
  onChange: FieldBossPanelProps["onChange"];
}

/**
 * 1 つの強敵の、フィールドボスの選択の欄。
 * 通常と恐るべき強敵の 2 つの組に分けて並べる(AC-REC-51)。
 * 入れたボスが非表示にされて一覧にないときも、選んだ値を失わないよう、識別子の行を足して残す。
 */
function FieldBossSelect({ point, entry, groups, onChange }: FieldBossSelectProps) {
  const name = fieldBossPointLabel(point);
  const known = entry === null || groups.some((group) => group.bosses.some((boss) => boss.id === entry.fieldBossId));

  return (
    <Select
      label={`${name}のフィールドボス`}
      value={entry === null ? "" : String(entry.fieldBossId)}
      onChange={(e) => onChange(point.id, e.target.value === "" ? null : Number(e.target.value))}
    >
      <option value="">選ばない</option>
      {!known && entry !== null && <option value={String(entry.fieldBossId)}>{entry.fieldBossId}</option>}
      {groups.map((group) => (
        <optgroup key={group.tier} label={group.label}>
          {group.bosses.map((boss) => (
            <option key={boss.id} value={String(boss.id)}>
              {boss.nameJa}
            </option>
          ))}
        </optgroup>
      ))}
    </Select>
  );
}
