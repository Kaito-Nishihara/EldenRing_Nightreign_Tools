extern alias MasterApi;
extern alias RecordApi;
extern alias RelicApi;

using System.Text.Json.Nodes;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;
using NightreignTools.ServiceDefaults.Persistence;
using NightreignTools.ServiceDefaults.Security;

namespace NightreignTools.ApiDoc;

/// <summary>
/// 仕様書を作る 1 つのサービス。サービスを足すときは <see cref="All"/> に 1 行足す。
/// </summary>
/// <param name="Service">サービスの名前。仕様書のファイルの名前にも使う。例: master</param>
/// <param name="LoadOpenApiAsync">サービスの OpenAPI の文書を取り出す処理</param>
internal sealed record ServiceApi(string Service, Func<Task<JsonNode>> LoadOpenApiAsync)
{
    public static IReadOnlyList<ServiceApi> All { get; } =
    [
        new("master", LoadAsync<MasterApi::Program>),
        new("record", LoadAsync<RecordApi::Program>),
        new("relic", LoadAsync<RelicApi::Program>),
    ];

    /// <summary>
    /// サービスをこのプロセスの中で組み立て、OpenAPI の文書を取る。
    /// 実物と同じ組み立てを通すので、エンドポイントの登録の漏れも文書に表れる。
    /// </summary>
    /// <typeparam name="TProgram">サービスの入口。</typeparam>
    /// <returns>OpenAPI の文書の JSON。</returns>
    private static async Task<JsonNode> LoadAsync<TProgram>()
        where TProgram : class
    {
        await using var factory = new OpenApiFactory<TProgram>();
        using var client = factory.CreateClient();
        client.DefaultRequestHeaders.Add(ServiceKeyMiddleware.HeaderName, OpenApiFactory<TProgram>.ServiceKey);
        var json = await client.GetStringAsync("/openapi/v1.json");
        return JsonNode.Parse(json) ?? throw new InvalidOperationException("OpenAPI の文書が空です");
    }

    private sealed class OpenApiFactory<TProgram> : WebApplicationFactory<TProgram>
        where TProgram : class
    {
        // このプロセスの中だけで使う値。秘密ではない
        public const string ServiceKey = "api-doc";

        protected override void ConfigureWebHost(IWebHostBuilder builder)
        {
            // OpenAPI の文書は開発の環境でだけ出る(API の共通仕様 4.7)
            builder.UseEnvironment(Environments.Development);
            builder.UseContentRoot(AppContext.BaseDirectory);
            builder.UseSetting(ServiceKeyOptions.ConfigKey, ServiceKey);
            builder.UseSetting($"ConnectionStrings:{DatabaseOptions.ConnectionStringName}", "Host=localhost;Database=api_doc");
            builder.UseSetting("MASTER_SERVICE_URL", "http://localhost");
            builder.ConfigureLogging(logging => logging.ClearProviders());
            // データベースなしで文書を作れるよう、起動のときのマイグレーションを外す
            builder.ConfigureTestServices(services =>
            {
                foreach (var migration in services.Where(IsMigration).ToList())
                {
                    services.Remove(migration);
                }
            });
        }

        private static bool IsMigration(ServiceDescriptor service) =>
            service.ImplementationType is { IsGenericType: true } type
            && type.GetGenericTypeDefinition() == typeof(DatabaseMigrationService<>);
    }
}
