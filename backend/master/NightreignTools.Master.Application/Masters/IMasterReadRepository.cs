using NightreignTools.Master.Domain.Entities;

namespace NightreignTools.Master.Application.Masters;

/// <summary>
/// マスタを読むためのポート。実装は Infrastructure に置く(サービスの共通構成 5.3)。
/// 夜の王、地変、施設の種類は並び順、そのほかは識別子の順に返す(マスタの管理 4.1)。
/// </summary>
public interface IMasterReadRepository
{
    /// <summary>
    /// 夜の王を、弱点を含めて返す。
    /// </summary>
    /// <param name="cancellationToken">取り消しの合図。</param>
    /// <returns>すべての夜の王。並び順、識別子の順。</returns>
    Task<IReadOnlyList<Boss>> GetBossesAsync(CancellationToken cancellationToken);

    Task<IReadOnlyList<Jihen>> GetJihenAsync(CancellationToken cancellationToken);

    Task<bool> JihenExistsAsync(string jihenId, CancellationToken cancellationToken);

    Task<IReadOnlyList<NightBoss>> GetNightBossesAsync(CancellationToken cancellationToken);

    Task<IReadOnlyList<FacilityType>> GetFacilityTypesAsync(CancellationToken cancellationToken);

    // マップの上の場所とフィールドボスは、非表示の行を除いて返す(決定の記録 0013)

    Task<IReadOnlyList<FieldBoss>> GetVisibleFieldBossesAsync(CancellationToken cancellationToken);

    Task<IReadOnlyList<SpawnPoint>> GetVisibleSpawnPointsAsync(CancellationToken cancellationToken);

    Task<IReadOnlyList<ShrinkZone>> GetVisibleShrinkZonesAsync(CancellationToken cancellationToken);

    Task<IReadOnlyList<SecondShrinkPoint>> GetVisibleSecondShrinkPointsAsync(CancellationToken cancellationToken);

    Task<IReadOnlyList<BasePoint>> GetVisibleBasePointsAsync(string mapId, CancellationToken cancellationToken);
}
