using System.Net.Http.Json;
using System.Text.Json;
using Microsoft.Extensions.Logging;
using NightreignTools.Record.Application.Masters;
using NightreignTools.SharedKernel;
using Polly.CircuitBreaker;
using Polly.Timeout;

namespace NightreignTools.Record.Infrastructure.Masters;

/// <summary>
/// master-service の内部の API(マスタの管理 4.4)を呼ぶクライアント(サービスの共通構成 5.5)。
/// 呼び先、サービス間キー、期限と再試行は、登録のとき(<see cref="DependencyInjection"/>)に HttpClient に付ける。
/// 応答がない、5xx、応答の形が読めないときは、<see cref="ServiceUnavailableException"/>(503)にする。
/// master-service は 1 つの配列を <see cref="MaxIdsPerArray"/> 件までしか受けないので、超える配列は分けて送り、応答をつなぐ。
/// </summary>
/// <param name="http">呼び先とサービス間キー、期限と再試行を付けた HttpClient。</param>
/// <param name="logger">master-service が返した誤りの状態と、呼べなかったことを書くログ。</param>
internal sealed class MasterDirectoryClient(HttpClient http, ILogger<MasterDirectoryClient> logger) : IMasterDirectory
{
    public const string ResolvePath = "internal/v1/references/resolve";
    public const string UnavailableMessage = "マスタのサービスに接続できません。時間をおいてやり直してください";

    /// <summary>
    /// master-service が 1 つの配列で受ける識別子の数の上限(マスタの管理 4.4)。
    /// </summary>
    public const int MaxIdsPerArray = 100;

    public async Task<MasterReferences> ResolveAsync(MasterReferenceQuery query, CancellationToken ct)
    {
        // 拠点候補地のように、記録の側で 2 つの入力をまとめた配列は上限を超えることがある。
        // 超えたまま送ると master-service が 400 を返し、入力の誤りが 503 に化けるので、分けて送る
        var chunkCount = new[]
        {
            query.BossIds.Count, query.JihenIds.Count, query.SpawnPointIds.Count, query.ZoneIds.Count,
            query.SecondShrinkPointIds.Count, query.NightBossIds.Count, query.BasePointIds.Count,
            query.FacilityTypeIds.Count, query.FieldBossIds.Count,
        }.Max(count => (count + MaxIdsPerArray - 1) / MaxIdsPerArray);

        if (chunkCount <= 1)
        {
            return await ResolveOnceAsync(query, ct);
        }

        var results = new List<MasterReferences>(chunkCount);
        for (var index = 0; index < chunkCount; index++)
        {
            results.Add(await ResolveOnceAsync(ChunkOf(query, index), ct));
        }

        return Merge(results);
    }

    /// <summary>
    /// 1 回だけ master-service を呼ぶ。
    /// </summary>
    /// <param name="query">送る識別子。どの配列も <see cref="MaxIdsPerArray"/> 件まで。</param>
    /// <param name="ct">取り消しの合図。</param>
    /// <returns>master-service が見つけた行。</returns>
    private async Task<MasterReferences> ResolveOnceAsync(MasterReferenceQuery query, CancellationToken ct)
    {
        try
        {
            using var response = await http.PostAsJsonAsync(ResolvePath, query, ct);
            if (!response.IsSuccessStatusCode)
            {
                // 4xx は設定の誤り(サービス間キーの食い違いなど)なので、5xx より重く出す
                var level = (int)response.StatusCode >= 500 ? LogLevel.Warning : LogLevel.Error;
                logger.Log(level, "master-service が {Status} を返しました", (int)response.StatusCode);
                throw new ServiceUnavailableException(UnavailableMessage);
            }

            return await response.Content.ReadFromJsonAsync<MasterReferences>(ct)
                ?? throw new ServiceUnavailableException(UnavailableMessage);
        }
        catch (Exception ex) when (IsUnavailable(ex, ct))
        {
            logger.LogWarning(ex, "master-service を呼べませんでした");
            throw new ServiceUnavailableException(UnavailableMessage, ex);
        }
    }

    /// <summary>
    /// 各配列の <paramref name="index"/> 番目の区切りだけを持つ問い合わせを作る。
    /// 区切りの残りがない配列は空にする。
    /// </summary>
    /// <param name="query">分ける前の問い合わせ。</param>
    /// <param name="index">何番目の区切りか。0 から数える。</param>
    /// <returns>どの配列も <see cref="MaxIdsPerArray"/> 件までの問い合わせ。</returns>
    private static MasterReferenceQuery ChunkOf(MasterReferenceQuery query, int index)
    {
        List<T> Take<T>(IReadOnlyCollection<T> ids) => ids.Skip(index * MaxIdsPerArray).Take(MaxIdsPerArray).ToList();

        return new MasterReferenceQuery(
            Take(query.BossIds), Take(query.JihenIds), Take(query.SpawnPointIds), Take(query.ZoneIds),
            Take(query.SecondShrinkPointIds), Take(query.NightBossIds), Take(query.BasePointIds),
            Take(query.FacilityTypeIds), Take(query.FieldBossIds));
    }

    /// <summary>
    /// 分けて引いた応答を 1 つにつなぐ。
    /// 区切りの間で識別子は重ならないので、重なりは除かない。
    /// </summary>
    /// <param name="results">区切りごとの応答。</param>
    /// <returns>すべての区切りで見つかった行。</returns>
    private static MasterReferences Merge(IReadOnlyList<MasterReferences> results) => new(
        results.SelectMany(r => r.Bosses).ToList(),
        results.SelectMany(r => r.Jihen).ToList(),
        results.SelectMany(r => r.SpawnPoints).ToList(),
        results.SelectMany(r => r.Zones).ToList(),
        results.SelectMany(r => r.SecondShrinkPoints).ToList(),
        results.SelectMany(r => r.NightBosses).ToList(),
        results.SelectMany(r => r.BasePoints).ToList(),
        results.SelectMany(r => r.FacilityTypes).ToList(),
        results.SelectMany(r => r.FieldBosses).ToList());

    /// <summary>
    /// 応答がないことを表す例外か。
    /// 呼んだ側が取り消したときは含めない。
    /// </summary>
    /// <param name="ex">呼び出しで起きた例外。</param>
    /// <param name="ct">呼んだ側の取り消しの合図。</param>
    /// <returns>応答がないことを表すなら true。</returns>
    private static bool IsUnavailable(Exception ex, CancellationToken ct) => ex switch
    {
        HttpRequestException or TimeoutRejectedException or BrokenCircuitException or JsonException => true,
        TaskCanceledException => !ct.IsCancellationRequested,
        _ => false,
    };
}
