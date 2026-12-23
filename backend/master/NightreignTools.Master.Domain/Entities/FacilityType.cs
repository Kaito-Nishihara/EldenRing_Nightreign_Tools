namespace NightreignTools.Master.Domain.Entities;

/// <summary>
/// 施設の種類。
/// 拠点候補地にプレイごとに出る建物(小砦、教会など)で、記録が拠点候補地ごとに持つ(決定の記録 0022)。
/// 初期データだけで持ち、管理の画面では直さない。
/// </summary>
public sealed class FacilityType
{
    /// <summary>
    /// 識別子。
    /// 英小文字の固定の値。
    /// 例: small_fort。
    /// </summary>
    public string Id { get; private set; } = "";

    /// <summary>
    /// 日本語の名前。
    /// </summary>
    public string NameJa { get; private set; } = "";

    /// <summary>
    /// どの拠点候補地に出る施設か。
    /// major は大拠点、minor は小拠点。
    /// </summary>
    public string BaseKind { get; private set; } = "";

    /// <summary>
    /// 属性を持つ施設か。
    /// 大拠点の施設は出るボスの属性を持ち、小拠点の施設は持たない。
    /// </summary>
    public bool HasAttribute { get; private set; }

    /// <summary>
    /// 画面の選択の欄での並び順。
    /// 1 から(データベースの共通仕様 5.6)。
    /// </summary>
    public int SortOrder { get; private set; }

    /// <summary>
    /// 行を作った日時(UTC)。
    /// データベースの既定値で入る。
    /// </summary>
    public DateTime CreatedAt { get; private set; }
}
