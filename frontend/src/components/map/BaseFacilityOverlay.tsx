"use client";

import { BASE_KIND_STYLE, MAP_STYLE, THEME } from "@/lib/theme";
import { BASE_POINT_KIND_LABELS } from "@/lib/adminPlaces";
import { facilityLabel, type BaseInput, type FacilityBasePoint } from "@/lib/recordBases";
import type { FacilityType } from "@/types";

interface BaseFacilityOverlayProps {
  /** 出す拠点候補地(大拠点と小拠点) */
  basePoints: FacilityBasePoint[];
  /** 入れた施設 */
  bases: readonly BaseInput[];
  facilityTypes: FacilityType[];
  /** 選んでいる拠点候補地 */
  selectedId: number | null;
  onSelect: (point: FacilityBasePoint) => void;
}

/** 印の当たりの半径。指で押しやすくする */
const HIT_RADIUS = 22;

/**
 * プレイ記録の「拠点」のタブの、拠点候補地の丸(プレイ記録 3.7、画面の共通仕様 3.8)。
 * 施設を入れた場所は azure-bright の輪で囲み、丸の下に「小砦(炎)」の形で施設を出す。色だけで入れたことを示さない。
 * 選んでいる場所は、輪を太くして光らせる。
 * 親の MapCanvas が dynamic import で SSR から隔離しているので、require で react-konva を取る。
 */
export default function BaseFacilityOverlay({ basePoints, bases, facilityTypes, selectedId, onSelect }: BaseFacilityOverlayProps) {
  /* eslint-disable @typescript-eslint/no-require-imports */
  const { Circle, Group, Text } = require("react-konva");
  /* eslint-enable @typescript-eslint/no-require-imports */

  const radius = MAP_STYLE.baseMarkerRadius;

  return (
    <>
      {basePoints.map((point) => {
        const style = BASE_KIND_STYLE[point.kind];
        const input = bases.find((base) => base.basePointId === point.id);
        const selected = point.id === selectedId;
        const select = () => onSelect(point);
        return (
          <Group key={point.id} onClick={select} onTap={select}>
            {(input || selected) && (
              <Circle
                x={point.x}
                y={point.y}
                radius={radius + 5}
                stroke={THEME.azureBright}
                strokeWidth={selected ? 4 : 3}
                shadowColor={selected ? THEME.azure : undefined}
                shadowBlur={selected ? 12 : 0}
              />
            )}
            <Circle x={point.x} y={point.y} radius={radius} fill={style.fill} stroke={style.stroke} strokeWidth={2} />
            <Text
              x={point.x - radius}
              y={point.y - 8}
              width={radius * 2}
              align="center"
              text={BASE_POINT_KIND_LABELS[point.kind].mark}
              fontSize={16}
              fontStyle="bold"
              fill={style.text}
              listening={false}
            />
            <Circle x={point.x} y={point.y} radius={HIT_RADIUS} fill={MAP_STYLE.maskClear} />
            {input && (
              <Text
                x={point.x - 60}
                y={point.y + radius + 8}
                width={120}
                align="center"
                text={facilityLabel(input, facilityTypes)}
                fontSize={14}
                fontStyle="bold"
                fill={THEME.azureBright}
                stroke={THEME.night}
                strokeWidth={MAP_STYLE.labelStrokeWidth}
                fillAfterStrokeEnabled
                listening={false}
              />
            )}
          </Group>
        );
      })}
    </>
  );
}
