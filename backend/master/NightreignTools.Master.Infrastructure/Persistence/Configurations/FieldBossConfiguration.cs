using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using NightreignTools.Master.Domain.Entities;
using NightreignTools.Master.Infrastructure.Persistence.Seed;

namespace NightreignTools.Master.Infrastructure.Persistence.Configurations;

/// <summary>
/// フィールドボス。管理の画面で名前と分類を登録、修正し、非表示にする(マスタの管理 5 章)。
/// 座標を持たないので、マップの上の場所とは別の構成にする。
/// </summary>
internal sealed class FieldBossConfiguration : IEntityTypeConfiguration<FieldBoss>
{
    public void Configure(EntityTypeBuilder<FieldBoss> builder)
    {
        const string table = "field_bosses";
        builder.ToTable(table, t => t.HasCheckConstraint(
            $"ck_{table}_tier", $"tier IN ({string.Join(", ", FieldBossTiers.All.Select(tier => $"'{tier}'"))})"));
        builder.HasManagedMasterDefaults();
        // 同じ名前のボスが分類違いで出ることがありうるので、名前の重なりは制約で止めない(マスタの管理 5 章)
        builder.Property(b => b.NameJa).HasMaxLength(ManagedMaster.NameMaxLength);
        builder.Property(b => b.Tier).HasMaxLength(20);
        builder.HasData(FieldBossSeed.Rows);
    }
}
