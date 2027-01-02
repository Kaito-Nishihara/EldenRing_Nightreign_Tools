# アーキテクチャ図

サービスの構成と通信の向き、記録を保存するときの流れを絵にしたものである。
[要件定義](requirements.md) の 7 章をもとにしている。
図と要件定義が食い違ったら、要件定義が正しい。

## サービスと通信の向き

画面は Gateway だけを呼び、各サービスは自分のデータベースだけに触れ、サービスの間の呼び出しは record から master への一方向だけであることを読み取ってほしい。

<figure class="figure">
  <svg viewBox="0 0 760 490" role="img" aria-label="ブラウザが frontend から画面を取り、gateway の API を呼ぶ。gateway は master-service、record-service、relic-service に振り分け、各サービスは自分のデータベースだけを読み書きする。record-service だけが master-service を呼ぶ">
    <rect class="s-tile" x="10" y="200" width="112" height="100" rx="12"/>
    <text class="on-light" x="66" y="246" text-anchor="middle">ブラウザ</text>
    <text class="on-sub" font-size="13" x="66" y="270" text-anchor="middle">スマホ、PC</text>
    <rect class="s-tile" x="190" y="15" width="150" height="120" rx="12"/>
    <image data-icon="tech/nextjs" x="249" y="25" width="32" height="32"/>
    <text class="on-light name" x="265" y="78" text-anchor="middle">frontend</text>
    <text class="on-sub" font-size="13" x="265" y="99" text-anchor="middle">Next.js :3000</text>
    <text class="on-sub" font-size="13" x="265" y="119" text-anchor="middle">画面、ビルドの計算</text>
    <rect class="s-deep" x="190" y="195" width="150" height="110" rx="12"/>
    <text class="on-deep" x="265" y="229" text-anchor="middle">gateway</text>
    <text class="on-deep" font-size="13" x="265" y="252" text-anchor="middle">YARP :8080</text>
    <text class="on-deep" font-size="13" x="265" y="272" text-anchor="middle">CORS、管理用の鍵、</text>
    <text class="on-deep" font-size="13" x="265" y="290" text-anchor="middle">振り分け</text>
    <rect class="s-tile" x="415" y="15" width="160" height="120" rx="12"/>
    <image data-icon="tech/dotnet" x="479" y="25" width="32" height="32"/>
    <text class="on-light name" x="495" y="78" text-anchor="middle">master-service</text>
    <text class="on-sub" font-size="13" x="495" y="99" text-anchor="middle">:8081</text>
    <text class="on-sub" font-size="13" x="495" y="119" text-anchor="middle">マスタの取得と管理</text>
    <rect class="s-tile" x="415" y="190" width="160" height="120" rx="12"/>
    <image data-icon="tech/dotnet" x="479" y="200" width="32" height="32"/>
    <text class="on-light name" x="495" y="253" text-anchor="middle">record-service</text>
    <text class="on-sub" font-size="13" x="495" y="274" text-anchor="middle">:8082</text>
    <text class="on-sub" font-size="13" x="495" y="294" text-anchor="middle">記録、パターン検索</text>
    <rect class="s-tile" x="415" y="355" width="160" height="120" rx="12"/>
    <image data-icon="tech/dotnet" x="479" y="365" width="32" height="32"/>
    <text class="on-light name" x="495" y="418" text-anchor="middle">relic-service</text>
    <text class="on-sub" font-size="13" x="495" y="439" text-anchor="middle">:8083</text>
    <text class="on-sub" font-size="13" x="495" y="459" text-anchor="middle">遺物の効果のマスタ</text>
    <rect class="s-zone" x="612" y="15" width="140" height="460" rx="12"/>
    <rect class="s-1" x="620" y="52" width="124" height="46" rx="8"/>
    <text class="on-light" font-size="12" x="682" y="79" text-anchor="middle">nightreign_master</text>
    <image data-icon="tech/postgresql" x="666" y="116" width="32" height="32"/>
    <text class="on-light name" x="682" y="170" text-anchor="middle">db</text>
    <text class="on-sub" font-size="13" x="682" y="190" text-anchor="middle">PostgreSQL 16</text>
    <rect class="s-1" x="620" y="227" width="124" height="46" rx="8"/>
    <text class="on-light" font-size="12" x="682" y="254" text-anchor="middle">nightreign_record</text>
    <rect class="s-1" x="620" y="392" width="124" height="46" rx="8"/>
    <text class="on-light" font-size="12" x="682" y="419" text-anchor="middle">nightreign_relic</text>
    <path class="s-line" d="M66 200V75H181"/><path class="s-arrow" d="M190 75l-12-6v12z"/>
    <text class="on-sub" font-size="13" x="120" y="64" text-anchor="middle">画面を取る</text>
    <path class="s-line" d="M122 250H181"/><path class="s-arrow" d="M190 250l-12-6v12z"/>
    <text class="on-sub" font-size="13" x="154" y="238" text-anchor="middle">/api/v1</text>
    <path class="s-line" d="M340 250H406"/><path class="s-arrow" d="M415 250l-12-6v12z"/>
    <path class="s-line" d="M376 250V75H406"/><path class="s-arrow" d="M415 75l-12-6v12z"/>
    <path class="s-line" d="M376 250V415H406"/><path class="s-arrow" d="M415 415l-12-6v12z"/>
    <text class="on-sub" font-size="13" x="366" y="345" text-anchor="end">X-Service-Key を付ける</text>
    <path class="s-line dash" d="M495 190V144"/><path class="s-arrow" d="M495 135l-6 12h12z"/>
    <text class="on-sub" font-size="13" x="485" y="167" text-anchor="end">参照の確かめ</text>
    <path class="s-line" d="M575 75H611"/><path class="s-arrow" d="M620 75l-12-6v12z"/>
    <path class="s-line" d="M575 250H611"/><path class="s-arrow" d="M620 250l-12-6v12z"/>
    <path class="s-line" d="M575 415H611"/><path class="s-arrow" d="M620 415l-12-6v12z"/>
  </svg>
  <figcaption>実線は利用者の要求が通る道、点線はサービスの間の呼び出し。ブラウザの外はすべて Docker Compose のコンテナで動く</figcaption>
</figure>

Gateway は、パスで振り分け先を決める。

| パス | 振り分け先 |
|---|---|
| `/api/v1/patterns`、`/api/v1/play-records` | record-service |
| `/api/v1/relic-effects` | relic-service |
| `/api/v1/admin` | master-service。`X-Admin-Key` が合わない要求は、Gateway が 401 で拒む |
| `/api/v1` のそのほか | master-service |

3 つのサービスのポートは、コンテナの間だけに公開する。

## 記録を保存するときの流れ

record-service が master-service に参照を確かめてから保存し、答えがなければ何も保存しないことを読み取ってほしい。

<figure class="figure">
  <svg viewBox="0 0 760 440" role="img" aria-label="画面が gateway を通して record-service に記録を送る。record-service は入力を確かめ、master-service に参照を問い合わせ、答えを確かめてから db に保存し、201 を返す">
    <path class="s-line dash" d="M75 46V430M227 46V430M380 46V430M533 46V272M685 46V430"/>
    <rect class="s-tile" x="10" y="10" width="130" height="36" rx="8"/>
    <text class="on-light name" x="75" y="33" text-anchor="middle">画面</text>
    <rect class="s-tile" x="162" y="10" width="130" height="36" rx="8"/>
    <text class="on-light name" x="227" y="33" text-anchor="middle">gateway</text>
    <rect class="s-deep" x="315" y="10" width="130" height="36" rx="8"/>
    <text class="on-deep name" x="380" y="33" text-anchor="middle">record-service</text>
    <rect class="s-tile" x="468" y="10" width="130" height="36" rx="8"/>
    <text class="on-light name" x="533" y="33" text-anchor="middle">master-service</text>
    <rect class="s-tile" x="620" y="10" width="130" height="36" rx="8"/>
    <text class="on-light name" x="685" y="33" text-anchor="middle">db</text>
    <path class="s-line" d="M75 90H218"/><path class="s-arrow" d="M227 90l-12-6v12z"/>
    <text class="on-sub" font-size="13" x="151" y="80" text-anchor="middle">1. 記録を送る</text>
    <path class="s-line" d="M227 120H371"/><path class="s-arrow" d="M380 120l-12-6v12z"/>
    <text class="on-sub" font-size="13" x="303" y="110" text-anchor="middle">2. 鍵を付けて渡す</text>
    <rect class="s-1" x="295" y="138" width="170" height="48" rx="8"/>
    <text class="on-light" font-size="13" x="380" y="158" text-anchor="middle">3. 形と規則を確かめる</text>
    <text class="on-sub" font-size="13" x="380" y="176" text-anchor="middle">だめなら 400</text>
    <path class="s-line" d="M380 222H524"/><path class="s-arrow" d="M533 222l-12-6v12z"/>
    <text class="on-sub" font-size="13" x="456" y="212" text-anchor="middle">4. 参照を問い合わせる</text>
    <path class="s-line dash" d="M533 260H389"/><path class="s-arrow" d="M380 260l12-6v12z"/>
    <text class="on-sub" font-size="13" x="456" y="250" text-anchor="middle">5. 見つかった行</text>
    <rect class="s-1" x="295" y="280" width="170" height="48" rx="8"/>
    <text class="on-light" font-size="13" x="380" y="300" text-anchor="middle">6. 参照を確かめる</text>
    <text class="on-sub" font-size="13" x="380" y="318" text-anchor="middle">ない 404、非表示 400</text>
    <path class="s-line" d="M380 368H676"/><path class="s-arrow" d="M685 368l-12-6v12z"/>
    <text class="on-sub" font-size="13" x="533" y="358" text-anchor="middle">7. 1 つのトランザクションで保存</text>
    <path class="s-line dash" d="M380 410H236"/><path class="s-arrow" d="M227 410l12-6v12z"/>
    <path class="s-line dash" d="M227 410H84"/><path class="s-arrow" d="M75 410l12-6v12z"/>
    <text class="on-sub" font-size="13" x="303" y="400" text-anchor="middle">8. 201 を返す</text>
  </svg>
  <figcaption>3 と 6 で誤りが見つかったとき、5 の応答がないときは、そこで止めて何も保存しない</figcaption>
</figure>

- **1 の要求**: `POST /api/v1/play-records`
- **4 の要求**: `POST /internal/v1/references/resolve`。応答がなければ、record-service は 503 を返す。
- **7 で保存するもの**: 記録、収縮先、拠点の施設、強敵のフィールドボス。

誤りの種類と文言は、[プレイ記録](design/play-record.md) の 4 章にある。

## 使う技術

| 役割 | 採用 | 決定の記録 |
|---|---|---|
| 画面 | Next.js 15、React 19、TypeScript、Tailwind CSS 4、react-konva | なし |
| 入口 | ASP.NET Core 10(Minimal API)、YARP | [0002](decisions/0002-keep-gateway-separate.md) |
| 管理者の確かめ | Gateway で `X-Admin-Key` を環境変数と比べる | [0009](decisions/0009-admin-key.md) |
| バックエンド | ASP.NET Core 10(Minimal API)、C# の 3 つのサービス | [0001](decisions/0001-dotnet-backend.md)、[0012](decisions/0012-split-services-by-feature.md) |
| サービスの中の分け方 | クリーンアーキテクチャ(Domain、Application、Infrastructure、Api) | [0011](decisions/0011-clean-architecture.md) |
| データアクセス | EF Core(Npgsql) | [0007](decisions/0007-ef-core.md) |
| テーブルの変更 | EF Core Migrations | [0003](decisions/0003-ef-core-migrations.md) |
| データベース | PostgreSQL 16 の 1 台に、サービスごとのデータベース。スキーマ `game` | [0012](decisions/0012-split-services-by-feature.md) |
| テスト | xUnit、Vitest | なし |
