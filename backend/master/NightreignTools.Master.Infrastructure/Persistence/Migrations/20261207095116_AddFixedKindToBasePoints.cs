using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace NightreignTools.Master.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class AddFixedKindToBasePoints : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropCheckConstraint(
                name: "ck_base_points_kind",
                schema: "game",
                table: "base_points");

            migrationBuilder.AlterTable(
                name: "base_points",
                schema: "game",
                comment: "拠点候補地。マップ(通常か地変)ごとに持ち、大拠点、小拠点、強敵、固定の種類を持つ(決定の記録 0018、0021)。その場所に出る施設の種類は持たない(決定の記録 0010)。",
                oldComment: "拠点候補地。マップ(通常か地変)ごとに持ち、大拠点、小拠点、強敵の種類を持つ(決定の記録 0018)。その場所に出る施設の種類は持たない(決定の記録 0010)。");

            migrationBuilder.AlterColumn<string>(
                name: "name_ja",
                schema: "game",
                table: "base_points",
                type: "character varying(100)",
                maxLength: 100,
                nullable: true,
                comment: "日本語の名前。null は名前なし。種類が固定のときは必ず持つ。",
                oldClrType: typeof(string),
                oldType: "character varying(100)",
                oldMaxLength: 100,
                oldNullable: true,
                oldComment: "日本語の名前。null は名前なし。");

            migrationBuilder.AlterColumn<string>(
                name: "kind",
                schema: "game",
                table: "base_points",
                type: "character varying(20)",
                maxLength: 20,
                nullable: false,
                defaultValue: "major",
                comment: "拠点の種類。major は大拠点、minor は小拠点、field_boss は強敵、fixed は毎回同じ場所にある拠点。",
                oldClrType: typeof(string),
                oldType: "character varying(20)",
                oldMaxLength: 20,
                oldDefaultValue: "major",
                oldComment: "拠点の種類。major は大拠点、minor は小拠点、field_boss は強敵。");

            migrationBuilder.AddCheckConstraint(
                name: "ck_base_points_kind",
                schema: "game",
                table: "base_points",
                sql: "kind IN ('major', 'minor', 'field_boss', 'fixed')");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropCheckConstraint(
                name: "ck_base_points_kind",
                schema: "game",
                table: "base_points");

            migrationBuilder.AlterTable(
                name: "base_points",
                schema: "game",
                comment: "拠点候補地。マップ(通常か地変)ごとに持ち、大拠点、小拠点、強敵の種類を持つ(決定の記録 0018)。その場所に出る施設の種類は持たない(決定の記録 0010)。",
                oldComment: "拠点候補地。マップ(通常か地変)ごとに持ち、大拠点、小拠点、強敵、固定の種類を持つ(決定の記録 0018、0021)。その場所に出る施設の種類は持たない(決定の記録 0010)。");

            migrationBuilder.AlterColumn<string>(
                name: "name_ja",
                schema: "game",
                table: "base_points",
                type: "character varying(100)",
                maxLength: 100,
                nullable: true,
                comment: "日本語の名前。null は名前なし。",
                oldClrType: typeof(string),
                oldType: "character varying(100)",
                oldMaxLength: 100,
                oldNullable: true,
                oldComment: "日本語の名前。null は名前なし。種類が固定のときは必ず持つ。");

            migrationBuilder.AlterColumn<string>(
                name: "kind",
                schema: "game",
                table: "base_points",
                type: "character varying(20)",
                maxLength: 20,
                nullable: false,
                defaultValue: "major",
                comment: "拠点の種類。major は大拠点、minor は小拠点、field_boss は強敵。",
                oldClrType: typeof(string),
                oldType: "character varying(20)",
                oldMaxLength: 20,
                oldDefaultValue: "major",
                oldComment: "拠点の種類。major は大拠点、minor は小拠点、field_boss は強敵、fixed は毎回同じ場所にある拠点。");

            migrationBuilder.AddCheckConstraint(
                name: "ck_base_points_kind",
                schema: "game",
                table: "base_points",
                sql: "kind IN ('major', 'minor', 'field_boss')");
        }
    }
}
