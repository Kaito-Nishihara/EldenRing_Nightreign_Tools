using NightreignTools.ApiDoc;

// API の仕様書を作る(API の共通仕様 4.7)。
// 使い方: dotnet run --project tools/NightreignTools.ApiDoc -- <書き出す先のディレクトリ>
if (args.Length != 1)
{
    Console.Error.WriteLine("書き出す先のディレクトリを 1 つ渡してください。例: /src/docs/api");
    return 1;
}

var outputDirectory = args[0];
Directory.CreateDirectory(outputDirectory);

foreach (var api in ServiceApi.All)
{
    var path = Path.Combine(outputDirectory, $"{api.Service}.md");
    await File.WriteAllTextAsync(path, ApiDocumentWriter.Write(api.Service, await api.LoadOpenApiAsync()));
    Console.WriteLine($"{path} を書いた");
}

return 0;
