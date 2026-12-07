using NightreignTools.SharedKernel;

namespace NightreignTools.Master.Domain.Entities;

/// <summary>
/// 管理の画面で座標を登録し、直す、マップの上の場所の基底(開始地点、収縮候補地、第二収縮地点、拠点候補地)。
/// 識別子、非表示、名前の決まりは <see cref="ManagedMaster"/> に置き、ここには座標と半径の決まりだけを書く。
/// 入力の決まり(マスタの管理 3.4)はここにまとめ、4 つの種類で同じにする。
/// </summary>
public abstract class MapPlace : ManagedMaster
{
    public const decimal CoordinateMin = 0m;
    public const decimal CoordinateMax = 1024m;
    public const decimal RadiusMin = 10m;
    public const decimal RadiusMax = 512m;

    /// <summary>
    /// 座標と半径の小数の桁。
    /// 列は numeric(7,2) である
    /// </summary>
    private const int Scale = 2;

    public const string CoordinateMessage = "0 から 1024 の数を入れてください";
    public const string RadiusMessage = "10 から 512 の数を入れてください";

    /// <summary>
    /// 座標を確かめる。
    /// 0 以上 1024 以下で、小数は 2 桁まで
    /// </summary>
    /// <param name="value">入力の座標。</param>
    /// <returns>受け取った値。</returns>
    protected static decimal RequireCoordinate(decimal value) =>
        InRange(value, CoordinateMin, CoordinateMax) ? value : throw new BusinessRuleException(CoordinateMessage);

    /// <summary>
    /// 収縮の円の半径を確かめる。
    /// 10 以上 512 以下で、小数は 2 桁まで
    /// </summary>
    /// <param name="value">入力の半径。</param>
    /// <returns>受け取った値。</returns>
    protected static decimal RequireRadius(decimal value) =>
        InRange(value, RadiusMin, RadiusMax) ? value : throw new BusinessRuleException(RadiusMessage);

    private static bool InRange(decimal value, decimal min, decimal max) =>
        value >= min && value <= max && decimal.Round(value, Scale) == value;
}
