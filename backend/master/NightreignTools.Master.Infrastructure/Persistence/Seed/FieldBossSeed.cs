using NightreignTools.Master.Domain.Entities;

namespace NightreignTools.Master.Infrastructure.Persistence.Seed;

/// <summary>
/// フィールドボスの初期データ(データベースの共通仕様 5.6、決定の記録 0019)。
/// 攻略 wiki のフィールドボスの節に載っている 22 体。
/// 識別子は通常が 1 から 11、恐るべき強敵が 12 から 22 で、仕様書の表の順に振る。
/// </summary>
internal static class FieldBossSeed
{
    private static readonly string[] NormalNames =
    [
        "亜人の女王", "黄金カバ", "王配の赤狼", "黒き刃の刺客", "ザミェルの古英雄", "獅子の混種",
        "接ぎ木の貴公子", "ミランダフラワー", "夜の騎兵", "王族の幽鬼", "老獅子",
    ];

    private static readonly string[] DreadfulNames =
    [
        "黄金樹の化身", "カーリアの親衛騎士", "丘陵の飛竜", "黒き剣の眷属", "死儀礼の鳥", "鈴玉狩り",
        "祖霊", "爛れた樹霊", "ツリーガード", "溶岩土竜", "竜のツリーガード",
    ];

    public static readonly object[] Rows =
    [
        .. NormalNames.Select((name, i) => Row(i + 1, name, FieldBossTiers.Normal)),
        .. DreadfulNames.Select((name, i) => Row(NormalNames.Length + i + 1, name, FieldBossTiers.Dreadful)),
    ];

    private static object Row(int id, string nameJa, string tier) =>
        new { Id = id, NameJa = nameJa, Tier = tier, CreatedAt = SeedData.CreatedAt };
}
