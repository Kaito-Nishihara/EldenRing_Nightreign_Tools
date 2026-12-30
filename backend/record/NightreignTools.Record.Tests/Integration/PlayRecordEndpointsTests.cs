using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Microsoft.Extensions.DependencyInjection;
using NightreignTools.Record.Application.Masters;
using NightreignTools.ServiceDefaults.Security;

namespace NightreignTools.Record.Tests.Integration;

/// <summary>
/// プレイ記録の保存の API(プレイ記録 4 章、7 章)。master-service は偽物に差し替え、データベースは本物を使う。
/// テストは 1 つのデータベースを共有するので、行の数は前後の差で確かめる。
/// </summary>
public class PlayRecordEndpointsTests : IClassFixture<PlayRecordEndpointsTests.Factory>, IDisposable
{
    private readonly Factory _factory;
    private readonly HttpClient _client;

    public PlayRecordEndpointsTests(Factory factory)
    {
        _factory = factory;
        _factory.Masters.HiddenZoneIds.Clear();
        _factory.Masters.HiddenBasePointIds.Clear();
        _factory.Masters.HiddenFieldBossIds.Clear();
        _factory.Masters.Unavailable = false;
        _client = factory.CreateClient();
        _client.DefaultRequestHeaders.Add(ServiceKeyMiddleware.HeaderName, RecordServiceFactory.ServiceKey);
    }

    public void Dispose() => _client.Dispose();

    /// <summary>
    /// 正しい入力。
    /// 1 日目の第 1 次と第 2 次、2 日目の第 1 次を持つ。
    /// </summary>
    /// <returns>保存の API に送る本文。テストごとに項目を書き換えて使う。</returns>
    private static Dictionary<string, object?> ValidRequest() => new()
    {
        ["bossId"] = "gladius",
        ["jihenId"] = null,
        ["spawnPointId"] = 1,
        ["day1NightBossId"] = 3,
        ["day2NightBossId"] = null,
        ["note"] = "2 日目は地変の方へ寄った",
        ["entries"] = new object[]
        {
            new { day = 1, phase = 1, zoneId = 4, secondShrinkPointId = (int?)null },
            new { day = 1, phase = 2, zoneId = (int?)null, secondShrinkPointId = 4 },
            new { day = 2, phase = 1, zoneId = 7, secondShrinkPointId = (int?)null },
        },
    };

    private static Dictionary<string, object?> With(string key, object? value)
    {
        var request = ValidRequest();
        request[key] = value;
        return request;
    }

    private Task<HttpResponseMessage> PostAsync(object request) => _client.PostAsJsonAsync("/api/v1/play-records", request);

    private static async Task<int> CountAsync(string table) =>
        int.Parse((await TestDatabase.QueryAsync($"SELECT count(*) FROM game.{table}"))[0]);

    private static async Task<string> MessageAsync(HttpResponseMessage response)
    {
        using var body = JsonDocument.Parse(await response.Content.ReadAsStringAsync());
        return body.RootElement.GetProperty("message").GetString()!;
    }

    /// <summary>
    /// 保存されずに、指定した状態と文言が返ることを確かめる。
    /// </summary>
    /// <param name="request">保存の API に送る本文。</param>
    /// <param name="status">期待する HTTP の状態。</param>
    /// <param name="message">期待する文言。null なら文言は確かめない。</param>
    private async Task AssertRejectedAsync(object request, HttpStatusCode status, string? message = null)
    {
        var before = await CountAsync("play_records");

        var response = await PostAsync(request);

        Assert.Equal(status, response.StatusCode);
        if (message is not null)
        {
            Assert.Equal(message, await MessageAsync(response));
        }

        Assert.Equal(before, await CountAsync("play_records"));
    }

    [Fact]
    public async Task AC_REC_01_正しい入力で保存すると201と識別子と日時が返り記録と収縮先の行が入る()
    {
        var records = await CountAsync("play_records");
        var entries = await CountAsync("shrink_entries");

        var response = await PostAsync(ValidRequest());

        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        using var body = JsonDocument.Parse(await response.Content.ReadAsStringAsync());
        Assert.True(body.RootElement.GetProperty("id").GetInt32() > 0);
        Assert.EndsWith("Z", body.RootElement.GetProperty("createdAt").GetString());
        Assert.Equal(records + 1, await CountAsync("play_records"));
        Assert.Equal(entries + 3, await CountAsync("shrink_entries"));
    }

    [Fact]
    public async Task AC_REC_02_収縮先が空だと400で保存しない() =>
        await AssertRejectedAsync(With("entries", Array.Empty<object>()), HttpStatusCode.BadRequest, "entries は 1 件以上 4 件以下です");

    [Fact]
    public async Task AC_REC_03_日と段階の組が重複すると400() =>
        await AssertRejectedAsync(
            With("entries", new object[] { new { day = 1, phase = 1, zoneId = 4 }, new { day = 1, phase = 1, zoneId = 7 } }),
            HttpStatusCode.BadRequest, "day=1, phase=1 が重複しています");

    [Fact]
    public async Task AC_REC_04_存在しない収縮候補地は404で保存しない() =>
        await AssertRejectedAsync(With("entries", new object[] { new { day = 1, phase = 1, zoneId = 99 } }),
            HttpStatusCode.NotFound, "zoneId '99' は存在しません");

    [Fact]
    public async Task AC_REC_05_存在しない地変は404() =>
        await AssertRejectedAsync(With("jihenId", "unknown"), HttpStatusCode.NotFound, "jihenId 'unknown' は存在しません");

    [Fact]
    public async Task AC_REC_06_501文字の備考は400() =>
        await AssertRejectedAsync(With("note", new string('あ', 501)), HttpStatusCode.BadRequest, "note は 500 文字以内です");

    [Fact]
    public async Task AC_REC_07_空白だけの備考はNULLで保存する()
    {
        var response = await PostAsync(With("note", "   "));

        var id = await IdAsync(response);
        Assert.Equal([""], await TestDatabase.QueryAsync($"SELECT note FROM game.play_records WHERE id = {id}"));
    }

    [Fact]
    public async Task AC_REC_16_第2次を収縮候補地で送ると400() =>
        await AssertRejectedAsync(With("entries", new object[] { new { day = 1, phase = 2, zoneId = 4 } }),
            HttpStatusCode.BadRequest, "day=1, phase=2 は secondShrinkPointId で指定してください");

    [Fact]
    public async Task AC_REC_17_第1次を第二収縮地点で送ると400() =>
        await AssertRejectedAsync(With("entries", new object[] { new { day = 1, phase = 1, secondShrinkPointId = 4 } }),
            HttpStatusCode.BadRequest, "day=1, phase=1 は zoneId で指定してください");

    [Fact]
    public async Task AC_REC_18_存在しない第二収縮地点は404で保存しない() =>
        await AssertRejectedAsync(With("entries", new object[] { new { day = 1, phase = 2, secondShrinkPointId = 99 } }),
            HttpStatusCode.NotFound, "secondShrinkPointId '99' は存在しません");

    [Fact]
    public async Task AC_REC_19_1日目に2日目の夜ボスを指定すると400() =>
        await AssertRejectedAsync(With("day1NightBossId", 5), HttpStatusCode.BadRequest, "day1NightBossId には 1 日目の夜ボスを指定してください");

    [Fact]
    public async Task AC_REC_20_2日目の夜ボスを省くとNULLで保存する()
    {
        var id = await IdAsync(await PostAsync(ValidRequest()));

        var row = await TestDatabase.QueryAsync(
            $"SELECT coalesce(day1_night_boss_id::text, 'NULL') || ',' || coalesce(day2_night_boss_id::text, 'NULL') FROM game.play_records WHERE id = {id}");
        Assert.Equal(["3,NULL"], row);
    }

    [Fact]
    public async Task AC_REC_23_master_serviceが応答しないと503で保存しない()
    {
        _factory.Masters.Unavailable = true;

        await AssertRejectedAsync(ValidRequest(), HttpStatusCode.ServiceUnavailable,
            "マスタのサービスに接続できません。時間をおいてやり直してください");
    }

    [Fact]
    public async Task AC_REC_24_非表示の収縮候補地は400で保存しない()
    {
        _factory.Masters.HiddenZoneIds.Add(4);

        await AssertRejectedAsync(ValidRequest(), HttpStatusCode.BadRequest, "zoneId '4' は非表示のため、記録に使えません");
    }

    [Fact]
    public async Task 開始地点を省くと400() =>
        await AssertRejectedAsync(With("spawnPointId", null), HttpStatusCode.BadRequest, "spawnPointId は必須です");

    [Fact]
    public async Task 収縮先が5件だと400() =>
        await AssertRejectedAsync(With("entries", Enumerable.Range(0, 5).Select(_ => new { day = 1, phase = 1, zoneId = 4 }).ToArray()),
            HttpStatusCode.BadRequest, "entries は 1 件以上 4 件以下です");

    [Fact]
    public async Task 記録の中の規則に反するときはmaster_serviceに問い合わせない()
    {
        var before = _factory.Masters.Queries.Count;

        await PostAsync(With("entries", new object[] { new { day = 1, phase = 2, zoneId = 4 } }));

        Assert.Equal(before, _factory.Masters.Queries.Count);
    }

    private static object Base(int basePointId, string facilityTypeId, string? attribute = null) =>
        new { basePointId, facilityTypeId, attribute };

    private static Dictionary<string, object?> WithBases(params object[] bases) => With("bases", bases);

    [Fact]
    public async Task AC_REC_25_大拠点と小拠点の施設を入れて保存すると201でbase_entriesに2行入る()
    {
        var before = await CountAsync("base_entries");

        var id = await IdAsync(await PostAsync(WithBases(Base(7, "small_fort", "fire"), Base(17, "church"))));

        Assert.Equal(before + 2, await CountAsync("base_entries"));
        var rows = await TestDatabase.QueryAsync(
            $"SELECT base_point_id || ',' || facility_type_id || ',' || coalesce(attribute, 'NULL') FROM game.base_entries WHERE play_record_id = {id} ORDER BY base_point_id");
        Assert.Equal(["7,small_fort,fire", "17,church,NULL"], rows);
    }

    [Fact]
    public async Task AC_REC_26_basesを省いて保存すると201でbase_entriesの行が増えない()
    {
        var before = await CountAsync("base_entries");

        await IdAsync(await PostAsync(ValidRequest()));

        Assert.Equal(before, await CountAsync("base_entries"));
    }

    [Fact]
    public async Task AC_REC_27_強敵の拠点候補地は400で保存しない() =>
        await AssertRejectedAsync(WithBases(Base(30, "small_fort")), HttpStatusCode.BadRequest,
            "basePointId '30' は大拠点か小拠点ではないため、施設を記録できません");

    [Fact]
    public async Task AC_REC_28_小拠点に大拠点の施設を入れると400() =>
        await AssertRejectedAsync(WithBases(Base(17, "small_fort")), HttpStatusCode.BadRequest,
            "facilityTypeId 'small_fort' は、basePointId '17' の拠点候補地に使えません");

    [Fact]
    public async Task AC_REC_29_属性を持たない施設に属性を入れると400() =>
        await AssertRejectedAsync(WithBases(Base(17, "church", "fire")), HttpStatusCode.BadRequest,
            "attribute 'fire' は、facilityTypeId 'church' に使えません");

    [Fact]
    public async Task AC_REC_30_同じ拠点候補地が2つあると400() =>
        await AssertRejectedAsync(WithBases(Base(7, "small_fort"), Base(7, "small_fort", "fire")), HttpStatusCode.BadRequest,
            "basePointId=7 が重複しています");

    [Fact]
    public async Task AC_REC_31_存在しない施設の種類は404で保存しない() =>
        await AssertRejectedAsync(WithBases(Base(7, "unknown")), HttpStatusCode.NotFound, "facilityTypeId 'unknown' は存在しません");

    [Fact]
    public async Task AC_REC_32_誤った属性の識別子は400() =>
        await AssertRejectedAsync(WithBases(Base(7, "small_fort", "unknown")), HttpStatusCode.BadRequest,
            "attribute 'unknown' は、facilityTypeId 'small_fort' に使えません");

    [Fact]
    public async Task AC_REC_33_地変が火口の記録に腐れ森の拠点候補地を入れると400()
    {
        var request = WithBases(Base(40, "small_fort"));
        request["jihenId"] = "crater";

        await AssertRejectedAsync(request, HttpStatusCode.BadRequest, "basePointId '40' は、この記録のマップの拠点候補地ではありません");
    }

    [Fact]
    public async Task AC_REC_33_地変が火口の記録に通常のマップと火口の拠点候補地を入れると201()
    {
        var request = WithBases(Base(7, "small_fort"), Base(41, "small_fort", "holy"));
        request["jihenId"] = "crater";

        await IdAsync(await PostAsync(request));
    }

    [Fact]
    public async Task 存在しない拠点候補地は404で保存しない() =>
        await AssertRejectedAsync(WithBases(Base(99, "small_fort")), HttpStatusCode.NotFound, "basePointId '99' は存在しません");

    [Fact]
    public async Task 非表示の拠点候補地は400で保存しない()
    {
        _factory.Masters.HiddenBasePointIds.Add(7);

        await AssertRejectedAsync(WithBases(Base(7, "small_fort")), HttpStatusCode.BadRequest, "basePointId '7' は非表示のため、記録に使えません");
    }

    [Fact]
    public async Task basesが101件だと400() =>
        await AssertRejectedAsync(WithBases(Enumerable.Range(1, 101).Select(i => Base(i, "small_fort")).ToArray()),
            HttpStatusCode.BadRequest, "bases は 100 件までです");

    private static object FieldBoss(int basePointId, int fieldBossId) => new { basePointId, fieldBossId };

    private static Dictionary<string, object?> WithFieldBosses(params object[] fieldBosses) => With("fieldBosses", fieldBosses);

    [Fact]
    public async Task AC_REC_41_強敵にフィールドボスを入れて保存すると201でfield_boss_entriesに1行入る()
    {
        var before = await CountAsync("field_boss_entries");

        var id = await IdAsync(await PostAsync(WithFieldBosses(FieldBoss(30, 12))));

        Assert.Equal(before + 1, await CountAsync("field_boss_entries"));
        var rows = await TestDatabase.QueryAsync(
            $"SELECT base_point_id || ',' || field_boss_id FROM game.field_boss_entries WHERE play_record_id = {id}");
        Assert.Equal(["30,12"], rows);
    }

    [Fact]
    public async Task AC_REC_42_fieldBossesを省いて保存すると201でfield_boss_entriesの行が増えない()
    {
        var before = await CountAsync("field_boss_entries");

        await IdAsync(await PostAsync(ValidRequest()));

        Assert.Equal(before, await CountAsync("field_boss_entries"));
    }

    [Fact]
    public async Task AC_REC_43_大拠点の拠点候補地は400で保存しない() =>
        await AssertRejectedAsync(WithFieldBosses(FieldBoss(7, 12)), HttpStatusCode.BadRequest,
            "basePointId '7' は強敵ではないため、フィールドボスを記録できません");

    [Fact]
    public async Task AC_REC_44_同じ強敵が2つあると400() =>
        await AssertRejectedAsync(WithFieldBosses(FieldBoss(30, 1), FieldBoss(30, 12)), HttpStatusCode.BadRequest,
            "fieldBosses の basePointId=30 が重複しています");

    [Fact]
    public async Task AC_REC_45_違う強敵に同じフィールドボスを入れると201でfield_boss_entriesに2行入る()
    {
        var id = await IdAsync(await PostAsync(WithFieldBosses(FieldBoss(30, 12), FieldBoss(31, 12))));

        var rows = await TestDatabase.QueryAsync(
            $"SELECT base_point_id || ',' || field_boss_id FROM game.field_boss_entries WHERE play_record_id = {id} ORDER BY base_point_id");
        Assert.Equal(["30,12", "31,12"], rows);
    }

    [Fact]
    public async Task AC_REC_46_存在しないフィールドボスは404で保存しない() =>
        await AssertRejectedAsync(WithFieldBosses(FieldBoss(30, 99)), HttpStatusCode.NotFound, "fieldBossId '99' は存在しません");

    [Fact]
    public async Task AC_REC_47_非表示のフィールドボスは400で保存しない()
    {
        _factory.Masters.HiddenFieldBossIds.Add(13);

        await AssertRejectedAsync(WithFieldBosses(FieldBoss(30, 13)), HttpStatusCode.BadRequest, "fieldBossId '13' は非表示のため、記録に使えません");
    }

    [Fact]
    public async Task AC_REC_48_地変が火口の記録に腐れ森の強敵を入れると400()
    {
        var request = WithFieldBosses(FieldBoss(42, 12));
        request["jihenId"] = "crater";

        await AssertRejectedAsync(request, HttpStatusCode.BadRequest, "basePointId '42' は、この記録のマップの拠点候補地ではありません");
    }

    [Fact]
    public async Task AC_REC_49_fieldBossesが101件だと400() =>
        await AssertRejectedAsync(WithFieldBosses(Enumerable.Range(1, 101).Select(i => FieldBoss(i, 12)).ToArray()),
            HttpStatusCode.BadRequest, "fieldBosses は 100 件までです");

    [Fact]
    public async Task 存在しない強敵の拠点候補地は404で保存しない() =>
        await AssertRejectedAsync(WithFieldBosses(FieldBoss(99, 12)), HttpStatusCode.NotFound, "basePointId '99' は存在しません");

    [Fact]
    public async Task fieldBossesの要素がnullだと400() =>
        await AssertRejectedAsync(With("fieldBosses", new object?[] { null }), HttpStatusCode.BadRequest, "fieldBosses の要素は必須です");

    [Fact]
    public async Task fieldBossesのfieldBossIdがないと400() =>
        await AssertRejectedAsync(WithFieldBosses(new { basePointId = 30 }), HttpStatusCode.BadRequest, "fieldBosses[].fieldBossId は必須です");

    // 要素の null は形の誤り(必須がない)なので 400 にする。参照して 500 にしない(#159)
    [Fact]
    public async Task entriesの要素がnullだと400() =>
        await AssertRejectedAsync(With("entries", new object?[] { null }), HttpStatusCode.BadRequest, "entries の要素は必須です");

    [Fact]
    public async Task basesの要素がnullだと400() =>
        await AssertRejectedAsync(With("bases", new object?[] { null }), HttpStatusCode.BadRequest, "bases の要素は必須です");

    private static async Task<int> IdAsync(HttpResponseMessage response)
    {
        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        using var body = JsonDocument.Parse(await response.Content.ReadAsStringAsync());
        return body.RootElement.GetProperty("id").GetInt32();
    }

    /// <summary>
    /// master-service のクライアントを偽物に差し替えて起動する。
    /// </summary>
    public sealed class Factory : RecordServiceFactory
    {
        internal FakeMasterDirectory Masters { get; } = new();

        protected override void ConfigureTestServices(IServiceCollection services) =>
            services.AddSingleton<IMasterDirectory>(Masters);
    }
}
