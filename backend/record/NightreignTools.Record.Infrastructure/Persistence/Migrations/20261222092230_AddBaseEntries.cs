using System;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace NightreignTools.Record.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class AddBaseEntries : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "base_entries",
                schema: "game",
                columns: table => new
                {
                    id = table.Column<int>(type: "integer", nullable: false, comment: "識別子。")
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    play_record_id = table.Column<int>(type: "integer", nullable: false, comment: "この施設を持つ記録の識別子。"),
                    base_point_id = table.Column<int>(type: "integer", nullable: false, comment: "拠点候補地の識別子。master-service の base_points の id で、大拠点か小拠点のもの。"),
                    facility_type_id = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: false, comment: "施設の種類の識別子。master-service の facility_types の id。"),
                    attribute = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: true, comment: "属性の識別子。夜の王の弱点の識別子にそろえる。null は属性なし。"),
                    created_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false, defaultValueSql: "now()", comment: "行を作った日時(UTC)。データベースの既定値で入る。")
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_base_entries", x => x.id);
                    table.CheckConstraint("ck_base_entries_attribute", "attribute IS NULL OR attribute IN ('fire', 'magic', 'holy', 'lightning', 'frost', 'poison', 'scarlet_rot', 'bleed', 'sleep', 'madness', 'death')");
                    table.ForeignKey(
                        name: "fk_base_entries_play_records_play_record_id",
                        column: x => x.play_record_id,
                        principalSchema: "game",
                        principalTable: "play_records",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                },
                comment: "1 つの記録の中の、拠点候補地ごとの実際に出た施設(プレイ記録 5 章、決定の記録 0022)。施設を入れなかった拠点候補地の行は作らない。拠点候補地と施設の種類は master-service が持つので、識別子だけを持つ。");

            migrationBuilder.CreateIndex(
                name: "ix_base_entries_play_record_id_base_point_id",
                schema: "game",
                table: "base_entries",
                columns: new[] { "play_record_id", "base_point_id" },
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "base_entries",
                schema: "game");
        }
    }
}
