"use client";

import { BASE_KIND_STYLE, MAP_STYLE, THEME } from "@/lib/theme";
import { BASE_POINT_KIND_LABELS } from "@/lib/adminPlaces";
import type { BasePoint } from "@/types";

interface RecordBasePointOverlayProps<P extends BasePoint> {
  /** 出す拠点候補地。「拠点」のタブでは大拠点と小拠点、「強敵」のタブでは強敵 */
  basePoints: P[];
  /** 丸の下に出す、入れた値の名前。入れていない場所は null */
  labelFor: (point: P) => string | null;
  /** 選んでいる拠点候補地 */
  selectedId: number | null;
  onSelect: (point: P) => void;
}

/** 印の当たりの半径。指で押しやすくする */
const HIT_RADIUS = 22;

/** 丸の下の名前の幅。いちばん長いフィールドボスの名前(「赤」の印を含めて 12 文字)が 1 行に収まる幅にする */
const LABEL_WIDTH = 180;

/**
 * プレイ記録の「拠点」と「強敵」のタブの、拠点候補地の丸(プレイ記録 3.7、3.8、画面の共通仕様 3.8)。
 * 入れた場所は azure-bright の輪で囲み、丸の下に入れた値の名前(「小砦(炎)」や「赤 黄金樹の化身」)を出す。色だけで入れたことを示さない。
 * 選んでいる場所は、輪を太くして光らせる。
 * 親の MapCanvas が dynamic import で SSR から隔離しているので、require で react-konva を取る。
 */
export default function RecordBasePointOverlay<P extends BasePoint>({
  basePoints,
  labelFor,
  selectedId,
  onSelect,
}: RecordBasePointOverlayProps<P>) {
  /* eslint-disable @typescript-eslint/no-require-imports */
  const { Circle, Group, Text } = require("react-konva");
  /* eslint-enable @typescript-eslint/no-require-imports */

  const radius = MAP_STYLE.baseMarkerRadius;

  return (
    <>
      {basePoints.map((point) => {
        const style = BASE_KIND_STYLE[point.kind];
        const label = labelFor(point);
        const selected = point.id === selectedId;
        const select = () => onSelect(point);
        return (
          <Group key={point.id} onClick={select} onTap={select}>
            {(label !== null || selected) && (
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
            {label !== null && (
              <Text
                x={point.x - LABEL_WIDTH / 2}
                y={point.y + radius + 8}
                width={LABEL_WIDTH}
                align="center"
                text={label}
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
