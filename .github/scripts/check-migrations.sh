#!/usr/bin/env bash
# マイグレーションの PR での検査(CI/CD と AWS への配置 6.3、AC-CD-01〜03)。
#   作り忘れ: モデルとマイグレーションが食い違う
#   書き換え: main にあるマイグレーションのファイルが変わった(モデルのスナップショットを除く)
#   壊す変更: 足したマイグレーションが表や列を消すか名前を変え、PR に db-breaking の印がない
# 使い方: check-migrations.sh <比べる元の ref> [壊す変更を許すなら true]
# backend/ で dotnet ef が使える状態(dotnet tool restore の後)で走らせる。
set -euo pipefail

base_ref="${1:?比べる元の ref(例: origin/main)を渡してください}"
allow_breaking="${2:-false}"
services=(master record relic)
failed=0

cd "$(git rev-parse --show-toplevel)"

migrations_dir() { echo "backend/$1/NightreignTools.${1^}.Infrastructure/Persistence/Migrations"; }

echo "== 作り忘れ(AC-CD-01)"
for service in "${services[@]}"; do
  # 食い違いがあるときも、ビルドに失敗したときも 0 以外で終わるので、出力の文言で見分ける
  output=$(cd backend && dotnet ef migrations has-pending-model-changes --project "$service/NightreignTools.${service^}.Infrastructure" 2>&1 || true)
  if grep -q "No changes have been made to the model" <<< "$output"; then
    echo "$service: 食い違いなし"
  elif grep -q "Changes have been made to the model" <<< "$output"; then
    echo "::error::$service: モデルの変更に対するマイグレーションがありません。add-migration の Skill の手順で足してください"
    failed=1
  else
    echo "$output" | tail -20
    echo "::error::$service: マイグレーションの検査を走らせられませんでした(ビルドの失敗など)"
    failed=1
  fi
done

echo "== 書き換え(AC-CD-02)"
for service in "${services[@]}"; do
  dir=$(migrations_dir "$service")
  # 変えた、消した、名前を変えたファイルを挙げる。足したファイルとモデルのスナップショットは除く
  rewritten=$(git diff --name-only --diff-filter=MDR "$base_ref"...HEAD -- "$dir" | grep -v 'ModelSnapshot\.cs$' || true)
  if [ -n "$rewritten" ]; then
    while read -r file; do
      echo "::error file=$file::main にあるマイグレーションを書き換えています。直すときは新しいマイグレーションを足してください"
    done <<< "$rewritten"
    failed=1
  else
    echo "$service: 書き換えなし"
  fi
done

echo "== 壊す変更(AC-CD-03)"
for service in "${services[@]}"; do
  dir=$(migrations_dir "$service")
  added=$(git diff --name-only --diff-filter=A "$base_ref"...HEAD -- "$dir" | grep -v -e '\.Designer\.cs$' -e 'ModelSnapshot\.cs$' || true)
  [ -z "$added" ] && { echo "$service: 足したマイグレーションなし"; continue; }
  while read -r file; do
    # 適用で走る Up だけを見る。Down は足した列を消すので、DropColumn がいつも入る
    hits=$(awk '/void Up\(/ { up = 1 } /void Down\(/ { up = 0 } up' "$file" | grep -nE '\.(DropTable|DropColumn|RenameColumn|RenameTable)\(' || true)
    if [ -n "$hits" ] && [ "$allow_breaking" != "true" ]; then
      echo "::error file=$file::表や列を消すか名前を変えています。互換の規則(6.3)に従って版を分け、PR に db-breaking の印を付けてください"
      echo "$hits"
      failed=1
    elif [ -n "$hits" ]; then
      echo "$file: 壊す変更があるが、db-breaking の印があるので通す"
    else
      echo "$file: 壊す変更なし"
    fi
  done <<< "$added"
done

exit "$failed"
