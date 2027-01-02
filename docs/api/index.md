# API の仕様書

画面や道具から API を呼ぶときに、どのパスを、どの形で呼び、何が返るかを調べるためのページである。
サービスごとのページは、各サービスの OpenAPI から作った生成物である(決定の記録 [0024](../decisions/0024-api-doc-from-openapi.md))。

## サービスを選ぶ

| ページ | 調べられること |
|---|---|
| [master-service](master.md) | 夜の王、地変、座標などのマスタの取得。管理用の登録と修正 |
| [record-service](record.md) | プレイ記録の保存、パターン検索 |
| [relic-service](relic.md) | 遺物の効果の取得 |

## 呼び方

どの API も、Gateway(手元では `http://localhost:8080`)に送る。
Gateway がパスを見て、受け持ちのサービスへ渡す。

```bash
curl "http://localhost:8080/api/v1/base-points?mapId=normal"
```

- **管理用の API**: `/api/v1/admin` の下は、見出し `X-Admin-Key` に管理用の鍵を付ける。
- **サービスの間だけで使う API**: `/internal/v1` の下は、Gateway に送っても 404 が返る。
- **名前の書き方**: JSON の項目もクエリも camelCase で書く。

## どの API にも共通の応答

サービスごとのページの表には、その API に固有の状態だけを載せている。
次の状態は、どの API でも返ることがある。

| 状態 | 起きる時 |
|---|---|
| 400 | 入力の形が誤っている |
| 500 | 想定していない誤り |
| 502、504 | Gateway がサービスにつなげなかった |

誤りの本文の形は、[API の共通仕様](../design/common-api.md) の 4.3 にある。

## ここに載せていないこと

入力の組み合わせの規則と、誤りの文言の例は、機能の仕様書にある。

- [マスタの管理](../design/master-admin.md)
- [プレイ記録](../design/play-record.md)
- [パターン検索](../design/pattern-search.md)
- [ビルドシミュレーター](../design/build-simulator.md)
