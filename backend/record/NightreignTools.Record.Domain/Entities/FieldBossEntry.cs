namespace NightreignTools.Record.Domain.Entities;

/// <summary>
/// 1 つの記録の中の、強敵の拠点候補地ごとの実際に出たフィールドボス(プレイ記録 5 章、決定の記録 0023)。
/// フィールドボスを入れなかった強敵の行は作らない。
/// 拠点候補地とフィールドボスは master-service が持つので、識別子だけを持つ。
/// </summary>
public sealed class FieldBossEntry
{
    private FieldBossEntry()
    {
    }

    /// <summary>
    /// 識別子。
    /// </summary>
    public int Id { get; private set; }

    /// <summary>
    /// このフィールドボスを持つ記録の識別子。
    /// </summary>
    public int PlayRecordId { get; private set; }

    /// <summary>
    /// 強敵の拠点候補地の識別子。
    /// master-service の base_points の id で、種類が強敵のもの。
    /// </summary>
    public int BasePointId { get; private set; }

    /// <summary>
    /// フィールドボスの識別子。
    /// master-service の field_bosses の id。
    /// 1 つの記録の違う場所に、同じフィールドボスが入ってもよい。
    /// </summary>
    public int FieldBossId { get; private set; }

    /// <summary>
    /// 行を作った日時(UTC)。
    /// データベースの既定値で入る。
    /// </summary>
    public DateTime CreatedAt { get; private set; }

    /// <summary>
    /// 記録に付ける前のフィールドボスを作る。
    /// 記録の中での拠点候補地の重複は <see cref="PlayRecord"/> が、強敵であることとフィールドボスがあることはアプリケーションサービスが確かめる。
    /// </summary>
    /// <param name="target">作るフィールドボス。</param>
    /// <returns>記録に付ける前のフィールドボス。</returns>
    internal static FieldBossEntry Create(FieldBossTarget target) => new()
    {
        BasePointId = target.BasePointId,
        FieldBossId = target.FieldBossId,
    };
}

/// <summary>
/// 記録を作るときに渡す、1 つの強敵の拠点候補地のフィールドボス。
/// </summary>
/// <param name="BasePointId">強敵の拠点候補地の識別子。</param>
/// <param name="FieldBossId">フィールドボスの識別子。</param>
public readonly record struct FieldBossTarget(int BasePointId, int FieldBossId);
