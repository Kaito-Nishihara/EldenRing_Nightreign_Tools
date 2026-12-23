using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace NightreignTools.Master.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class AddFacilityTypes : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "facility_types",
                schema: "game",
                columns: table => new
                {
                    id = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: false, comment: "識別子。英小文字の固定の値。例: small_fort。"),
                    name_ja = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false, comment: "日本語の名前。"),
                    base_kind = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false, comment: "どの拠点候補地に出る施設か。major は大拠点、minor は小拠点。"),
                    has_attribute = table.Column<bool>(type: "boolean", nullable: false, comment: "属性を持つ施設か。大拠点の施設は出るボスの属性を持ち、小拠点の施設は持たない。"),
                    sort_order = table.Column<int>(type: "integer", nullable: false, comment: "画面の選択の欄での並び順。1 から(データベースの共通仕様 5.6)。"),
                    created_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false, defaultValueSql: "now()", comment: "行を作った日時(UTC)。データベースの既定値で入る。")
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_facility_types", x => x.id);
                    table.CheckConstraint("ck_facility_types_base_kind", "base_kind IN ('major', 'minor')");
                },
                comment: "施設の種類。拠点候補地にプレイごとに出る建物(小砦、教会など)で、記録が拠点候補地ごとに持つ(決定の記録 0022)。初期データだけで持ち、管理の画面では直さない。");

            migrationBuilder.InsertData(
                schema: "game",
                table: "facility_types",
                columns: new[] { "id", "base_kind", "created_at", "has_attribute", "name_ja", "sort_order" },
                values: new object[,]
                {
                    { "church", "minor", new DateTime(2026, 10, 17, 0, 0, 0, 0, DateTimeKind.Utc), false, "教会", 7 },
                    { "forge_village", "major", new DateTime(2026, 10, 17, 0, 0, 0, 0, DateTimeKind.Utc), true, "鍛冶村", 6 },
                    { "great_church", "major", new DateTime(2026, 10, 17, 0, 0, 0, 0, DateTimeKind.Utc), true, "大教会", 2 },
                    { "great_encampment", "major", new DateTime(2026, 10, 17, 0, 0, 0, 0, DateTimeKind.Utc), true, "大野営地", 3 },
                    { "ruins", "major", new DateTime(2026, 10, 17, 0, 0, 0, 0, DateTimeKind.Utc), true, "遺跡", 4 },
                    { "small_fort", "major", new DateTime(2026, 10, 17, 0, 0, 0, 0, DateTimeKind.Utc), true, "小砦", 1 },
                    { "sorcerers_rise", "minor", new DateTime(2026, 10, 17, 0, 0, 0, 0, DateTimeKind.Utc), false, "魔術師塔", 8 },
                    { "swamp", "major", new DateTime(2026, 10, 17, 0, 0, 0, 0, DateTimeKind.Utc), true, "湖沼", 5 },
                    { "village", "minor", new DateTime(2026, 10, 17, 0, 0, 0, 0, DateTimeKind.Utc), false, "村", 9 }
                });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "facility_types",
                schema: "game");
        }
    }
}
