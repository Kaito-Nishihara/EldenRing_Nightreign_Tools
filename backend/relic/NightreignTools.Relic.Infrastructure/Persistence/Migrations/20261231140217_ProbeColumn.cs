using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace NightreignTools.Relic.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class ProbeColumn : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "probe",
                schema: "game",
                table: "relic_effect_categories",
                type: "text",
                nullable: true,
                comment: "SQL の成果物を確かめるための一時的な列(後で消す)。");

            migrationBuilder.UpdateData(
                schema: "game",
                table: "relic_effect_categories",
                keyColumn: "id",
                keyValue: "arts_gauge",
                column: "probe",
                value: null);

            migrationBuilder.UpdateData(
                schema: "game",
                table: "relic_effect_categories",
                keyColumn: "id",
                keyValue: "attack",
                column: "probe",
                value: null);

            migrationBuilder.UpdateData(
                schema: "game",
                table: "relic_effect_categories",
                keyColumn: "id",
                keyValue: "cut_rate",
                column: "probe",
                value: null);

            migrationBuilder.UpdateData(
                schema: "game",
                table: "relic_effect_categories",
                keyColumn: "id",
                keyValue: "other",
                column: "probe",
                value: null);

            migrationBuilder.UpdateData(
                schema: "game",
                table: "relic_effect_categories",
                keyColumn: "id",
                keyValue: "recovery",
                column: "probe",
                value: null);

            migrationBuilder.UpdateData(
                schema: "game",
                table: "relic_effect_categories",
                keyColumn: "id",
                keyValue: "starting_item",
                column: "probe",
                value: null);

            migrationBuilder.UpdateData(
                schema: "game",
                table: "relic_effect_categories",
                keyColumn: "id",
                keyValue: "stat",
                column: "probe",
                value: null);

            migrationBuilder.UpdateData(
                schema: "game",
                table: "relic_effect_categories",
                keyColumn: "id",
                keyValue: "status_resist",
                column: "probe",
                value: null);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "probe",
                schema: "game",
                table: "relic_effect_categories");
        }
    }
}
