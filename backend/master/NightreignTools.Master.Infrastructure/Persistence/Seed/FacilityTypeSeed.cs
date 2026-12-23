using NightreignTools.Master.Domain.Entities;

namespace NightreignTools.Master.Infrastructure.Persistence.Seed;

/// <summary>
/// 施設の種類の初期データ。
/// 神攻略 wiki の各施設のページから取った(データベースの共通仕様の初期データの表、決定の記録 0022)。
/// </summary>
internal static class FacilityTypeSeed
{
    public static readonly object[] Rows =
    [
        Facility(1, "small_fort", "小砦", BasePointKinds.Major),
        Facility(2, "great_church", "大教会", BasePointKinds.Major),
        Facility(3, "great_encampment", "大野営地", BasePointKinds.Major),
        Facility(4, "ruins", "遺跡", BasePointKinds.Major),
        Facility(5, "swamp", "湖沼", BasePointKinds.Major),
        Facility(6, "forge_village", "鍛冶村", BasePointKinds.Major),
        Facility(7, "church", "教会", BasePointKinds.Minor),
        Facility(8, "sorcerers_rise", "魔術師塔", BasePointKinds.Minor),
        Facility(9, "village", "村", BasePointKinds.Minor),
    ];

    /// <summary>
    /// 大拠点の施設は出るボスで属性が決まり、小拠点の施設は属性を持たないので、属性の有無は拠点の種類から決める。
    /// </summary>
    /// <param name="sortOrder">画面での並び順。</param>
    /// <param name="id">識別子。</param>
    /// <param name="nameJa">日本語の名前。</param>
    /// <param name="baseKind">出る拠点候補地の種類。major か minor。</param>
    /// <returns>HasData に渡す匿名の型の行。</returns>
    private static object Facility(int sortOrder, string id, string nameJa, string baseKind) =>
        new
        {
            Id = id,
            NameJa = nameJa,
            BaseKind = baseKind,
            HasAttribute = baseKind == BasePointKinds.Major,
            SortOrder = sortOrder,
            CreatedAt = SeedData.CreatedAt,
        };
}
