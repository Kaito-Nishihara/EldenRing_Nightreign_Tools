"use client";

import Panel from "@/components/ui/Panel";
import SectionHeading from "@/components/ui/SectionHeading";
import Select from "@/components/ui/Select";
import Badge from "@/components/ui/Badge";
import {
  BASE_ATTRIBUTES,
  basePointLabel,
  facilitiesFor,
  isBaseAttribute,
  type BaseInput,
  type FacilityBasePoint,
} from "@/lib/recordBases";
import type { BaseAttribute, FacilityType } from "@/types";

interface BasePanelProps {
  /** 出している拠点候補地(大拠点と小拠点) */
  basePoints: FacilityBasePoint[];
  bases: readonly BaseInput[];
  facilityTypes: FacilityType[];
  /** 出している拠点候補地のうち、施設を入れた数 */
  filledCount: number;
  /** マップで選んでいる拠点候補地 */
  selected: FacilityBasePoint | null;
  /** 施設を入れ直す。施設の種類が null なら、その拠点候補地の入力を外す */
  onChange: (basePointId: number, facility: FacilityType | null, attribute: BaseAttribute | null) => void;
}

/**
 * 拠点の施設のパネル(プレイ記録 3.7)。
 * マップで選んだ拠点候補地の施設の種類と属性を選ぶ欄を出す。
 * マップを使えない人のために、拠点候補地の一覧から選ぶ欄を置く(AC-REC-40)。
 */
export default function BasePanel({ basePoints, bases, facilityTypes, filledCount, selected, onChange }: BasePanelProps) {
  return (
    <Panel ornate aria-labelledby="base-title">
      <div className="flex items-start justify-between">
        <SectionHeading eyebrow="Strongholds" title="拠点の施設" id="base-title" />
        <Badge tone="azure">
          {filledCount} / {basePoints.length}
        </Badge>
      </div>

      <div className="flex flex-col gap-4">
        {selected ? (
          <BaseFacilityFields
            point={selected}
            input={bases.find((base) => base.basePointId === selected.id) ?? null}
            facilityTypes={facilityTypes}
            onChange={onChange}
          />
        ) : (
          <p className="text-sm text-ash-soft">マップで拠点候補地の丸を押し、出た施設を選んでください。</p>
        )}

        <details className="text-sm">
          <summary className="min-h-11 cursor-pointer py-2 text-ash-soft">一覧から選ぶ(キーボードで操作するとき)</summary>
          <ul className="flex flex-col gap-4 pt-2">
            {basePoints.map((point) => (
              <li key={point.id}>
                <BaseFacilityFields
                  point={point}
                  input={bases.find((base) => base.basePointId === point.id) ?? null}
                  facilityTypes={facilityTypes}
                  onChange={onChange}
                />
              </li>
            ))}
          </ul>
        </details>
      </div>
    </Panel>
  );
}

interface BaseFacilityFieldsProps {
  point: FacilityBasePoint;
  input: BaseInput | null;
  facilityTypes: FacilityType[];
  onChange: BasePanelProps["onChange"];
}

/**
 * 1 つの拠点候補地の、施設の種類と属性の選択の欄。
 * 施設の種類は拠点候補地の種類に合うものだけを並べる。属性の欄は、属性を持つ施設を選んだときだけ出す。
 */
function BaseFacilityFields({ point, input, facilityTypes, onChange }: BaseFacilityFieldsProps) {
  const name = basePointLabel(point);
  const candidates = facilitiesFor(point.kind, facilityTypes);
  const facility = candidates.find((candidate) => candidate.id === input?.facilityTypeId) ?? null;

  return (
    <div className="flex flex-col gap-2" role="group" aria-label={name}>
      <Select
        label={`${name}の施設`}
        value={facility?.id ?? ""}
        onChange={(e) =>
          onChange(point.id, candidates.find((candidate) => candidate.id === e.target.value) ?? null, input?.attribute ?? null)
        }
      >
        <option value="">選ばない</option>
        {candidates.map((candidate) => (
          <option key={candidate.id} value={candidate.id}>
            {candidate.nameJa}
          </option>
        ))}
      </Select>
      {facility?.hasAttribute && (
        <Select
          label={`${name}の属性`}
          value={input?.attribute ?? ""}
          onChange={(e) => onChange(point.id, facility, isBaseAttribute(e.target.value) ? e.target.value : null)}
        >
          <option value="">なし</option>
          {BASE_ATTRIBUTES.map((attribute) => (
            <option key={attribute.id} value={attribute.id}>
              {attribute.label}
            </option>
          ))}
        </Select>
      )}
    </div>
  );
}
