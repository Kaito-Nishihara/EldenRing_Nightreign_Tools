using System.ComponentModel;
using NightreignTools.Master.Application.Admin;
using NightreignTools.ServiceDefaults.ErrorHandling;

namespace NightreignTools.Master.Api.Endpoints;

/// <summary>
/// 管理用の API(マスタの管理 4.2)。管理用の鍵は Gateway が確かめるので、ここでは確かめない(決定の記録 0009)。
/// 行を消す API は作らない(決定の記録 0013)。
/// 4 つの種類を型引数で 1 つにまとめて登録すると、ASP.NET Core のルートの解析器が落ちてビルドが通らないので、種類ごとに具体的な型で登録する。
/// </summary>
public static class AdminEndpoints
{
    public static RouteGroupBuilder MapAdminEndpoints(this RouteGroupBuilder api)
    {
        var admin = api.MapGroup("/admin");

        var spawns = admin.MapGroup("/spawn-points");
        spawns.MapGet("/", (IMapPlaceAdmin<SaveSpawnPointRequest, AdminSpawnPointDto> s, CancellationToken ct) => s.ListAsync(ct))
            .WithAdminList("SpawnPoint", "開始地点");
        spawns.MapPost("/", async (SaveSpawnPointRequest request, IMapPlaceAdmin<SaveSpawnPointRequest, AdminSpawnPointDto> s, CancellationToken ct) =>
            TypedResults.Created((string?)null, await s.CreateAsync(request, ct)))
            .WithAdminCreate("SpawnPoint", "開始地点");
        spawns.MapPut("/{id:int}", ([Description("直す行の識別子。")] int id, SaveSpawnPointRequest request, IMapPlaceAdmin<SaveSpawnPointRequest, AdminSpawnPointDto> s, CancellationToken ct) =>
            s.UpdateAsync(id, request, ct))
            .WithAdminUpdate("SpawnPoint", "開始地点");

        var zones = admin.MapGroup("/shrink-zones");
        zones.MapGet("/", (IMapPlaceAdmin<SaveShrinkZoneRequest, AdminShrinkZoneDto> s, CancellationToken ct) => s.ListAsync(ct))
            .WithAdminList("ShrinkZone", "収縮候補地");
        zones.MapPost("/", async (SaveShrinkZoneRequest request, IMapPlaceAdmin<SaveShrinkZoneRequest, AdminShrinkZoneDto> s, CancellationToken ct) =>
            TypedResults.Created((string?)null, await s.CreateAsync(request, ct)))
            .WithAdminCreate("ShrinkZone", "収縮候補地");
        zones.MapPut("/{id:int}", ([Description("直す行の識別子。")] int id, SaveShrinkZoneRequest request, IMapPlaceAdmin<SaveShrinkZoneRequest, AdminShrinkZoneDto> s, CancellationToken ct) =>
            s.UpdateAsync(id, request, ct))
            .WithAdminUpdate("ShrinkZone", "収縮候補地");

        var points = admin.MapGroup("/second-shrink-points");
        points.MapGet("/", (IMapPlaceAdmin<SaveSecondShrinkPointRequest, AdminSecondShrinkPointDto> s, CancellationToken ct) => s.ListAsync(ct))
            .WithAdminList("SecondShrinkPoint", "第二収縮地点");
        points.MapPost("/", async (SaveSecondShrinkPointRequest request, IMapPlaceAdmin<SaveSecondShrinkPointRequest, AdminSecondShrinkPointDto> s, CancellationToken ct) =>
            TypedResults.Created((string?)null, await s.CreateAsync(request, ct)))
            .WithAdminCreate("SecondShrinkPoint", "第二収縮地点");
        points.MapPut("/{id:int}", ([Description("直す行の識別子。")] int id, SaveSecondShrinkPointRequest request, IMapPlaceAdmin<SaveSecondShrinkPointRequest, AdminSecondShrinkPointDto> s, CancellationToken ct) =>
            s.UpdateAsync(id, request, ct))
            .WithAdminUpdate("SecondShrinkPoint", "第二収縮地点");

        var bases = admin.MapGroup("/base-points");
        bases.MapGet("/", (IMapPlaceAdmin<SaveBasePointRequest, AdminBasePointDto> s, CancellationToken ct) => s.ListAsync(ct))
            .WithAdminList("BasePoint", "拠点候補地");
        bases.MapPost("/", async (SaveBasePointRequest request, IMapPlaceAdmin<SaveBasePointRequest, AdminBasePointDto> s, CancellationToken ct) =>
            TypedResults.Created((string?)null, await s.CreateAsync(request, ct)))
            .WithAdminCreate("BasePoint", "拠点候補地");
        bases.MapPut("/{id:int}", ([Description("直す行の識別子。")] int id, SaveBasePointRequest request, IMapPlaceAdmin<SaveBasePointRequest, AdminBasePointDto> s, CancellationToken ct) =>
            s.UpdateAsync(id, request, ct))
            .WithAdminUpdate("BasePoint", "拠点候補地");

        var fieldBosses = admin.MapGroup("/field-bosses");
        fieldBosses.MapGet("/", (IMapPlaceAdmin<SaveFieldBossRequest, AdminFieldBossDto> s, CancellationToken ct) => s.ListAsync(ct))
            .WithAdminList("FieldBoss", "フィールドボス");
        fieldBosses.MapPost("/", async (SaveFieldBossRequest request, IMapPlaceAdmin<SaveFieldBossRequest, AdminFieldBossDto> s, CancellationToken ct) =>
            TypedResults.Created((string?)null, await s.CreateAsync(request, ct)))
            .WithAdminCreate("FieldBoss", "フィールドボス");
        fieldBosses.MapPut("/{id:int}", ([Description("直す行の識別子。")] int id, SaveFieldBossRequest request, IMapPlaceAdmin<SaveFieldBossRequest, AdminFieldBossDto> s, CancellationToken ct) =>
            s.UpdateAsync(id, request, ct))
            .WithAdminUpdate("FieldBoss", "フィールドボス");

        return api;
    }

    // OpenAPI に載せる名前と説明と誤り。5 つの種類で文言をそろえるため、ここにまとめる

    private static void WithAdminList(this RouteHandlerBuilder endpoint, string name, string nameJa) =>
        endpoint.WithName($"AdminList{name}").WithSummary($"{nameJa}の一覧。非表示の行も入れる");

    private static void WithAdminCreate(this RouteHandlerBuilder endpoint, string name, string nameJa) =>
        endpoint.WithName($"AdminCreate{name}").WithSummary($"{nameJa}を登録し、作った行を返す")
            .Produces<ErrorResponse>(StatusCodes.Status400BadRequest);

    private static void WithAdminUpdate(this RouteHandlerBuilder endpoint, string name, string nameJa) =>
        endpoint.WithName($"AdminUpdate{name}").WithSummary($"{nameJa}を直し、直した行を返す。非表示と、表示に戻すのもこれで行う")
            .Produces<ErrorResponse>(StatusCodes.Status400BadRequest)
            .Produces<ErrorResponse>(StatusCodes.Status404NotFound);
}
