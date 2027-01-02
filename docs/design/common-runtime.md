# 共通設計: 実行環境

## 1. 目的

手元で一式を起動する手順と、ビルドやテストを走らせる手順を、Docker の中で完結させる。
ホストに .NET の SDK と Node を入れなくても開発できるようにする。

## 2. 範囲

やること:

- compose のサービスと、ポート、環境変数
- ビルドとテストを走らせる道具のコンテナ
- よく使うコマンド
- 仕様書のサイトの起動

やらないこと:

- 本番の配置と CI。[CI/CD と AWS への配置](common-delivery.md) に書く

## 3. 画面

なし。

## 4. API

なし。

## 5. データ

### 5.1 compose のサービス

| サービス | イメージ | ポート | 役目 |
|---|---|---|---|
| `frontend` | `frontend/Dockerfile` | 3000 を外に出す | 画面 |
| `gateway` | `gateway/Dockerfile` | 8080 を外に出す | 入口 |
| `master-service` | `backend/master/Dockerfile` | 8081 をコンテナの間だけに出す | マスタの取得と管理 |
| `record-service` | `backend/record/Dockerfile` | 8082 をコンテナの間だけに出す | プレイ記録とパターン検索 |
| `relic-service` | `backend/relic/Dockerfile` | 8083 をコンテナの間だけに出す | 遺物の効果のマスタ |
| `db` | `postgres:16` | 5432 を外に出す | データベース。サービスごとのデータベースを持つ |
| `backend-sdk` | `mcr.microsoft.com/dotnet/sdk:10.0` | なし | ビルド、テスト、`dotnet ef` を走らせる道具。`tools` のプロファイル |
| `frontend-dev` | `node:24-alpine` | なし | 型検査、lint、テストを走らせる道具。`tools` のプロファイル |
| `e2e` | `mcr.microsoft.com/playwright` | なし | 起動した一式に対して、ブラウザで画面のテスト(Playwright)を走らせる道具。`tools` のプロファイル |

- 3 つのサービスは `db` の稼働の確認が通ってから起動する。`record-service` は、さらに `master-service` の稼働の確認(`/health`)を待つ。`gateway` は 3 つのサービスの稼働の確認を待つ。
- 3 つのサービスの Dockerfile は、ビルドの文脈を `backend/` にする。共通の部品(`backend/shared/`)を使うためである。
- `db` は、初めて起動したとき(ボリュームが空のとき)に `db/init/` の手順を走らせ、サービスごとのデータベースと利用者を作る(データベースの共通仕様 5.1)。
- `backend-sdk` と `frontend-dev` は、ソースのディレクトリをコンテナに渡し、NuGet の置き場と `node_modules` を名前付きのボリュームに持つ。2 回目からの取得を速くし、ホストの `node_modules` と分けるためである。
- `frontend` のイメージ、`frontend-dev`、CI の Node は、同じ版にそろえる(決定の記録 [0025](../decisions/0025-node-24.md))。
- `backend-sdk` は `db` の稼働の確認を待って起動し、テスト用のデータベースへの接続文字列(`ConnectionStrings__Test`)を受け取る。
- `e2e` は `e2e/` のディレクトリをコンテナに渡し、`node_modules` を名前付きのボリュームに持つ。イメージの版と `@playwright/test` の版はそろえる。ブラウザの入ったイメージと、テストの道具の版が食い違うと動かないためである。
- `e2e` はホストのネットワークで動かし、`http://localhost:3000` の画面を開く。画面はブラウザから `http://localhost:8080` の Gateway を呼ぶので、compose のネットワークの名前(`frontend`)で開くと、API が届かない。
- `e2e` は一式を起動しない。先に `docker compose up --build` で一式を起動しておく。
- `e2e` のテストで記録を保存するときは、備考に「e2e のテスト」と書く。記録は消さない決まりなので、手元のデータベースに残った記録を、テストのものだと見分けられるようにするためである。
- `db` の 5432 番を外に出すのは、手元で中身を見るためである。公開する環境では出さない。

### 5.2 環境変数

`.env` に書き、Git に入れない。
`.env.example` に名前だけを書いてコミットする。

| 名前 | 使う所 |
|---|---|
| `ADMIN_KEY` | Gateway。管理用の鍵。16 文字以上 |
| `SERVICE_KEY` | Gateway、3 つのサービス |
| `DB_USER`、`DB_PASSWORD` | db の管理者。`db/init/` の手順と、テスト用のデータベースの作り直しに使う。サービスは使わない |
| `MASTER_DB_PASSWORD` | db の `nightreign_master` の利用者、`master-service` |
| `RECORD_DB_PASSWORD` | db の `nightreign_record` の利用者、`record-service` |
| `RELIC_DB_PASSWORD` | db の `nightreign_relic` の利用者、`relic-service` |
| `CORS_ORIGINS` | Gateway。省いたら `http://localhost:3000` |

### 5.3 よく使うコマンド

```bash
# 一式の起動
docker compose up --build

# バックエンドの 3 つのサービスのビルドとテスト
docker compose run --rm backend-sdk dotnet build
docker compose run --rm backend-sdk dotnet test

# マイグレーションを足す
# dotnet-ef は backend/.config/dotnet-tools.json で版を固定している。コンテナは毎回新しいので、先に復元する
docker compose run --rm backend-sdk sh -c "dotnet tool restore && dotnet ef migrations add <名前> --project <サービス>/NightreignTools.<サービス>.Infrastructure --output-dir Persistence/Migrations"

# 画面の検査とテスト
docker compose run --rm frontend-dev npx tsc --noEmit
docker compose run --rm frontend-dev npm run lint
docker compose run --rm frontend-dev npm run test

# 画面のテスト(Playwright)。先に一式を起動しておく
docker compose run --rm e2e

# データベースを作り直す(データが消える)
docker compose down -v

# 仕様書のサイト
docker compose -f docs-site/compose.yaml up -d
```

`tools` のプロファイルのサービスは `docker compose run` で呼ぶと起動するので、`--profile` は要らない。

### 5.4 URL

| URL | 用途 |
|---|---|
| <http://localhost:3000> | 画面 |
| <http://localhost:8080> | Gateway |
| <http://localhost:8000> | 仕様書のサイト |

各サービスの OpenAPI の文書は、Gateway を通さないと見られない。
開発の環境でだけ `docker compose exec master-service curl -H "X-Service-Key: ..." localhost:8081/openapi/v1.json` のように、コンテナの中から確かめる。

## 6. サービスの間のやり取り

「API の共通仕様」6 章に書く。

## 7. 受け入れ条件

| 識別子 | 条件 |
|---|---|
| `AC-RT-01` | `.env` を用意して `docker compose up --build` を実行すると、6 つのサービス(画面、Gateway、3 つのサービス、db)が起動し、<http://localhost:3000> に画面が出る |
| `AC-RT-02` | ホストから <http://localhost:8081>、8082、8083 につなぐと、つながらない |
| `AC-RT-03` | `docker compose run --rm backend-sdk dotnet test` が、ホストに .NET の SDK がなくても走る |
| `AC-RT-04` | `docker compose run --rm frontend-dev npm run test` が、ホストに Node がなくても走る |
| `AC-RT-05` | `.env.example` があり、5.2 の名前がすべて書かれていて、値が空である |
| `AC-RT-06` | 一式を起動した後に `docker compose run --rm e2e` を実行すると、ホストに Node とブラウザがなくても、画面のテストが走る |

## 8. 未決事項

- **CI と本番の配置**: [CI/CD と AWS への配置](common-delivery.md) で決める。本番の公開の時期は利用者が決める。
