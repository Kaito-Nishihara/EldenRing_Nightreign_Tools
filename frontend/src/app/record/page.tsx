"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import MapCanvas from "@/components/map/MapCanvas";
import ShrinkOverlay from "@/components/map/ShrinkOverlay";
import SpawnPointMarkers from "@/components/map/SpawnPointMarkers";
import ZoneOverlay from "@/components/map/ZoneOverlay";
import SecondShrinkPointOverlay from "@/components/map/SecondShrinkPointOverlay";
import RecordBasePointOverlay from "@/components/map/RecordBasePointOverlay";
import BasePanel from "@/components/record/BasePanel";
import FieldBossPanel from "@/components/record/FieldBossPanel";
import Tabs from "@/components/ui/Tabs";
import SlotPanel, { slotLabel } from "@/components/record/SlotPanel";
import RecordExpeditionPanel from "@/components/record/RecordExpeditionPanel";
import Panel from "@/components/ui/Panel";
import BottomSheet from "@/components/ui/BottomSheet";
import SegmentedControl from "@/components/ui/SegmentedControl";
import Toast from "@/components/ui/Toast";
import { ErrorNotice, Skeleton } from "@/components/ui/StatusViews";
import { useMasterData } from "@/hooks/useMasterData";
import { usePlayRecordForm } from "@/hooks/usePlayRecordForm";
import { useRecordTargets } from "@/hooks/useRecordTargets";
import { useClearOnMapChange, useRecordBases } from "@/hooks/useRecordBases";
import { basePointLabel, countBases, facilityLabel } from "@/lib/recordBases";
import { fieldBossLabel, fieldBossPointLabel } from "@/lib/recordFieldBosses";
import { getMapImagePath } from "@/lib/mapImage";
import { firstEmptySlotOfDay, type Day } from "@/lib/recordDraft";
import { recordMapView } from "@/lib/recordMap";
import { buttonClassName } from "@/components/ui/Button";

const DAY_OPTIONS = [
  { value: "1", label: "DAY I", display: true },
  { value: "2", label: "DAY II", display: true },
] as const;

/** パネルのタブ(プレイ記録 3.7、3.8)。収縮先を入れる「収縮」、拠点の施設を入れる「拠点」、強敵のボスを入れる「強敵」 */
type PanelTab = "shrink" | "bases" | "fieldBosses";

const SHRINK_OPTIONS = [
  { value: "show", label: "収縮を表示" },
  { value: "hide", label: "隠す" },
] as const;

/**
 * プレイ記録の画面(プレイ記録 3 章)。
 * 広い幅では左に入力の枠、右にマップを並べる。狭い幅ではマップを全面に出し、入力の枠は下から引き出す。
 * 第 1 次のスロットはマップの収縮候補地、第 2 次は第二収縮地点を押して入れる。
 * 「拠点」のタブでは、マップの拠点候補地を押して、出た施設の種類と属性を入れる(プレイ記録 3.7)。
 * 「強敵」のタブでは、マップの強敵を押して、出たフィールドボスを入れる(プレイ記録 3.8)。
 */
function RecordPage() {
  const masters = useMasterData();
  const targets = useRecordTargets();
  const form = usePlayRecordForm();
  const { draft, activeSlot, setActiveSlot, fillActiveSlot } = form;

  const [day, setDay] = useState<Day>(1);
  const [showShrink, setShowShrink] = useState(true);
  const [tab, setTab] = useState<PanelTab>("shrink");
  const [selectedBaseId, setSelectedBaseId] = useState<number | null>(null);
  const [selectedFieldBossPointId, setSelectedFieldBossPointId] = useState<number | null>(null);

  const bases = useRecordBases(draft.jihenId);
  const mapCleared = useClearOnMapChange(bases.mapId, {
    hasBases: draft.bases.length > 0,
    hasFieldBosses: draft.fieldBosses.length > 0,
    clearBases: form.clearBases,
    clearFieldBosses: form.clearFieldBosses,
  });
  const selectedBase = bases.basePoints.find((point) => point.id === selectedBaseId) ?? null;
  const baseTabLabel = `拠点 ${countBases(draft.bases, bases.basePoints)} / ${bases.basePoints.length}`;
  const selectedFieldBossPoint = bases.fieldBossPoints.find((point) => point.id === selectedFieldBossPointId) ?? null;
  const fieldBossCount = countBases(draft.fieldBosses, bases.fieldBossPoints);
  const fieldBossTabLabel = `強敵 ${fieldBossCount} / ${bases.fieldBossPoints.length}`;

  // 選んでいるスロットの日に合わせて、マップの日を切り替える(プレイ記録 3.3)
  useEffect(() => {
    if (activeSlot) setDay(activeSlot.day);
  }, [activeSlot]);

  // パターン検索から移ったときは、その条件を選んだ状態にする(プレイ記録 3.1)。マスタを読み終えてから 1 度だけ行う
  const searchParams = useSearchParams();
  const appliedQuery = useRef(false);
  const { setBossId, setJihenId, setSpawnPointId } = form;
  useEffect(() => {
    if (appliedQuery.current || masters.loading || masters.error) return;
    appliedQuery.current = true;
    const boss = searchParams.get("boss");
    const spawn = Number(searchParams.get("spawn"));
    const jihen = searchParams.get("jihen");
    if (boss && masters.bosses.some((b) => b.id === boss)) setBossId(boss);
    if (masters.spawnPoints.some((s) => s.id === spawn)) setSpawnPointId(spawn);
    if (jihen && masters.jihenList.some((j) => j.id === jihen)) setJihenId(jihen);
  }, [masters, searchParams, setBossId, setJihenId, setSpawnPointId]);

  /** マップの日を替える。その日の空いたスロットを選ぶ。空いていなければ第 1 次を選ぶ */
  const changeDay = useCallback(
    (next: Day) => {
      setDay(next);
      setActiveSlot(firstEmptySlotOfDay(draft, next) ?? { day: next, phase: 1 });
    },
    [draft, setActiveSlot]
  );

  const view = recordMapView(draft, activeSlot, day, targets.shrinkZones, targets.secondShrinkPoints);
  const conditionsHref = (() => {
    const params = new URLSearchParams();
    if (draft.bossId) params.set("boss", draft.bossId);
    if (draft.spawnPointId !== null) params.set("spawn", String(draft.spawnPointId));
    if (draft.jihenId) params.set("jihen", draft.jihenId);
    return `/?${params.toString()}`;
  })();

  const loadError = masters.error ?? targets.error ?? bases.error;
  const retryLoad = () => {
    if (masters.error) window.location.reload();
    else if (targets.error) targets.retry();
    else bases.retry();
  };
  const controls = loadError ? (
    <Panel>
      <ErrorNotice message={loadError} onRetry={retryLoad} />
    </Panel>
  ) : masters.loading || targets.loading ? (
    <Panel aria-busy>
      <Skeleton className="mb-3 h-6 w-24" />
      <Skeleton className="h-48" />
    </Panel>
  ) : (
    <>
      <Tabs
        ariaLabel="入力するもの"
        options={[
          { value: "shrink", label: "収縮" },
          { value: "bases", label: baseTabLabel },
          { value: "fieldBosses", label: fieldBossTabLabel },
        ]}
        value={tab}
        onChange={setTab}
      >
        {tab === "shrink" ? (
          <SlotPanel
            draft={draft}
            activeSlot={activeSlot}
            filledCount={form.filledCount}
            shrinkZones={targets.shrinkZones}
            secondShrinkPoints={targets.secondShrinkPoints}
            nightBosses={targets.nightBosses}
            onSelectSlot={setActiveSlot}
            onFill={fillActiveSlot}
            onNightBossChange={form.setNightBossId}
          />
        ) : tab === "bases" ? (
          <BasePanel
            basePoints={bases.basePoints}
            bases={draft.bases}
            facilityTypes={bases.facilityTypes}
            filledCount={countBases(draft.bases, bases.basePoints)}
            selected={selectedBase}
            onChange={form.setBase}
          />
        ) : (
          <FieldBossPanel
            points={bases.fieldBossPoints}
            entries={draft.fieldBosses}
            fieldBosses={bases.fieldBosses}
            filledCount={fieldBossCount}
            selected={selectedFieldBossPoint}
            onChange={form.setFieldBoss}
          />
        )}
      </Tabs>
      <RecordExpeditionPanel
        condition={{
          bosses: masters.bosses,
          jihenList: masters.jihenList,
          spawnPoints: masters.spawnPoints,
          bossId: draft.bossId,
          jihenId: draft.jihenId,
          spawnPointId: draft.spawnPointId,
          onChange: (patch) => {
            if (patch.bossId !== undefined) setBossId(patch.bossId);
            if (patch.jihenId !== undefined) setJihenId(patch.jihenId);
            if (patch.spawnPointId !== undefined) setSpawnPointId(patch.spawnPointId);
          },
        }}
        save={{
          note: draft.note,
          missing: form.missing,
          save: form.save,
          draftSavedAt: form.draftSavedAt,
          onNoteChange: form.setNote,
          onSubmit: () => void form.submit(),
          onReset: form.reset,
        }}
      />
    </>
  );

  return (
    // 狭い幅では、畳んだ入力の枠の取っ手(高さ 64px)にマップの下端が隠れないよう、下を空ける
    <div className="flex h-full flex-col gap-4 pb-16 md:flex-row md:p-4">
      <h1 className="sr-only">プレイ記録</h1>

      <section aria-label="マップ" className="flex min-h-0 flex-1 flex-col md:order-2">
        <Panel ornate className="flex min-h-0 flex-1 flex-col !p-2 md:!p-4">
          {/* 日と収縮の円の切り替えは「収縮」のタブでだけ使う */}
          <div className={`mb-2 flex flex-wrap items-center justify-between gap-2 ${tab === "shrink" ? "" : "hidden"}`}>
            <SegmentedControl
              ariaLabel="マップに出す日"
              options={DAY_OPTIONS}
              value={String(day) as "1" | "2"}
              onChange={(value) => changeDay(value === "1" ? 1 : 2)}
              className="w-48"
            />
            <SegmentedControl
              ariaLabel="収縮の円と暗がり"
              options={SHRINK_OPTIONS}
              value={showShrink ? "show" : "hide"}
              onChange={(value) => setShowShrink(value === "show")}
            />
          </div>
          <div className="relative min-h-0 flex-1 border border-line">
            <MapCanvas
              mapImagePath={getMapImagePath(draft.jihenId)}
              shrinkOverlay={tab === "shrink" && showShrink ? <ShrinkOverlay circles={view.rainCircles} /> : null}
            >
              {tab === "shrink" ? (
                <>
                  <ZoneOverlay
                    zones={targets.shrinkZones}
                    selectedEntries={showShrink && view.selectedZone ? [{ zoneId: view.selectedZone.id, label: "" }] : []}
                    activeZoneId={view.mode === "zones" ? view.activeTargetId : null}
                    pickable={view.mode === "zones"}
                    onZoneSelect={(zone) => fillActiveSlot(zone.id)}
                  />
                  <SecondShrinkPointOverlay
                    points={view.points}
                    selectedId={view.selectedPointId}
                    activeId={view.mode === "points" ? view.activeTargetId : null}
                    onSelect={view.mode === "points" ? (point) => fillActiveSlot(point.id) : undefined}
                  />
                </>
              ) : (
                <>
                  {/* 「拠点」と「強敵」のタブでは、収縮候補地と第二収縮地点を押せない薄い印にする(プレイ記録 3.7、3.8) */}
                  <ZoneOverlay zones={targets.shrinkZones} pickable={false} />
                  <SecondShrinkPointOverlay
                    points={targets.secondShrinkPoints.map((point) => ({ point, emphasis: "dim" as const }))}
                    selectedId={null}
                    activeId={null}
                  />
                  {tab === "bases" ? (
                    <RecordBasePointOverlay
                      basePoints={bases.basePoints}
                      labelFor={(point) => {
                        const input = draft.bases.find((base) => base.basePointId === point.id);
                        return input ? facilityLabel(input, bases.facilityTypes) : null;
                      }}
                      selectedId={selectedBase?.id ?? null}
                      onSelect={(point) => setSelectedBaseId(point.id)}
                    />
                  ) : (
                    <RecordBasePointOverlay
                      basePoints={bases.fieldBossPoints}
                      labelFor={(point) => {
                        const entry = draft.fieldBosses.find((candidate) => candidate.basePointId === point.id);
                        return entry ? fieldBossLabel(entry, bases.fieldBosses) : null;
                      }}
                      selectedId={selectedFieldBossPoint?.id ?? null}
                      onSelect={(point) => setSelectedFieldBossPointId(point.id)}
                    />
                  )}
                </>
              )}
              <SpawnPointMarkers
                spawnPoints={masters.spawnPoints}
                selectedId={draft.spawnPointId}
                onSelect={(spawn) => setSpawnPointId(spawn.id)}
              />
            </MapCanvas>
          </div>
        </Panel>
      </section>

      <aside className="md:order-1 md:w-[360px] md:flex-none md:overflow-y-auto">
        {/* マップを押す間シートを開かなくてよいよう、畳んだ取っ手にも選んでいるスロットを出す(プレイ記録 3.2) */}
        <BottomSheet
          handleLabel={
            tab === "bases"
              ? selectedBase
                ? `${basePointLabel(selectedBase)}を入力中`
                : baseTabLabel
              : tab === "fieldBosses"
                ? selectedFieldBossPoint
                  ? `${fieldBossPointLabel(selectedFieldBossPoint)}を入力中`
                  : fieldBossTabLabel
                : activeSlot
                  ? `${slotLabel(activeSlot)}を入力中`
                  : "記録の入力"
          }
        >
          <div className="flex flex-col gap-4 p-4 md:p-0">{controls}</div>
        </BottomSheet>
      </aside>

      {form.restored && <Toast message="前回の入力を戻しました" onDismiss={form.dismissRestored} />}
      {mapCleared.message !== null && <Toast message={mapCleared.message} onDismiss={mapCleared.dismiss} />}
      {form.save.kind === "saved" && (
        <Toast
          message="記録を保存しました"
          action={
            <Link href={conditionsHref} className={buttonClassName("ghost", "px-2 text-sm")}>
              パターンを見る
            </Link>
          }
          onDismiss={form.dismissSave}
        />
      )}
    </div>
  );
}

/** useSearchParams を使うので、Suspense で包む(Next.js の決まり) */
export default function RecordPageRoute() {
  return (
    <Suspense>
      <RecordPage />
    </Suspense>
  );
}
