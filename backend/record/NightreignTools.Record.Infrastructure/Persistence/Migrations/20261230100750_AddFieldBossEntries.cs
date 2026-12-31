using System;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace NightreignTools.Record.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class AddFieldBossEntries : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "field_boss_entries",
                schema: "game",
                columns: table => new
                {
                    id = table.Column<int>(type: "integer", nullable: false, comment: "識別子。")
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    play_record_id = table.Column<int>(type: "integer", nullable: false, comment: "このフィールドボスを持つ記録の識別子。"),
                    base_point_id = table.Column<int>(type: "integer", nullable: false, comment: "強敵の拠点候補地の識別子。master-service の base_points の id で、種類が強敵のもの。"),
                    field_boss_id = table.Column<int>(type: "integer", nullable: false, comment: "フィールドボスの識別子。master-service の field_bosses の id。1 つの記録の違う場所に、同じフィールドボスが入ってもよい。"),
                    created_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false, defaultValueSql: "now()", comment: "行を作った日時(UTC)。データベースの既定値で入る。")
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_field_boss_entries", x => x.id);
                    table.ForeignKey(
                        name: "fk_field_boss_entries_play_records_play_record_id",
                        column: x => x.play_record_id,
                        principalSchema: "game",
                        principalTable: "play_records",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                },
                comment: "1 つの記録の中の、強敵の拠点候補地ごとの実際に出たフィールドボス(プレイ記録 5 章、決定の記録 0023)。フィールドボスを入れなかった強敵の行は作らない。拠点候補地とフィールドボスは master-service が持つので、識別子だけを持つ。");

            migrationBuilder.CreateIndex(
                name: "ix_field_boss_entries_play_record_id_base_point_id",
                schema: "game",
                table: "field_boss_entries",
                columns: new[] { "play_record_id", "base_point_id" },
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "field_boss_entries",
                schema: "game");
        }
    }
}
