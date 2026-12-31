using NightreignTools.Record.Application.Masters;
using NightreignTools.SharedKernel;

namespace NightreignTools.Record.Tests;

/// <summary>
/// master-service の偽物(サービスの共通構成 5.9)。単体のテストと、API のテストで共有する。
/// 夜の王 gladius、地変 crater、開始地点 1 から 3(3 には記録を保存しない)、収縮候補地 4 と 7、第二収縮地点 4、
/// 1 日目の夜ボス 3、2 日目の夜ボス 5 を持つ。
/// 拠点候補地は、通常のマップの大拠点 7、小拠点 17、強敵 30 と 31 と、腐れ森(rotted_forest)の大拠点 40 と強敵 42、火口(crater)の大拠点 41 を持つ。
/// 施設の種類は small_fort(大拠点、属性あり)と church(小拠点、属性なし)を持つ。
/// フィールドボスは、通常の 1 と、恐るべき強敵の 12 と 13 を持つ。
/// 問い合わせられた識別子のうち、持つものだけを返す。
/// </summary>
internal sealed class FakeMasterDirectory : IMasterDirectory
{
    public List<MasterReferenceQuery> Queries { get; } = [];

    /// <summary>
    /// 非表示にした収縮候補地。
    /// </summary>
    public HashSet<int> HiddenZoneIds { get; } = [];

    /// <summary>
    /// 4 のほかに持たせる第二収縮地点。
    /// </summary>
    public HashSet<int> ExtraPointIds { get; } = [];

    /// <summary>
    /// 非表示にした拠点候補地。
    /// </summary>
    public HashSet<int> HiddenBasePointIds { get; } = [];

    /// <summary>
    /// 非表示にしたフィールドボス。
    /// </summary>
    public HashSet<int> HiddenFieldBossIds { get; } = [];

    private static readonly Dictionary<int, string> FieldBosses = new()
    {
        [1] = "normal",
        [12] = "dreadful",
        [13] = "dreadful",
    };

    private static readonly Dictionary<int, (string MapId, string Kind)> BasePoints = new()
    {
        [7] = ("normal", "major"),
        [17] = ("normal", "minor"),
        [30] = ("normal", "field_boss"),
        [31] = ("normal", "field_boss"),
        [40] = ("rotted_forest", "major"),
        [41] = ("crater", "major"),
        [42] = ("rotted_forest", "field_boss"),
    };

    private static readonly MasterFacilityType[] FacilityTypes =
    [
        new("small_fort", "小砦", "major", HasAttribute: true),
        new("church", "教会", "minor", HasAttribute: false),
    ];

    /// <summary>
    /// true にすると、master-service が応答しないときと同じ例外を投げる。
    /// </summary>
    public bool Unavailable { get; set; }

    public Task<MasterReferences> ResolveAsync(MasterReferenceQuery query, CancellationToken ct)
    {
        Queries.Add(query);
        if (Unavailable)
        {
            throw new ServiceUnavailableException("マスタのサービスに接続できません。時間をおいてやり直してください");
        }

        return Task.FromResult(new MasterReferences(
            query.BossIds.Where(id => id == "gladius").Select(id => new MasterBoss(id, "三つ首の獣")).ToList(),
            query.JihenIds.Where(id => id == "crater").Select(id => new MasterJihen(id, "山嶺")).ToList(),
            query.SpawnPointIds.Where(id => id is >= 1 and <= 3).Select(id => new MasterPoint(id, $"教会{id}", 351, 387, false)).ToList(),
            query.ZoneIds.Where(id => id is 4 or 7).Select(id => new MasterZone(id, $"候補{id}", 500, 500, 255, HiddenZoneIds.Contains(id))).ToList(),
            query.SecondShrinkPointIds.Where(id => id == 4 || ExtraPointIds.Contains(id))
                .Select(id => new MasterPoint(id, id == 4 ? "最北" : $"地点{id}", 583, 297, false)).ToList(),
            query.NightBossIds.Where(id => id is 3 or 5).Select(id => new MasterNightBoss(id, $"夜ボス{id}", id == 3 ? 1 : 2)).ToList(),
            query.BasePointIds.Where(BasePoints.ContainsKey)
                .Select(id => new MasterBasePoint(id, BasePoints[id].MapId, BasePoints[id].Kind, null, HiddenBasePointIds.Contains(id))).ToList(),
            FacilityTypes.Where(f => query.FacilityTypeIds.Contains(f.Id)).ToList(),
            query.FieldBossIds.Where(FieldBosses.ContainsKey)
                .Select(id => new MasterFieldBoss(id, $"フィールドボス{id}", FieldBosses[id], HiddenFieldBossIds.Contains(id))).ToList()));
    }
}
