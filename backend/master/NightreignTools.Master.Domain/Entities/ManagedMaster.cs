using NightreignTools.SharedKernel;

namespace NightreignTools.Master.Domain.Entities;

/// <summary>
/// 管理の画面で登録し、直し、非表示にするマスタの基底(マップの上の場所と、フィールドボス)。
/// 要らなくなった行は消さずに非表示にする(決定の記録 0013)。
/// 名前の入力の決まり(マスタの管理 3.4)はここにまとめ、どの種類でも同じにする。
/// </summary>
public abstract class ManagedMaster
{
    public const int NameMaxLength = 100;

    public const string NameRequiredMessage = "名前を入れてください";

    /// <summary>
    /// 識別子。
    /// 初期データは 1000 以下、管理の画面で足した行は 1001 から。
    /// </summary>
    public int Id { get; private set; }

    /// <summary>
    /// 非表示にした日時。
    /// null は表示中。
    /// </summary>
    public DateTime? HiddenAt { get; private set; }

    /// <summary>
    /// 行を作った日時(UTC)。
    /// データベースの既定値で入る。
    /// </summary>
    public DateTime CreatedAt { get; private set; }

    public bool IsHidden => HiddenAt is not null;

    /// <summary>
    /// 非表示にするか、表示に戻す。すでにその状態なら何もしない。
    /// 非表示にした日時は、初めて非表示にした時のまま残す。
    /// </summary>
    /// <param name="hidden">true なら非表示にし、false なら表示に戻す。</param>
    /// <param name="nowUtc">今の日時(UTC)。初めて非表示にするときだけ使う。</param>
    public void SetHidden(bool hidden, DateTime nowUtc)
    {
        if (hidden && HiddenAt is null)
        {
            HiddenAt = nowUtc;
        }
        else if (!hidden)
        {
            HiddenAt = null;
        }
    }

    /// <summary>
    /// 名前を確かめ、前後の空白を除いて返す。
    /// 必須の名前が空なら 400 にする
    /// </summary>
    /// <param name="name">入力の名前。</param>
    /// <returns>前後の空白を除いた名前。</returns>
    protected static string RequireName(string? name)
    {
        var trimmed = OptionalName(name);
        return trimmed ?? throw new BusinessRuleException(NameRequiredMessage);
    }

    /// <summary>
    /// 任意の名前を確かめる。
    /// 空なら null にする
    /// </summary>
    /// <param name="name">入力の名前。</param>
    /// <returns>前後の空白を除いた名前。空なら null。</returns>
    protected static string? OptionalName(string? name)
    {
        var trimmed = name?.Trim();
        if (string.IsNullOrEmpty(trimmed))
        {
            return null;
        }

        return trimmed.Length <= NameMaxLength
            ? trimmed
            : throw new BusinessRuleException($"名前は {NameMaxLength} 文字までです");
    }
}
