using NightreignTools.SharedKernel;

namespace NightreignTools.Master.Domain.Entities;

/// <summary>
/// 強敵の場所に出るフィールドボス。
/// 通常のフィールドボスと恐るべき強敵の分類を持つ。
/// 出るボスは毎回変わるので、場所とは結び付けない(決定の記録 0019)。
/// </summary>
public sealed class FieldBoss : ManagedMaster
{
    public const string TierRequiredMessage = "分類を選んでください";

    /// <summary>
    /// 日本語の名前。
    /// </summary>
    public string NameJa { get; private set; } = "";

    /// <summary>
    /// 分類。
    /// normal は通常のフィールドボス、dreadful は恐るべき強敵。
    /// </summary>
    public string Tier { get; private set; } = FieldBossTiers.Normal;

    private FieldBoss()
    {
    }

    /// <summary>
    /// 入力の決まり(マスタの管理 3.4)を確かめて作る
    /// </summary>
    /// <param name="nameJa">日本語の名前。必須。前後の空白を除いて 100 文字まで。</param>
    /// <param name="tier">分類。<see cref="FieldBossTiers.All"/> のどれか。</param>
    /// <returns>保存の前の行。</returns>
    public static FieldBoss Create(string? nameJa, string? tier)
    {
        var boss = new FieldBoss();
        boss.Update(nameJa, tier);
        return boss;
    }

    /// <summary>
    /// 入力の決まり(マスタの管理 3.4)を確かめて直す。
    /// 決まりに反するときは何も変えずに 400 にする
    /// </summary>
    /// <param name="nameJa">日本語の名前。必須。前後の空白を除いて 100 文字まで。</param>
    /// <param name="tier">分類。<see cref="FieldBossTiers.All"/> のどれか。</param>
    public void Update(string? nameJa, string? tier)
    {
        var name = RequireName(nameJa);
        var validTier = RequireTier(tier);
        (NameJa, Tier) = (name, validTier);
    }

    /// <summary>
    /// 分類を確かめる。
    /// 省いたときと、決まった値でないときは 400 にする
    /// </summary>
    /// <param name="tier">入力の分類。</param>
    /// <returns>前後の空白を除いた分類。</returns>
    private static string RequireTier(string? tier)
    {
        var trimmed = tier?.Trim();
        return trimmed is not null && FieldBossTiers.All.Contains(trimmed)
            ? trimmed
            : throw new BusinessRuleException(TierRequiredMessage);
    }
}

/// <summary>
/// フィールドボスの分類(<see cref="FieldBoss.Tier"/>)の値(決定の記録 0019)。
/// </summary>
public static class FieldBossTiers
{
    /// <summary>
    /// 通常のフィールドボス
    /// </summary>
    public const string Normal = "normal";

    /// <summary>
    /// 恐るべき強敵。地図で赤枠の印で出る
    /// </summary>
    public const string Dreadful = "dreadful";

    public static readonly IReadOnlyList<string> All = [Normal, Dreadful];
}
