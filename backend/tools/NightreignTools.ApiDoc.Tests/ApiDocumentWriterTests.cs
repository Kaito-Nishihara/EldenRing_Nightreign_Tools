using System.Text.Json.Nodes;

namespace NightreignTools.ApiDoc.Tests;

/// <summary>
/// OpenAPI の説明と、そこから作る API の仕様書の中身(API の共通仕様 4.7)。
/// </summary>
public class ApiDocumentWriterTests
{
    private static Task<JsonNode> LoadAsync(string service) =>
        ServiceApi.All.Single(api => api.Service == service).LoadOpenApiAsync();

    [Theory]
    [InlineData("master")]
    [InlineData("record")]
    [InlineData("relic")]
    public async Task AC_API_12_エンドポイントと引数と入出力の項目のすべてに説明がある(string service)
    {
        var document = ApiDocumentWriter.Write(service, await LoadAsync(service));
        var lines = document.Split('\n');

        // 説明は、見出しの 2 行下と、項目と引数の行の最後のセルに出る
        var headings = lines.Index().Where(line => line.Item.StartsWith("### ") && lines[line.Index + 2].Length == 0).Select(line => line.Item);
        var rows = lines.Where(line => line.StartsWith("| `") && line.EndsWith("|  |"));

        Assert.Empty(headings.Concat(rows));
    }

    [Fact]
    public async Task AC_API_13_masterの仕様書に引数とデータの形の項目が型と説明付きで載る()
    {
        var document = ApiDocumentWriter.Write("master", await LoadAsync("master"));

        Assert.Contains("| `mapId` | クエリ | 文字列 |  | マップの識別子。normal か地変の識別子。省くと normal。 |", Section(document, "### GET /api/v1/base-points"));
        Assert.Contains("| `kind` | 文字列 | なし | 拠点の種類。major は大拠点、minor は小拠点、field_boss は強敵、fixed は固定。 |", Section(document, "### BasePointDto"));
    }

    [Fact]
    public async Task 管理用とサービスの間のAPIはプレイヤー向けと別の節に載る()
    {
        var document = ApiDocumentWriter.Write("master", await LoadAsync("master"));

        Assert.Contains("### GET /api/v1/bosses\n", Section(document, "## プレイヤー向けの API", "\n## "));
        Assert.Contains("### PUT /api/v1/admin/spawn-points/{id}\n", Section(document, "## 管理用の API", "\n## "));
        Assert.Contains("### POST /internal/v1/references/resolve\n", Section(document, "## サービスの間だけで使う API", "\n## "));
    }

    [Fact]
    public async Task クエリの名前は小文字で始める()
    {
        var document = ApiDocumentWriter.Write("record", await LoadAsync("record"));

        Assert.Contains("| `bossId` | クエリ | 文字列 | 必須 |", Section(document, "### GET /api/v1/patterns"));
    }

    /// <summary>
    /// 見出しから次の見出しの前までを返す。
    /// </summary>
    /// <param name="document">書き出した仕様書。</param>
    /// <param name="heading">探す見出し。見つからなければテストを落とす。</param>
    /// <param name="next">次の見出しの始まり。</param>
    /// <returns>見出しから、次の見出しの前までの文字。</returns>
    private static string Section(string document, string heading, string next = "\n### ")
    {
        var start = document.IndexOf(heading + "\n", StringComparison.Ordinal);
        Assert.True(start >= 0, $"{heading} がない");
        var end = document.IndexOf(next, start + heading.Length, StringComparison.Ordinal);
        return end < 0 ? document[start..] : document[start..end];
    }
}
