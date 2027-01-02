# API の仕様書: relic-service

このファイルは `backend/tools/NightreignTools.ApiDoc` が OpenAPI から作った生成物である。
手で直さない。説明を変えるときは、エンドポイントの `WithSummary` か DTO の `<param>` を直して作り直す([API の共通仕様](../design/common-api.md) 4.7)。

## プレイヤー向けの API

必要な役割はない。

### GET /api/v1/relic-effects

遺物の効果の一覧。分類の並び順、効果の識別子の順

| 状態 | 応答の本文 |
|---|---|
| 200 | [RelicEffectDto](#reliceffectdto)の配列 |

## データの形

### RelicEffectDto

遺物の効果。分類の名前と並び順を含める。画面で分類ごとにまとめて並べるためである。

| 項目 | 型 | null | 説明 |
|---|---|---|---|
| `id` | 整数 | なし | 効果の識別子。 |
| `categoryId` | 文字列 | なし | 分類の識別子。 |
| `categoryNameJa` | 文字列 | なし | 分類の日本語の名前。 |
| `categorySortOrder` | 整数 | なし | 分類の並び順。小さいほど先に出す。 |
| `nameJa` | 文字列 | なし | 効果の日本語の名前。 |
| `isDeep` | 真偽 | なし | 深層効果か。 |
| `effectSign` | 文字列 | なし | メリットかデメリットか。positive か negative。 |
| `calcType` | 文字列 | なし | 重ねるときの合わせ方。multiply、percent_add、flat_add、special のどれか。 |
| `attribute` | 文字列 | あり | 効果がかかる対象。null は効果ごとに別に合わせる。 |
| `stackable` | 文字列 | なし | 同じ効果を重ねて付けられるか。yes、no、conditional のどれか。 |
| `rankMin` | 整数 | なし | ランクの下限。ランクのない効果は 0。 |
| `rankMax` | 整数 | なし | ランクの上限。ランクのない効果は 0。 |
| `conditionJa` | 文字列 | あり | 発動の条件。null は条件なし。 |
| `notesJa` | 文字列 | あり | 備考。null はなし。 |
| `ranks` | [RelicEffectRankDto](#reliceffectrankdto)の配列 | なし | ランクごとの値。ランクの小さい順。 |

### RelicEffectRankDto

ランクごとの値。Value は数で表せない効果(special)で null。

| 項目 | 型 | null | 説明 |
|---|---|---|---|
| `rank` | 整数 | なし | ランク。ランクのない効果は 0。 |
| `value` | 数 | あり | このランクの値。単位は Unit による。 |
| `unit` | 文字列 | なし | 値の単位。multiplier、percent、flat、per_sec、none のどれか。 |
| `hasDemerit` | 真偽 | なし | このランクからデメリットが付くか。 |
