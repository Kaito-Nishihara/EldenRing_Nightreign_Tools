using System.Text;
using System.Text.Json;
using System.Text.Json.Nodes;

namespace NightreignTools.ApiDoc;

/// <summary>
/// 1 つのサービスの OpenAPI の文書から、API の仕様書の Markdown を作る(API の共通仕様 4.7)。
/// 同じ文書からは、いつも同じ文字列を作る。CI で作り直して比べるためである。
/// </summary>
internal static class ApiDocumentWriter
{
    private const string SchemaPrefix = "#/components/schemas/";

    private static readonly string[] Methods = ["get", "post", "put", "patch", "delete"];

    /// <summary>
    /// 節の分け方。この順に並べる。パスは、接頭辞がいちばん長く合う節に入れる。
    /// </summary>
    private static readonly (string Prefix, string Title, string Note)[] Sections =
    [
        ("/", "プレイヤー向けの API", "必要な役割はない。"),
        ("/api/v1/admin/", "管理用の API", "Gateway が `X-Admin-Key` を確かめる。合わないと 401、同じ IP から 1 分に 60 回を超えると 429 を Gateway が返す。"),
        ("/internal/", "サービスの間だけで使う API", "Gateway は振り分けないので、外からは呼べない。呼ぶ側のサービスが `X-Service-Key` を付ける。"),
    ];

    private sealed record Operation(string Method, string Path, JsonNode Node);

    public static string Write(string service, JsonNode openApi)
    {
        var operations = openApi["paths"]!.AsObject()
            .SelectMany(path => Methods
                .Where(method => path.Value![method] is not null)
                .Select(method => new Operation(method.ToUpperInvariant(), path.Key, path.Value![method]!)))
            .ToList();
        var schemas = openApi["components"]?["schemas"]?.AsObject() ?? [];
        var inputs = InputSchemas(operations, schemas);

        var builder = new StringBuilder();
        builder.AppendLine($"# API の仕様書: {service}-service");
        builder.AppendLine();
        builder.AppendLine("このファイルは `backend/tools/NightreignTools.ApiDoc` が OpenAPI から作った生成物である。");
        builder.AppendLine("手で直さない。説明を変えるときは、エンドポイントの `WithSummary` か DTO の `<param>` を直して作り直す([API の共通仕様](../design/common-api.md) 4.7)。");

        foreach (var (prefix, title, note) in Sections)
        {
            var members = operations.Where(operation => SectionOf(operation) == prefix).ToList();
            if (members.Count > 0)
            {
                WriteSection(builder, title, note, members);
            }
        }

        builder.AppendLine();
        builder.AppendLine("## データの形");
        foreach (var (name, schema) in schemas.OrderBy(schema => schema.Key, StringComparer.Ordinal))
        {
            WriteSchema(builder, name, schema!, schemas, inputs.Contains(name));
        }

        return builder.ToString().ReplaceLineEndings("\n");
    }

    private static string SectionOf(Operation operation) =>
        Sections.Where(section => operation.Path.StartsWith(section.Prefix, StringComparison.Ordinal))
            .MaxBy(section => section.Prefix.Length).Prefix;

    private static void WriteSection(StringBuilder builder, string title, string note, List<Operation> operations)
    {
        builder.AppendLine();
        builder.AppendLine($"## {title}");
        builder.AppendLine();
        builder.AppendLine(note);

        foreach (var operation in operations)
        {
            builder.AppendLine();
            builder.AppendLine($"### {operation.Method} {operation.Path.TrimEnd('/')}");
            builder.AppendLine();
            builder.AppendLine(Cell(operation.Node["summary"]));

            var parameters = operation.Node["parameters"]?.AsArray() ?? [];
            if (parameters.Count > 0)
            {
                builder.AppendLine();
                builder.AppendLine("| 引数 | 置く所 | 型 | 必須 | 説明 |");
                builder.AppendLine("|---|---|---|---|---|");
                foreach (var parameter in parameters)
                {
                    var place = parameter!["in"]!.GetValue<string>() == "path" ? "パス" : "クエリ";
                    var required = parameter["required"]?.GetValue<bool>() == true ? "必須" : "";
                    // クエリの名前は C# のプロパティの名前(大文字で始まる)で出る。大文字と小文字は区別されないので、仕様の書き方(camelCase)にそろえる
                    var name = JsonNamingPolicy.CamelCase.ConvertName(parameter["name"]!.GetValue<string>());
                    builder.AppendLine($"| `{name}` | {place} | {TypeName(parameter["schema"])} | {required} | {Cell(parameter["description"])} |");
                }
            }

            if (JsonSchema(operation.Node["requestBody"]) is { } body)
            {
                builder.AppendLine();
                builder.AppendLine($"本文: {TypeName(body)}");
            }

            builder.AppendLine();
            builder.AppendLine("| 状態 | 応答の本文 |");
            builder.AppendLine("|---|---|");
            foreach (var (status, response) in operation.Node["responses"]!.AsObject().OrderBy(response => response.Key, StringComparer.Ordinal))
            {
                builder.AppendLine($"| {status} | {(JsonSchema(response) is { } schema ? TypeName(schema) : "なし")} |");
            }
        }
    }

    /// <summary>
    /// 1 つのデータの形を表にする。
    /// 入力では null の列を出さない。null を許す型で受けて後から必須を確かめる項目があり、型だけでは省けるかが分からないためである。
    /// </summary>
    /// <param name="builder">書き足す先。</param>
    /// <param name="name">データの形の名前。</param>
    /// <param name="schema">OpenAPI のスキーマ。</param>
    /// <param name="schemas">すべてのデータの形。</param>
    /// <param name="isInput">要求の本文で使う形か。</param>
    private static void WriteSchema(StringBuilder builder, string name, JsonNode schema, JsonObject schemas, bool isInput)
    {
        builder.AppendLine();
        builder.AppendLine($"### {name}");
        builder.AppendLine();
        builder.AppendLine(Cell(schema["description"]));
        builder.AppendLine();
        builder.AppendLine(isInput ? "| 項目 | 型 | 説明 |" : "| 項目 | 型 | null | 説明 |");
        builder.AppendLine(isInput ? "|---|---|---|" : "|---|---|---|---|");
        foreach (var (property, value) in schema["properties"]?.AsObject() ?? [])
        {
            var nullable = isInput ? "" : $" {(IsNullable(value!) ? "あり" : "なし")} |";
            builder.AppendLine($"| `{property}` | {TypeName(value)} |{nullable} {Cell(value!["description"] ?? ReferencedDescription(value, schemas))} |");
        }
    }

    /// <summary>
    /// 参照する先のデータの形の説明。
    /// null を許す参照には、OpenAPI が項目の説明を載せないので、代わりに使う。
    /// </summary>
    /// <param name="property">項目のスキーマ。</param>
    /// <param name="schemas">すべてのデータの形。</param>
    /// <returns>説明。参照でなければ null。</returns>
    private static JsonNode? ReferencedDescription(JsonNode property, JsonObject schemas) =>
        References(property).Select(name => schemas[name]?["description"]).FirstOrDefault();

    /// <summary>
    /// 要求の本文から、入れ子も含めてたどれるデータの形の名前を集める。
    /// </summary>
    /// <param name="operations">すべてのエンドポイント。</param>
    /// <param name="schemas">すべてのデータの形。</param>
    /// <returns>入力で使うデータの形の名前。</returns>
    private static HashSet<string> InputSchemas(IEnumerable<Operation> operations, JsonObject schemas)
    {
        var found = new HashSet<string>(StringComparer.Ordinal);
        var queue = new Queue<JsonNode>(operations.Select(operation => operation.Node["requestBody"]).OfType<JsonNode>());
        while (queue.TryDequeue(out var node))
        {
            foreach (var name in References(node))
            {
                if (found.Add(name) && schemas[name] is { } schema)
                {
                    queue.Enqueue(schema);
                }
            }
        }

        return found;
    }

    private static IEnumerable<string> References(JsonNode? node) => node switch
    {
        JsonObject o when o["$ref"] is { } reference => [SchemaName(reference)],
        JsonObject o => o.SelectMany(member => References(member.Value)),
        JsonArray a => a.SelectMany(References),
        _ => [],
    };

    private static JsonNode? JsonSchema(JsonNode? message) => message?["content"]?["application/json"]?["schema"];

    private static string TypeName(JsonNode? schema)
    {
        if (schema is null)
        {
            return "";
        }

        if (schema["$ref"] is { } reference)
        {
            var name = SchemaName(reference);
            return $"[{name}](#{name.ToLowerInvariant()})";
        }

        // null か別の形、を表す書き方。null は別の列に出すので、もう片方だけを見る
        if (schema["oneOf"] is JsonArray choices)
        {
            return string.Join(" か ", choices.Where(choice => !IsNullType(choice!)).Select(TypeName));
        }

        var types = Types(schema);
        if (types.Contains("array"))
        {
            return $"{TypeName(schema["items"])}の配列";
        }

        // 数は文字列でも受けるので、OpenAPI には string も並ぶ。返すときは数だけなので、数とだけ書く
        return types switch
        {
            _ when types.Contains("integer") => "整数",
            _ when types.Contains("number") => "数",
            _ when types.Contains("boolean") => "真偽",
            _ when types.Contains("string") => schema["format"]?.GetValue<string>() == "date-time" ? "日時" : "文字列",
            _ => string.Join(" か ", types),
        };
    }

    private static bool IsNullable(JsonNode schema) =>
        Types(schema).Contains("null") || (schema["oneOf"] is JsonArray choices && choices.Any(choice => IsNullType(choice!)));

    private static bool IsNullType(JsonNode schema) => Types(schema) is ["null"];

    private static List<string> Types(JsonNode schema) => schema["type"] switch
    {
        JsonArray types => types.Select(type => type!.GetValue<string>()).ToList(),
        JsonValue type => [type.GetValue<string>()],
        _ => [],
    };

    private static string SchemaName(JsonNode reference) => reference.GetValue<string>()[SchemaPrefix.Length..];

    /// <summary>
    /// 表のセルに入れる文字。
    /// 改行は行を壊し、縦線は表の区切りと読まれるので直す。
    /// </summary>
    /// <param name="text">OpenAPI の説明。null は空にする。</param>
    /// <returns>1 行にした文字。</returns>
    private static string Cell(JsonNode? text) =>
        (text?.GetValue<string>() ?? "").ReplaceLineEndings("").Replace("|", "\\|").Trim();
}
