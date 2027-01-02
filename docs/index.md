# 収縮パターン帳 仕様書

エルデンリング ナイトレインの収縮(夜の雨)の場所を記録し、同じ条件の過去のパターンを見るアプリの仕様書である。
このサイトは、リポジトリの `docs/` にある Markdown をそのまま表示している。

## 文書の一覧

| 文書 | 内容 |
|---|---|
| [要件定義](requirements.md) | 何を作るか、何を作らないか。ゲームの前提、機能の要点、技術構成、データモデル、API、段階、未決事項 |
| [アーキテクチャ図](architecture.md) | サービスの構成と通信の向き、記録を保存するときの流れを絵にしたもの |
| [共通設計: API の共通仕様](design/common-api.md) | パス、JSON、座標と日時、エラーの形と状態、入力の検証、Gateway とバックエンドの間の決まり |
| [共通設計: データベースの共通仕様](design/common-database.md) | スキーマと名前、型、行の消し方、EF Core Migrations、マスタの初期データ、テーブルの関係 |
| [共通設計: サービスの共通構成](design/common-service.md) | 3 つのサービスの分け方、クリーンアーキテクチャの層、サービスの間の呼び出し、例外の変換、設定と秘密の値、ログ、テストの方針 |
| [共通設計: 画面の共通仕様](design/common-frontend.md) | エルデンリングに寄せた色、書体、飾り枠、部品、マップの描き方、状態の表し方、API のエラー、アクセシビリティ |
| [共通設計: 実行環境](design/common-runtime.md) | compose のサービス、道具のコンテナ、環境変数、よく使うコマンド |
| [共通設計: CI/CD と AWS への配置](design/common-delivery.md) | AWS の上の配置、環境、PR とマージとリリースのパイプライン、データベースの更新、テストの計画 |
| [CI/CD の流れ](deploy.html) | パイプライン、AWS の構成、データベースの更新、テストの計画を絵にしたもの |
| [画面設計: 画面の一覧と遷移](design/screens.md) | 画面の一覧とパス、URL に残すもの、遷移、各画面の骨組み |
| [画面一覧](screens/index.md) | 画面ごとのページ。見た目の試作と、対応する設計へのリンク |
| [機能設計: パターン検索](design/pattern-search.md) | 条件の選び方、パターンのまとめ方と並び順、カードとマップ、検索の API |
| [機能設計: プレイ記録](design/play-record.md) | スロットと夜ボスの入力、下書き、保存の API と検証、記録のテーブル |
| [機能設計: マスタの管理](design/master-admin.md) | 管理用の鍵、座標とフィールドボスの登録と修正と非表示、マスタの取得の API、参照を解決する内部の API |
| [機能設計: ビルドシミュレーター](design/build-simulator.md) | 効果の枠、合計の出し方と表示の桁、効果のマスタの API |
| [API の仕様書](api/index.md) | 呼び方と、どの API にも共通の応答。サービスごとのページへのリンク |
| [API の仕様書: master-service](api/master.md) | master-service の API のパス、引数、入出力の項目。OpenAPI から作った生成物 |
| [API の仕様書: record-service](api/record.md) | record-service の API のパス、引数、入出力の項目。OpenAPI から作った生成物 |
| [API の仕様書: relic-service](api/relic.md) | relic-service の API のパス、引数、入出力の項目。OpenAPI から作った生成物 |
| [テーブルの定義書: master-service](database/master.md) | master-service のテーブル、列、キー、索引、制約。エンティティから作った生成物 |
| [テーブルの定義書: record-service](database/record.md) | record-service のテーブル、列、キー、索引、制約。エンティティから作った生成物 |
| [テーブルの定義書: relic-service](database/relic.md) | relic-service のテーブル、列、キー、索引、制約。エンティティから作った生成物 |
| [決定の記録 0001](decisions/0001-dotnet-backend.md) | バックエンドを ASP.NET Core と C# で作り直す |
| [決定の記録 0002](decisions/0002-keep-gateway-separate.md) | Gateway とバックエンドを 1 つにまとめない |
| [決定の記録 0003](decisions/0003-ef-core-migrations.md) | テーブルの変更を EF Core Migrations で管理する |
| [決定の記録 0004](decisions/0004-pixel-coordinates.md) | マップの座標をマップ画像の px で持つ |
| [決定の記録 0005](decisions/0005-keep-play-records.md) | プレイの記録を消さない |
| [決定の記録 0006](decisions/0006-build-calc-in-browser.md) | ビルドシミュレーターの計算をブラウザで行う |
| [決定の記録 0007](decisions/0007-ef-core.md) | データベースのアクセスに EF Core を使う |
| [決定の記録 0008](decisions/0008-second-shrink-by-point.md) | 第 2 次収縮を第二収縮地点で記録する |
| [決定の記録 0009](decisions/0009-admin-key.md) | 管理者を Gateway で管理用の鍵により確かめる |
| [決定の記録 0010](decisions/0010-night-boss-in-record.md) | 記録に夜ボスを持たせ、拠点の種類を持たせない |
| [決定の記録 0011](decisions/0011-clean-architecture.md) | サービスの中をクリーンアーキテクチャで分ける |
| [決定の記録 0012](decisions/0012-split-services-by-feature.md) | バックエンドを機能ごとに 3 つのサービスに分ける |
| [決定の記録 0013](decisions/0013-hide-masters-instead-of-delete.md) | マスタを消さずに非表示にする |
| [決定の記録 0014](decisions/0014-deploy-to-aws-ecs.md) | AWS の ECS on Fargate に配置し、GitHub Actions で配る |
| [決定の記録 0015](decisions/0015-migrate-before-deploy.md) | ステージングと本番では、配置の前にマイグレーションを適用する |
| [決定の記録 0016](decisions/0016-publish-game-images.md) | ゲームの画像を公開の場で使う |
| [決定の記録 0017](decisions/0017-schema-doc-from-entities.md) | テーブルの定義書をエンティティから作る |
| [決定の記録 0018](decisions/0018-base-point-kinds.md) | 拠点候補地を大拠点、小拠点、強敵に分ける |
| [決定の記録 0019](decisions/0019-field-boss-names.md) | フィールドボスの名前を場所と結び付けずに持つ |
| [決定の記録 0020](decisions/0020-fontsource.md) | 書体を @fontsource のパッケージから配る |
| [決定の記録 0021](decisions/0021-fixed-base-points.md) | 毎回同じ場所にある拠点を、拠点候補地の種類「固定」として持つ |
| [決定の記録 0022](decisions/0022-record-base-facilities.md) | 記録に、拠点候補地ごとの施設の種類と属性を持たせる |
| [決定の記録 0023](decisions/0023-record-field-bosses.md) | 記録に、強敵の場所ごとに出たフィールドボスを持つ |
| [決定の記録 0024](decisions/0024-api-doc-from-openapi.md) | API の仕様書を OpenAPI から作る |
| [決定の記録 0025](decisions/0025-node-24.md) | 画面の Node を 24 にする |

仕様に迷ったときは、要件定義を正本とする。
図や試作と要件定義が食い違っていたら、要件定義が正しい。

## 文書を足すとき

1. `docs/` の下に Markdown のファイルを作る。
2. `docs-site/mkdocs.yml` の `nav` に 1 行足す。
3. この一覧に 1 行足す。

設計の文書は `docs/design/`、決めたことの記録は `docs/decisions/`、画面の試作は `docs/mockups/` に置く。
書き方の決まりは `.claude/rules/spec-authoring.md` と `.claude/rules/writing-style.md` にある。

## 見るには

```bash
docker compose -f docs-site/compose.yaml up -d
```

ブラウザで <http://localhost:8000> を開く。
Markdown を保存すると、表示が自動で更新される。
