using Microsoft.EntityFrameworkCore.Migrations;

namespace NightreignTools.Record.Infrastructure.Persistence.Migrations;

/// <summary>
/// 壊す変更の検査が落ちるかを確かめる一時的なマイグレーション(次のコミットで消す)。
/// </summary>
public partial class ProbeDrop : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder) =>
        migrationBuilder.DropColumn(name: "probe", schema: "game", table: "play_records");

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
    }
}
