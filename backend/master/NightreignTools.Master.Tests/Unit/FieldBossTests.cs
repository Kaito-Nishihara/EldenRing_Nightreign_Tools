using NightreignTools.Master.Domain.Entities;
using NightreignTools.SharedKernel;

namespace NightreignTools.Master.Tests.Unit;

/// <summary>
/// フィールドボスの入力の決まり(マスタの管理 3.4、決定の記録 0019)。
/// API から見た 400 の応答(AC-ADM-33、AC-ADM-34)は、管理の API のテストで確かめる。
/// </summary>
public class FieldBossTests
{
    [Fact]
    public void フィールドボスを作ると名前の前後の空白を除き分類を持つ()
    {
        var boss = FieldBoss.Create(" 黄金樹の化身 ", " dreadful ");

        Assert.Equal("黄金樹の化身", boss.NameJa);
        Assert.Equal(FieldBossTiers.Dreadful, boss.Tier);
        Assert.False(boss.IsHidden);
    }

    [Theory]
    [InlineData(null)]
    [InlineData("")]
    [InlineData("unknown")]
    [InlineData("field_boss")]
    public void 分類がnormalとdreadfulのどちらでもなければ400にする(string? tier)
    {
        var error = Assert.Throws<BusinessRuleException>(() => FieldBoss.Create("試しのボス", tier));

        Assert.Equal(FieldBoss.TierRequiredMessage, error.Message);
    }

    [Theory]
    [InlineData(null)]
    [InlineData("")]
    [InlineData("  ")]
    public void 名前が空なら400にする(string? name)
    {
        var error = Assert.Throws<BusinessRuleException>(() => FieldBoss.Create(name, FieldBossTiers.Normal));

        Assert.Equal(ManagedMaster.NameRequiredMessage, error.Message);
    }

    [Fact]
    public void 直すときに決まりに反すれば何も変えない()
    {
        var boss = FieldBoss.Create("老獅子", FieldBossTiers.Normal);

        Assert.Throws<BusinessRuleException>(() => boss.Update("祖霊", "unknown"));

        Assert.Equal(("老獅子", FieldBossTiers.Normal), (boss.NameJa, boss.Tier));
    }
}
