using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;

namespace NightreignTools.TestSupport;

/// <summary>
/// テストの WebApplicationFactory で、アプリの起動の順を決める。
/// WebApplicationFactory は、アプリの起動と並行してホストからサービスを読む。起動が先に失敗すると、破棄されたホストを読んで
/// ObjectDisposedException になり、起動の失敗の理由がテストに届かない。読み終えるまで、アプリの起動を待たせる。
/// 各サービスのテストのプロジェクトが、このファイルを取り込んで使う。
/// </summary>
internal static class OrderedHostStart
{
    /// <summary>
    /// ホストを組み立てて起動する。WebApplicationFactory の CreateHost から呼ぶ。
    /// </summary>
    /// <param name="builder">CreateHost が受け取ったホストの組み立て。</param>
    /// <returns>起動したホスト。起動に失敗したときは、アプリが投げた例外をそのまま投げる。</returns>
    public static IHost BuildAndStart(IHostBuilder builder)
    {
        var gate = new StartGate();
        builder.ConfigureServices(services => services.AddSingleton<IHostLifetime>(gate));

        var host = builder.Build();
        // StartAsync は、ホストからサービスを読み終えてから、起動の完了を待つ Task を返す
        var started = host.StartAsync();
        gate.Open();
        started.GetAwaiter().GetResult();
        return host;
    }

    /// <summary>
    /// 開けるまでアプリの起動を待たせる。ホストは、設定の確認より前に WaitForStartAsync を待つ。
    /// </summary>
    private sealed class StartGate : IHostLifetime
    {
        private readonly TaskCompletionSource _opened = new(TaskCreationOptions.RunContinuationsAsynchronously);

        public void Open() => _opened.TrySetResult();

        public Task WaitForStartAsync(CancellationToken cancellationToken) => _opened.Task.WaitAsync(cancellationToken);

        public Task StopAsync(CancellationToken cancellationToken) => Task.CompletedTask;
    }
}
