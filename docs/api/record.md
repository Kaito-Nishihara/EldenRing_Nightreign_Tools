# API の仕様書: record-service

このファイルは `backend/tools/NightreignTools.ApiDoc` が OpenAPI から作った生成物である。
手で直さない。説明を変えるときは、エンドポイントの `WithSummary` か DTO の `<param>` を直して作り直す([API の共通仕様](../design/common-api.md) 4.7)。

## プレイヤー向けの API

必要な役割はない。

### POST /api/v1/play-records

プレイ記録を保存する。参照は master-service で確かめる(プレイ記録 4 章)

本文: [CreatePlayRecordRequest](#createplayrecordrequest)

| 状態 | 応答の本文 |
|---|---|
| 201 | [CreatePlayRecordResponse](#createplayrecordresponse) |
| 400 | [ErrorResponse](#errorresponse) |
| 404 | [ErrorResponse](#errorresponse) |
| 503 | [ErrorResponse](#errorresponse) |

### GET /api/v1/patterns

同じ条件の記録をパターンにまとめて返す。記録がなくても 200(パターン検索 4 章)

| 引数 | 置く所 | 型 | 必須 | 説明 |
|---|---|---|---|---|
| `bossId` | クエリ | 文字列 | 必須 | 夜の王の識別子。必須。50 文字以内。 |
| `spawnPointId` | クエリ | 整数 | 必須 | 開始地点の識別子。必須。 |
| `jihenId` | クエリ | 文字列 |  | 地変の識別子。50 文字以内。省くと地変なし。 |

| 状態 | 応答の本文 |
|---|---|
| 200 | [PatternResponse](#patternresponse) |
| 400 | [ErrorResponse](#errorresponse) |
| 404 | [ErrorResponse](#errorresponse) |
| 503 | [ErrorResponse](#errorresponse) |

## データの形

### BaseEntryRequest

1 つの拠点候補地の施設。

| 項目 | 型 | 説明 |
|---|---|---|
| `basePointId` | 整数 | 拠点候補地の識別子。必須。大拠点か小拠点のもの。 |
| `facilityTypeId` | 文字列 | 施設の種類の識別子。必須。50 文字以内。 |
| `attribute` | 文字列 | 属性の識別子。20 文字以内。null は属性なし。 |

### CreatePlayRecordRequest

記録の保存の入力。

| 項目 | 型 | 説明 |
|---|---|---|
| `bossId` | 文字列 | 夜の王の識別子。必須。50 文字以内。 |
| `jihenId` | 文字列 | 地変の識別子。50 文字以内。null は地変なし。 |
| `spawnPointId` | 整数 | 開始地点の識別子。必須。 |
| `day1NightBossId` | 整数 | 1 日目の夜ボスの識別子。null は記録しない。 |
| `day2NightBossId` | 整数 | 2 日目の夜ボスの識別子。null は記録しない。 |
| `note` | 文字列 | 備考。前後の空白を除いて 500 文字以内。 |
| `entries` | [ShrinkEntryRequest](#shrinkentryrequest)の配列 | 収縮先。1 件以上 4 件以下。 |
| `bases` | [BaseEntryRequest](#baseentryrequest)の配列 | 拠点候補地ごとの施設。省くか空なら施設を記録しない。100 件まで。 |
| `fieldBosses` | [FieldBossEntryRequest](#fieldbossentryrequest)の配列 | 強敵の拠点候補地ごとのフィールドボス。省くか空なら記録しない。100 件まで。 |

### CreatePlayRecordResponse

記録の保存の出力(201)。

| 項目 | 型 | null | 説明 |
|---|---|---|---|
| `id` | 整数 | なし | 保存した記録の識別子。 |
| `createdAt` | 日時 | なし | 保存した日時(UTC)。 |

### ErrorResponse

すべてのエラーの応答の形(API の共通仕様 4.3)。

| 項目 | 型 | null | 説明 |
|---|---|---|---|
| `status` | 整数 | なし | HTTP の状態の数 |
| `error` | 文字列 | なし | HTTP の状態の英語の名前。例: Not Found |
| `message` | 文字列 | なし | 利用者に見せてよい日本語の説明 |
| `timestamp` | 日時 | なし | エラーを返した日時(UTC) |

### FieldBossEntryRequest

1 つの強敵の拠点候補地のフィールドボス。

| 項目 | 型 | 説明 |
|---|---|---|
| `basePointId` | 整数 | 強敵の拠点候補地の識別子。必須。 |
| `fieldBossId` | 整数 | フィールドボスの識別子。必須。 |

### PatternDto

1 つのパターン。patternIndex は並び順に 1 から振る。

| 項目 | 型 | null | 説明 |
|---|---|---|---|
| `patternIndex` | 整数 | なし | 並び順。1 から振る。 |
| `recordCount` | 整数 | なし | このパターンになった記録の数。 |
| `lastRecordedAt` | 日時 | なし | このパターンの最後の記録の日時(UTC)。 |
| `entries` | [PatternEntryDto](#patternentrydto)の配列 | なし | 日、段階の順の収縮先。 |

### PatternEntryDto

日と段階ごとの収縮先。第 1 次は zone、第 2 次は secondShrinkPoint だけを持つ。

| 項目 | 型 | null | 説明 |
|---|---|---|---|
| `day` | 整数 | なし | 日。1 か 2。 |
| `phase` | 整数 | なし | 段階。1 か 2。 |
| `zone` | [PatternZoneDto](#patternzonedto) | あり | 第 1 次の収縮先の収縮候補地。 |
| `secondShrinkPoint` | [PatternPointDto](#patternpointdto) | あり | 第 2 次の収縮先の第二収縮地点。 |

### PatternPointDto

第 2 次の収縮先の第二収縮地点。

| 項目 | 型 | null | 説明 |
|---|---|---|---|
| `id` | 整数 | なし | 識別子。 |
| `nameJa` | 文字列 | なし | 日本語の名前。 |
| `x` | 数 | なし | X 座標(1024 四方の座標空間)。 |
| `y` | 数 | なし | Y 座標(1024 四方の座標空間)。 |

### PatternResponse

検索の結果。記録がないときは totalRecords が 0 で、patterns が空。

| 項目 | 型 | null | 説明 |
|---|---|---|---|
| `totalRecords` | 整数 | なし | 条件に合った記録の数。 |
| `patterns` | [PatternDto](#patterndto)の配列 | なし | 記録の数の多い順に並べたパターン。 |

### PatternZoneDto

第 1 次の収縮先の収縮候補地。

| 項目 | 型 | null | 説明 |
|---|---|---|---|
| `id` | 整数 | なし | 識別子。 |
| `nameJa` | 文字列 | なし | 日本語の名前。 |
| `centerX` | 数 | なし | 中心の X 座標(1024 四方の座標空間)。 |
| `centerY` | 数 | なし | 中心の Y 座標(1024 四方の座標空間)。 |
| `radius` | 数 | なし | 半径(1024 四方の座標空間)。 |

### ShrinkEntryRequest

1 つの収縮先。第 1 次は zoneId、第 2 次は secondShrinkPointId で指定する。

| 項目 | 型 | 説明 |
|---|---|---|
| `day` | 整数 | 日。1 か 2。 |
| `phase` | 整数 | 段階。1 か 2。 |
| `zoneId` | 整数 | 第 1 次の収縮候補地の識別子。第 2 次では null にする。 |
| `secondShrinkPointId` | 整数 | 第 2 次の第二収縮地点の識別子。第 1 次では null にする。 |
