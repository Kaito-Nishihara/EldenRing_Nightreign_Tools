# API の仕様書: master-service

このファイルは `backend/tools/NightreignTools.ApiDoc` が OpenAPI から作った生成物である。
手で直さない。説明を変えるときは、エンドポイントの `WithSummary` か DTO の `<param>` を直して作り直す([API の共通仕様](../design/common-api.md) 4.7)。

## プレイヤー向けの API

必要な役割はない。

### GET /api/v1/bosses

夜の王の一覧

| 状態 | 応答の本文 |
|---|---|
| 200 | [BossDto](#bossdto)の配列 |

### GET /api/v1/jihen

地変の一覧

| 状態 | 応答の本文 |
|---|---|
| 200 | [JihenDto](#jihendto)の配列 |

### GET /api/v1/spawn-points

開始地点の一覧。非表示の行を除く

| 状態 | 応答の本文 |
|---|---|
| 200 | [SpawnPointDto](#spawnpointdto)の配列 |

### GET /api/v1/shrink-zones

収縮候補地の一覧。非表示の行を除く

| 状態 | 応答の本文 |
|---|---|
| 200 | [ShrinkZoneDto](#shrinkzonedto)の配列 |

### GET /api/v1/second-shrink-points

第二収縮地点の一覧。非表示の行を除く

| 状態 | 応答の本文 |
|---|---|
| 200 | [SecondShrinkPointDto](#secondshrinkpointdto)の配列 |

### GET /api/v1/base-points

マップごとの拠点候補地の一覧。mapId を省くと通常のマップ

| 引数 | 置く所 | 型 | 必須 | 説明 |
|---|---|---|---|---|
| `mapId` | クエリ | 文字列 |  | マップの識別子。normal か地変の識別子。省くと normal。 |

| 状態 | 応答の本文 |
|---|---|
| 200 | [BasePointDto](#basepointdto)の配列 |
| 404 | [ErrorResponse](#errorresponse) |

### GET /api/v1/night-bosses

夜ボスの一覧

| 状態 | 応答の本文 |
|---|---|
| 200 | [NightBossDto](#nightbossdto)の配列 |

### GET /api/v1/field-bosses

フィールドボスの一覧。非表示の行を除く

| 状態 | 応答の本文 |
|---|---|
| 200 | [FieldBossDto](#fieldbossdto)の配列 |

### GET /api/v1/facility-types

施設の種類の一覧。記録の画面の拠点のタブで使う

| 状態 | 応答の本文 |
|---|---|
| 200 | [FacilityTypeDto](#facilitytypedto)の配列 |

## 管理用の API

Gateway が `X-Admin-Key` を確かめる。合わないと 401、同じ IP から 1 分に 60 回を超えると 429 を Gateway が返す。

### GET /api/v1/admin/spawn-points

開始地点の一覧。非表示の行も入れる

| 状態 | 応答の本文 |
|---|---|
| 200 | [AdminSpawnPointDto](#adminspawnpointdto)の配列 |

### POST /api/v1/admin/spawn-points

開始地点を登録し、作った行を返す

本文: [SaveSpawnPointRequest](#savespawnpointrequest)

| 状態 | 応答の本文 |
|---|---|
| 201 | [AdminSpawnPointDto](#adminspawnpointdto) |
| 400 | [ErrorResponse](#errorresponse) |

### PUT /api/v1/admin/spawn-points/{id}

開始地点を直し、直した行を返す。非表示と、表示に戻すのもこれで行う

| 引数 | 置く所 | 型 | 必須 | 説明 |
|---|---|---|---|---|
| `id` | パス | 整数 | 必須 | 直す行の識別子。 |

本文: [SaveSpawnPointRequest](#savespawnpointrequest)

| 状態 | 応答の本文 |
|---|---|
| 200 | [AdminSpawnPointDto](#adminspawnpointdto) |
| 400 | [ErrorResponse](#errorresponse) |
| 404 | [ErrorResponse](#errorresponse) |

### GET /api/v1/admin/shrink-zones

収縮候補地の一覧。非表示の行も入れる

| 状態 | 応答の本文 |
|---|---|
| 200 | [AdminShrinkZoneDto](#adminshrinkzonedto)の配列 |

### POST /api/v1/admin/shrink-zones

収縮候補地を登録し、作った行を返す

本文: [SaveShrinkZoneRequest](#saveshrinkzonerequest)

| 状態 | 応答の本文 |
|---|---|
| 201 | [AdminShrinkZoneDto](#adminshrinkzonedto) |
| 400 | [ErrorResponse](#errorresponse) |

### PUT /api/v1/admin/shrink-zones/{id}

収縮候補地を直し、直した行を返す。非表示と、表示に戻すのもこれで行う

| 引数 | 置く所 | 型 | 必須 | 説明 |
|---|---|---|---|---|
| `id` | パス | 整数 | 必須 | 直す行の識別子。 |

本文: [SaveShrinkZoneRequest](#saveshrinkzonerequest)

| 状態 | 応答の本文 |
|---|---|
| 200 | [AdminShrinkZoneDto](#adminshrinkzonedto) |
| 400 | [ErrorResponse](#errorresponse) |
| 404 | [ErrorResponse](#errorresponse) |

### GET /api/v1/admin/second-shrink-points

第二収縮地点の一覧。非表示の行も入れる

| 状態 | 応答の本文 |
|---|---|
| 200 | [AdminSecondShrinkPointDto](#adminsecondshrinkpointdto)の配列 |

### POST /api/v1/admin/second-shrink-points

第二収縮地点を登録し、作った行を返す

本文: [SaveSecondShrinkPointRequest](#savesecondshrinkpointrequest)

| 状態 | 応答の本文 |
|---|---|
| 201 | [AdminSecondShrinkPointDto](#adminsecondshrinkpointdto) |
| 400 | [ErrorResponse](#errorresponse) |

### PUT /api/v1/admin/second-shrink-points/{id}

第二収縮地点を直し、直した行を返す。非表示と、表示に戻すのもこれで行う

| 引数 | 置く所 | 型 | 必須 | 説明 |
|---|---|---|---|---|
| `id` | パス | 整数 | 必須 | 直す行の識別子。 |

本文: [SaveSecondShrinkPointRequest](#savesecondshrinkpointrequest)

| 状態 | 応答の本文 |
|---|---|
| 200 | [AdminSecondShrinkPointDto](#adminsecondshrinkpointdto) |
| 400 | [ErrorResponse](#errorresponse) |
| 404 | [ErrorResponse](#errorresponse) |

### GET /api/v1/admin/base-points

拠点候補地の一覧。非表示の行も入れる

| 状態 | 応答の本文 |
|---|---|
| 200 | [AdminBasePointDto](#adminbasepointdto)の配列 |

### POST /api/v1/admin/base-points

拠点候補地を登録し、作った行を返す

本文: [SaveBasePointRequest](#savebasepointrequest)

| 状態 | 応答の本文 |
|---|---|
| 201 | [AdminBasePointDto](#adminbasepointdto) |
| 400 | [ErrorResponse](#errorresponse) |

### PUT /api/v1/admin/base-points/{id}

拠点候補地を直し、直した行を返す。非表示と、表示に戻すのもこれで行う

| 引数 | 置く所 | 型 | 必須 | 説明 |
|---|---|---|---|---|
| `id` | パス | 整数 | 必須 | 直す行の識別子。 |

本文: [SaveBasePointRequest](#savebasepointrequest)

| 状態 | 応答の本文 |
|---|---|
| 200 | [AdminBasePointDto](#adminbasepointdto) |
| 400 | [ErrorResponse](#errorresponse) |
| 404 | [ErrorResponse](#errorresponse) |

### GET /api/v1/admin/field-bosses

フィールドボスの一覧。非表示の行も入れる

| 状態 | 応答の本文 |
|---|---|
| 200 | [AdminFieldBossDto](#adminfieldbossdto)の配列 |

### POST /api/v1/admin/field-bosses

フィールドボスを登録し、作った行を返す

本文: [SaveFieldBossRequest](#savefieldbossrequest)

| 状態 | 応答の本文 |
|---|---|
| 201 | [AdminFieldBossDto](#adminfieldbossdto) |
| 400 | [ErrorResponse](#errorresponse) |

### PUT /api/v1/admin/field-bosses/{id}

フィールドボスを直し、直した行を返す。非表示と、表示に戻すのもこれで行う

| 引数 | 置く所 | 型 | 必須 | 説明 |
|---|---|---|---|---|
| `id` | パス | 整数 | 必須 | 直す行の識別子。 |

本文: [SaveFieldBossRequest](#savefieldbossrequest)

| 状態 | 応答の本文 |
|---|---|
| 200 | [AdminFieldBossDto](#adminfieldbossdto) |
| 400 | [ErrorResponse](#errorresponse) |
| 404 | [ErrorResponse](#errorresponse) |

## サービスの間だけで使う API

Gateway は振り分けないので、外からは呼べない。呼ぶ側のサービスが `X-Service-Key` を付ける。

### POST /internal/v1/references/resolve

識別子でマスタを引く。非表示の行も返し、見つからない識別子は抜く(マスタの管理 4.4)

本文: [ResolveReferencesRequest](#resolvereferencesrequest)

| 状態 | 応答の本文 |
|---|---|
| 200 | [ResolvedReferences](#resolvedreferences) |
| 400 | [ErrorResponse](#errorresponse) |

## データの形

### AdminBasePointDto

管理用の拠点候補地。

| 項目 | 型 | null | 説明 |
|---|---|---|---|
| `id` | 整数 | なし | 識別子。 |
| `mapId` | 文字列 | なし | マップの識別子。normal か地変の識別子。 |
| `kind` | 文字列 | なし | 拠点の種類。major は大拠点、minor は小拠点、field_boss は強敵、fixed は固定。 |
| `nameJa` | 文字列 | あり | 日本語の名前。null は名前なし。 |
| `x` | 数 | なし | X 座標(1024 四方の座標空間)。 |
| `y` | 数 | なし | Y 座標(1024 四方の座標空間)。 |
| `isHidden` | 真偽 | なし | 非表示か。 |

### AdminFieldBossDto

管理用のフィールドボス。

| 項目 | 型 | null | 説明 |
|---|---|---|---|
| `id` | 整数 | なし | 識別子。 |
| `nameJa` | 文字列 | なし | 日本語の名前。 |
| `tier` | 文字列 | なし | 分類。normal は通常のフィールドボス、dreadful は恐るべき強敵。 |
| `isHidden` | 真偽 | なし | 非表示か。 |

### AdminSecondShrinkPointDto

管理用の第二収縮地点。

| 項目 | 型 | null | 説明 |
|---|---|---|---|
| `id` | 整数 | なし | 識別子。 |
| `nameJa` | 文字列 | なし | 日本語の名前。 |
| `x` | 数 | なし | X 座標(1024 四方の座標空間)。 |
| `y` | 数 | なし | Y 座標(1024 四方の座標空間)。 |
| `isHidden` | 真偽 | なし | 非表示か。 |

### AdminShrinkZoneDto

管理用の収縮候補地。

| 項目 | 型 | null | 説明 |
|---|---|---|---|
| `id` | 整数 | なし | 識別子。 |
| `nameJa` | 文字列 | なし | 日本語の名前。 |
| `iconPath` | 文字列 | あり | アイコンのパス。null はアイコンなし。 |
| `centerX` | 数 | なし | 中心の X 座標(1024 四方の座標空間)。 |
| `centerY` | 数 | なし | 中心の Y 座標(1024 四方の座標空間)。 |
| `radius` | 数 | なし | 半径(1024 四方の座標空間)。 |
| `isHidden` | 真偽 | なし | 非表示か。 |

### AdminSpawnPointDto

管理用の開始地点。

| 項目 | 型 | null | 説明 |
|---|---|---|---|
| `id` | 整数 | なし | 識別子。 |
| `nameJa` | 文字列 | なし | 日本語の名前。 |
| `x` | 数 | なし | X 座標(1024 四方の座標空間)。 |
| `y` | 数 | なし | Y 座標(1024 四方の座標空間)。 |
| `isHidden` | 真偽 | なし | 非表示か。 |

### BasePointDto

拠点候補地。

| 項目 | 型 | null | 説明 |
|---|---|---|---|
| `id` | 整数 | なし | 識別子。 |
| `mapId` | 文字列 | なし | マップの識別子。normal か地変の識別子。 |
| `kind` | 文字列 | なし | 拠点の種類。major は大拠点、minor は小拠点、field_boss は強敵、fixed は固定。 |
| `nameJa` | 文字列 | あり | 日本語の名前。null は名前なし。 |
| `x` | 数 | なし | X 座標(1024 四方の座標空間)。 |
| `y` | 数 | なし | Y 座標(1024 四方の座標空間)。 |

### BossDto

夜の王。Weaknesses は弱点の属性の並び。

| 項目 | 型 | null | 説明 |
|---|---|---|---|
| `id` | 文字列 | なし | 識別子。例: gladius。 |
| `nameJa` | 文字列 | なし | 日本語の名前。 |
| `nameEn` | 文字列 | あり | 英語の名前。 |
| `imagePath` | 文字列 | あり | 画像のパス。null は画像なし。 |
| `weaknesses` | 文字列の配列 | なし | 弱点の属性。 |
| `isDlc` | 真偽 | なし | ダウンロードコンテンツで足された夜の王か。 |
| `unlockCondition` | 文字列 | あり | 戦えるようになる条件。null は最初から戦える。 |

### ErrorResponse

すべてのエラーの応答の形(API の共通仕様 4.3)。

| 項目 | 型 | null | 説明 |
|---|---|---|---|
| `status` | 整数 | なし | HTTP の状態の数 |
| `error` | 文字列 | なし | HTTP の状態の英語の名前。例: Not Found |
| `message` | 文字列 | なし | 利用者に見せてよい日本語の説明 |
| `timestamp` | 日時 | なし | エラーを返した日時(UTC) |

### FacilityTypeDto

施設の種類(決定の記録 0022)。

| 項目 | 型 | null | 説明 |
|---|---|---|---|
| `id` | 文字列 | なし | 識別子。例: small_fort。 |
| `nameJa` | 文字列 | なし | 日本語の名前。 |
| `baseKind` | 文字列 | なし | 出る拠点候補地の種類。major は大拠点、minor は小拠点。 |
| `hasAttribute` | 真偽 | なし | 属性を持つ施設か。 |

### FieldBossDto

フィールドボス。

| 項目 | 型 | null | 説明 |
|---|---|---|---|
| `id` | 整数 | なし | 識別子。 |
| `nameJa` | 文字列 | なし | 日本語の名前。 |
| `tier` | 文字列 | なし | 分類。normal は通常のフィールドボス、dreadful は恐るべき強敵。 |

### JihenDto

地変。中心は 1024 四方の座標空間の数。

| 項目 | 型 | null | 説明 |
|---|---|---|---|
| `id` | 文字列 | なし | 識別子。例: crater。 |
| `nameJa` | 文字列 | なし | 日本語の名前。 |
| `imagePath` | 文字列 | あり | 地変のマップ画像のパス。null は画像なし。 |
| `area` | 文字列 | なし | 地変が起きる方角。例: north、center、all。 |
| `centerX` | 数 | なし | 中心の X 座標(1024 四方の座標空間)。 |
| `centerY` | 数 | なし | 中心の Y 座標(1024 四方の座標空間)。 |
| `isDlc` | 真偽 | なし | ダウンロードコンテンツで足された地変か。 |
| `unlockCondition` | 文字列 | あり | 起きるようになる条件。null は最初から起きる。 |

### NightBossDto

夜ボス。Day は出る日(1 か 2)。

| 項目 | 型 | null | 説明 |
|---|---|---|---|
| `id` | 整数 | なし | 識別子。 |
| `nameJa` | 文字列 | なし | 日本語の名前。 |
| `day` | 整数 | なし | 出る日。1 か 2。 |

### ResolveReferencesRequest

引きたい識別子。どの配列も省ける。1 つの配列は int ResolveReferencesRequest.MaxIds 件まで。

| 項目 | 型 | 説明 |
|---|---|---|
| `bossIds` | 文字列の配列 | 夜の王の識別子。 |
| `jihenIds` | 文字列の配列 | 地変の識別子。 |
| `spawnPointIds` | 整数の配列 | 開始地点の識別子。 |
| `zoneIds` | 整数の配列 | 収縮候補地の識別子。 |
| `secondShrinkPointIds` | 整数の配列 | 第二収縮地点の識別子。 |
| `nightBossIds` | 整数の配列 | 夜ボスの識別子。 |
| `basePointIds` | 整数の配列 | 拠点候補地の識別子。 |
| `facilityTypeIds` | 文字列の配列 | 施設の種類の識別子。 |
| `fieldBossIds` | 整数の配列 | フィールドボスの識別子。 |

### ResolvedBasePoint

拠点候補地。記録の側で、施設を入れられる種類か、記録のマップの行かを確かめるため、種類とマップを返す。非表示の行も返す。

| 項目 | 型 | null | 説明 |
|---|---|---|---|
| `id` | 整数 | なし | 識別子。 |
| `mapId` | 文字列 | なし | マップの識別子。normal か地変の識別子。 |
| `kind` | 文字列 | なし | 拠点の種類。major、minor、field_boss、fixed のどれか。 |
| `nameJa` | 文字列 | あり | 日本語の名前。null は名前なし。 |
| `isHidden` | 真偽 | なし | 非表示か。 |

### ResolvedBoss

夜の王。

| 項目 | 型 | null | 説明 |
|---|---|---|---|
| `id` | 文字列 | なし | 識別子。 |
| `nameJa` | 文字列 | なし | 日本語の名前。 |

### ResolvedFacilityType

施設の種類。

| 項目 | 型 | null | 説明 |
|---|---|---|---|
| `id` | 文字列 | なし | 識別子。 |
| `nameJa` | 文字列 | なし | 日本語の名前。 |
| `baseKind` | 文字列 | なし | 出る拠点候補地の種類。major か minor。 |
| `hasAttribute` | 真偽 | なし | 属性を持つ施設か。 |

### ResolvedFieldBoss

フィールドボス。記録の側で、非表示のボスを新しい記録に入れないように確かめるため、非表示の行も返す。

| 項目 | 型 | null | 説明 |
|---|---|---|---|
| `id` | 整数 | なし | 識別子。 |
| `nameJa` | 文字列 | なし | 日本語の名前。 |
| `tier` | 文字列 | なし | 分類。normal か dreadful。 |
| `isHidden` | 真偽 | なし | 非表示か。 |

### ResolvedJihen

地変。

| 項目 | 型 | null | 説明 |
|---|---|---|---|
| `id` | 文字列 | なし | 識別子。 |
| `nameJa` | 文字列 | なし | 日本語の名前。 |

### ResolvedNightBoss

夜ボス。Day は出る日(1 か 2)。

| 項目 | 型 | null | 説明 |
|---|---|---|---|
| `id` | 整数 | なし | 識別子。 |
| `nameJa` | 文字列 | なし | 日本語の名前。 |
| `day` | 整数 | なし | 出る日。1 か 2。 |

### ResolvedPoint

開始地点か第二収縮地点。非表示の行も返し、IsHidden で分かるようにする。

| 項目 | 型 | null | 説明 |
|---|---|---|---|
| `id` | 整数 | なし | 識別子。 |
| `nameJa` | 文字列 | なし | 日本語の名前。 |
| `x` | 数 | なし | X 座標(1024 四方の座標空間)。 |
| `y` | 数 | なし | Y 座標(1024 四方の座標空間)。 |
| `isHidden` | 真偽 | なし | 非表示か。 |

### ResolvedReferences

見つかった行だけを持つ。見つからない識別子は抜く。

| 項目 | 型 | null | 説明 |
|---|---|---|---|
| `bosses` | [ResolvedBoss](#resolvedboss)の配列 | なし | 見つかった夜の王。 |
| `jihen` | [ResolvedJihen](#resolvedjihen)の配列 | なし | 見つかった地変。 |
| `spawnPoints` | [ResolvedPoint](#resolvedpoint)の配列 | なし | 見つかった開始地点。 |
| `zones` | [ResolvedZone](#resolvedzone)の配列 | なし | 見つかった収縮候補地。 |
| `secondShrinkPoints` | [ResolvedPoint](#resolvedpoint)の配列 | なし | 見つかった第二収縮地点。 |
| `nightBosses` | [ResolvedNightBoss](#resolvednightboss)の配列 | なし | 見つかった夜ボス。 |
| `basePoints` | [ResolvedBasePoint](#resolvedbasepoint)の配列 | なし | 見つかった拠点候補地。 |
| `facilityTypes` | [ResolvedFacilityType](#resolvedfacilitytype)の配列 | なし | 見つかった施設の種類。 |
| `fieldBosses` | [ResolvedFieldBoss](#resolvedfieldboss)の配列 | なし | 見つかったフィールドボス。 |

### ResolvedZone

収縮候補地。非表示の行も返す。

| 項目 | 型 | null | 説明 |
|---|---|---|---|
| `id` | 整数 | なし | 識別子。 |
| `nameJa` | 文字列 | なし | 日本語の名前。 |
| `centerX` | 数 | なし | 中心の X 座標(1024 四方の座標空間)。 |
| `centerY` | 数 | なし | 中心の Y 座標(1024 四方の座標空間)。 |
| `radius` | 数 | なし | 半径(1024 四方の座標空間)。 |
| `isHidden` | 真偽 | なし | 非表示か。 |

### SaveBasePointRequest

拠点候補地の登録と修正の入力。MapId を省くと通常のマップ。

| 項目 | 型 | 説明 |
|---|---|---|
| `mapId` | 文字列 | マップの識別子。normal か地変の識別子。 |
| `kind` | 文字列 | 拠点の種類。必須。major、minor、field_boss、fixed のどれか。 |
| `nameJa` | 文字列 | 日本語の名前。種類が fixed のときは必須、ほかは任意。前後の空白を除いて 100 文字まで。 |
| `x` | 数 | X 座標。必須。0 以上 1024 以下で、小数は 2 桁まで。 |
| `y` | 数 | Y 座標。必須。0 以上 1024 以下で、小数は 2 桁まで。 |
| `isHidden` | 真偽 | 非表示にするか。省くと、登録では表示中、修正では今のまま。 |

### SaveFieldBossRequest

フィールドボスの登録と修正の入力。

| 項目 | 型 | 説明 |
|---|---|---|
| `nameJa` | 文字列 | 日本語の名前。必須。前後の空白を除いて 100 文字まで。 |
| `tier` | 文字列 | 分類。必須。normal か dreadful。 |
| `isHidden` | 真偽 | 非表示にするか。省くと、登録では表示中、修正では今のまま。 |

### SaveSecondShrinkPointRequest

第二収縮地点の登録と修正の入力。

| 項目 | 型 | 説明 |
|---|---|---|
| `nameJa` | 文字列 | 日本語の名前。必須。前後の空白を除いて 100 文字まで。 |
| `x` | 数 | X 座標。必須。0 以上 1024 以下で、小数は 2 桁まで。 |
| `y` | 数 | Y 座標。必須。0 以上 1024 以下で、小数は 2 桁まで。 |
| `isHidden` | 真偽 | 非表示にするか。省くと、登録では表示中、修正では今のまま。 |

### SaveShrinkZoneRequest

収縮候補地の登録と修正の入力。

| 項目 | 型 | 説明 |
|---|---|---|
| `nameJa` | 文字列 | 日本語の名前。必須。前後の空白を除いて 100 文字まで。 |
| `iconPath` | 文字列 | アイコンのパス。200 文字まで。空なら null にする。 |
| `centerX` | 数 | 中心の X 座標。必須。0 以上 1024 以下で、小数は 2 桁まで。 |
| `centerY` | 数 | 中心の Y 座標。必須。0 以上 1024 以下で、小数は 2 桁まで。 |
| `radius` | 数 | 半径。必須。10 以上 512 以下で、小数は 2 桁まで。 |
| `isHidden` | 真偽 | 非表示にするか。省くと、登録では表示中、修正では今のまま。 |

### SaveSpawnPointRequest

開始地点の登録と修正の入力。IsHidden を省くと、登録では表示中、修正では今のまま。

| 項目 | 型 | 説明 |
|---|---|---|
| `nameJa` | 文字列 | 日本語の名前。必須。前後の空白を除いて 100 文字まで。 |
| `x` | 数 | X 座標。必須。0 以上 1024 以下で、小数は 2 桁まで。 |
| `y` | 数 | Y 座標。必須。0 以上 1024 以下で、小数は 2 桁まで。 |
| `isHidden` | 真偽 | 非表示にするか。省くと、登録では表示中、修正では今のまま。 |

### SecondShrinkPointDto

第二収縮地点。

| 項目 | 型 | null | 説明 |
|---|---|---|---|
| `id` | 整数 | なし | 識別子。 |
| `nameJa` | 文字列 | なし | 日本語の名前。 |
| `x` | 数 | なし | X 座標(1024 四方の座標空間)。 |
| `y` | 数 | なし | Y 座標(1024 四方の座標空間)。 |

### ShrinkZoneDto

収縮候補地。

| 項目 | 型 | null | 説明 |
|---|---|---|---|
| `id` | 整数 | なし | 識別子。 |
| `nameJa` | 文字列 | なし | 日本語の名前。 |
| `iconPath` | 文字列 | あり | アイコンのパス。null はアイコンなし。 |
| `centerX` | 数 | なし | 中心の X 座標(1024 四方の座標空間)。 |
| `centerY` | 数 | なし | 中心の Y 座標(1024 四方の座標空間)。 |
| `radius` | 数 | なし | 半径(1024 四方の座標空間)。 |

### SpawnPointDto

開始地点。

| 項目 | 型 | null | 説明 |
|---|---|---|---|
| `id` | 整数 | なし | 識別子。 |
| `nameJa` | 文字列 | なし | 日本語の名前。 |
| `x` | 数 | なし | X 座標(1024 四方の座標空間)。 |
| `y` | 数 | なし | Y 座標(1024 四方の座標空間)。 |
