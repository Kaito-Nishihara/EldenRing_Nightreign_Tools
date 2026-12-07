using System;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace NightreignTools.Master.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class AddFieldBosses : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "field_bosses",
                schema: "game",
                columns: table => new
                {
                    id = table.Column<int>(type: "integer", nullable: false, comment: "識別子。初期データは 1000 以下、管理の画面で足した行は 1001 から。")
                        .Annotation("Npgsql:IdentitySequenceOptions", "'1001', '1', '', '', 'False', '1'")
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    name_ja = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false, comment: "日本語の名前。"),
                    tier = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false, comment: "分類。normal は通常のフィールドボス、dreadful は恐るべき強敵。"),
                    hidden_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: true, comment: "非表示にした日時。null は表示中。"),
                    created_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false, defaultValueSql: "now()", comment: "行を作った日時(UTC)。データベースの既定値で入る。")
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_field_bosses", x => x.id);
                    table.CheckConstraint("ck_field_bosses_tier", "tier IN ('normal', 'dreadful')");
                },
                comment: "強敵の場所に出るフィールドボス。通常のフィールドボスと恐るべき強敵の分類を持つ。出るボスは毎回変わるので、場所とは結び付けない(決定の記録 0019)。");

            migrationBuilder.InsertData(
                schema: "game",
                table: "field_bosses",
                columns: new[] { "id", "created_at", "hidden_at", "name_ja", "tier" },
                values: new object[,]
                {
                    { 1, new DateTime(2026, 10, 17, 0, 0, 0, 0, DateTimeKind.Utc), null, "亜人の女王", "normal" },
                    { 2, new DateTime(2026, 10, 17, 0, 0, 0, 0, DateTimeKind.Utc), null, "黄金カバ", "normal" },
                    { 3, new DateTime(2026, 10, 17, 0, 0, 0, 0, DateTimeKind.Utc), null, "王配の赤狼", "normal" },
                    { 4, new DateTime(2026, 10, 17, 0, 0, 0, 0, DateTimeKind.Utc), null, "黒き刃の刺客", "normal" },
                    { 5, new DateTime(2026, 10, 17, 0, 0, 0, 0, DateTimeKind.Utc), null, "ザミェルの古英雄", "normal" },
                    { 6, new DateTime(2026, 10, 17, 0, 0, 0, 0, DateTimeKind.Utc), null, "獅子の混種", "normal" },
                    { 7, new DateTime(2026, 10, 17, 0, 0, 0, 0, DateTimeKind.Utc), null, "接ぎ木の貴公子", "normal" },
                    { 8, new DateTime(2026, 10, 17, 0, 0, 0, 0, DateTimeKind.Utc), null, "ミランダフラワー", "normal" },
                    { 9, new DateTime(2026, 10, 17, 0, 0, 0, 0, DateTimeKind.Utc), null, "夜の騎兵", "normal" },
                    { 10, new DateTime(2026, 10, 17, 0, 0, 0, 0, DateTimeKind.Utc), null, "王族の幽鬼", "normal" },
                    { 11, new DateTime(2026, 10, 17, 0, 0, 0, 0, DateTimeKind.Utc), null, "老獅子", "normal" },
                    { 12, new DateTime(2026, 10, 17, 0, 0, 0, 0, DateTimeKind.Utc), null, "黄金樹の化身", "dreadful" },
                    { 13, new DateTime(2026, 10, 17, 0, 0, 0, 0, DateTimeKind.Utc), null, "カーリアの親衛騎士", "dreadful" },
                    { 14, new DateTime(2026, 10, 17, 0, 0, 0, 0, DateTimeKind.Utc), null, "丘陵の飛竜", "dreadful" },
                    { 15, new DateTime(2026, 10, 17, 0, 0, 0, 0, DateTimeKind.Utc), null, "黒き剣の眷属", "dreadful" },
                    { 16, new DateTime(2026, 10, 17, 0, 0, 0, 0, DateTimeKind.Utc), null, "死儀礼の鳥", "dreadful" },
                    { 17, new DateTime(2026, 10, 17, 0, 0, 0, 0, DateTimeKind.Utc), null, "鈴玉狩り", "dreadful" },
                    { 18, new DateTime(2026, 10, 17, 0, 0, 0, 0, DateTimeKind.Utc), null, "祖霊", "dreadful" },
                    { 19, new DateTime(2026, 10, 17, 0, 0, 0, 0, DateTimeKind.Utc), null, "爛れた樹霊", "dreadful" },
                    { 20, new DateTime(2026, 10, 17, 0, 0, 0, 0, DateTimeKind.Utc), null, "ツリーガード", "dreadful" },
                    { 21, new DateTime(2026, 10, 17, 0, 0, 0, 0, DateTimeKind.Utc), null, "溶岩土竜", "dreadful" },
                    { 22, new DateTime(2026, 10, 17, 0, 0, 0, 0, DateTimeKind.Utc), null, "竜のツリーガード", "dreadful" }
                });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "field_bosses",
                schema: "game");
        }
    }
}
