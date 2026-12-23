using NightreignTools.SharedKernel;

namespace NightreignTools.Record.Domain.Entities;

/// <summary>
/// 1 つの記録の中の、拠点候補地ごとの実際に出た施設(プレイ記録 5 章、決定の記録 0022)。
/// 施設を入れなかった拠点候補地の行は作らない。
/// 拠点候補地と施設の種類は master-service が持つので、識別子だけを持つ。
/// </summary>
public sealed class BaseEntry
{
    public const int FacilityTypeIdMaxLength = 50;
    public const int AttributeMaxLength = 20;

    private BaseEntry()
    {
    }

    /// <summary>
    /// 識別子。
    /// </summary>
    public int Id { get; private set; }

    /// <summary>
    /// この施設を持つ記録の識別子。
    /// </summary>
    public int PlayRecordId { get; private set; }

    /// <summary>
    /// 拠点候補地の識別子。
    /// master-service の base_points の id で、大拠点か小拠点のもの。
    /// </summary>
    public int BasePointId { get; private set; }

    /// <summary>
    /// 施設の種類の識別子。
    /// master-service の facility_types の id。
    /// </summary>
    public string FacilityTypeId { get; private set; } = "";

    /// <summary>
    /// 属性の識別子。
    /// 夜の王の弱点の識別子にそろえる。
    /// null は属性なし。
    /// </summary>
    public string? Attribute { get; private set; }

    /// <summary>
    /// 行を作った日時(UTC)。
    /// データベースの既定値で入る。
    /// </summary>
    public DateTime CreatedAt { get; private set; }

    /// <summary>
    /// 記録の中だけで確かめられる規則(施設の種類があること、属性の識別子)を確かめて作る。
    /// 記録の中での拠点候補地の重複は <see cref="PlayRecord"/> が、拠点候補地と施設の種類の組み合わせはアプリケーションサービスが確かめる。
    /// </summary>
    /// <param name="target">作る施設。</param>
    /// <returns>記録に付ける前の施設。</returns>
    internal static BaseEntry Create(BaseTarget target)
    {
        if (string.IsNullOrWhiteSpace(target.FacilityTypeId))
        {
            throw new BusinessRuleException($"basePointId={target.BasePointId} の facilityTypeId は必須です");
        }

        var attribute = string.IsNullOrWhiteSpace(target.Attribute) ? null : target.Attribute;
        if (attribute is not null && !BaseAttributes.All.Contains(attribute))
        {
            throw new BusinessRuleException($"attribute '{attribute}' は、facilityTypeId '{target.FacilityTypeId}' に使えません");
        }

        return new BaseEntry
        {
            BasePointId = target.BasePointId,
            FacilityTypeId = target.FacilityTypeId,
            Attribute = attribute,
        };
    }
}

/// <summary>
/// 記録を作るときに渡す、1 つの拠点候補地の施設。
/// </summary>
/// <param name="BasePointId">拠点候補地の識別子。</param>
/// <param name="FacilityTypeId">施設の種類の識別子。空は許さない。</param>
/// <param name="Attribute">属性の識別子。null か空は属性なし。</param>
public readonly record struct BaseTarget(int BasePointId, string FacilityTypeId, string? Attribute);

/// <summary>
/// 大拠点の施設に付く属性の識別子(プレイ記録 4 章)。
/// 夜の王の弱点の識別子にそろえる。
/// データベースの検査の制約もこの一覧から作る。
/// </summary>
public static class BaseAttributes
{
    public static readonly IReadOnlyList<string> All =
    [
        "fire", "magic", "holy", "lightning", "frost", "poison", "scarlet_rot", "bleed", "sleep", "madness", "death",
    ];
}
