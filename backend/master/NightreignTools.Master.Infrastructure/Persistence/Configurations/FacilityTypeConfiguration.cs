using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using NightreignTools.Master.Domain.Entities;
using NightreignTools.Master.Infrastructure.Persistence.Seed;

namespace NightreignTools.Master.Infrastructure.Persistence.Configurations;

/// <summary>
/// 施設の種類(マスタの管理 5 章)。
/// 記録から識別子で参照されるので、地変と同じく文字の識別子を固定の値で持つ。
/// </summary>
internal sealed class FacilityTypeConfiguration : IEntityTypeConfiguration<FacilityType>
{
    public void Configure(EntityTypeBuilder<FacilityType> builder)
    {
        const string table = "facility_types";
        // 施設が出るのは大拠点と小拠点だけなので、強敵と固定は許さない
        builder.ToTable(table, t => t.HasCheckConstraint(
            $"ck_{table}_base_kind", $"base_kind IN ('{BasePointKinds.Major}', '{BasePointKinds.Minor}')"));
        builder.Property(f => f.Id).HasMaxLength(50);
        builder.Property(f => f.NameJa).HasMaxLength(100);
        builder.Property(f => f.BaseKind).HasMaxLength(20);
        builder.HasData(FacilityTypeSeed.Rows);
    }
}
