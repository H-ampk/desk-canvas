# DeskCanvas への貢献

## 開発の流れ

1. 対象の Issue を読み、要求仕様と完了条件を確認する。
2. `main` から `issue-<番号>-<短い英語名>` ブランチを作る。原則として 1 Issue につき 1 ブランチとする。
3. スコープ内だけを変更する。設計が変わった場合は関連文書も更新する。
4. Pull Request を作る。本文に変更内容、テスト結果、関連 Issue を書く。
5. 必須 CI が成功していることを確認する。
6. メンテナーの明示的な承認があるまでマージしない。

## 禁止事項

- `main` への直接 push。リポジトリ作成時の初期コミットだけが例外である。
- force push（`--force` と `--force-with-lease` を含む）。
- Issue のスコープ外の変更。
- 未確定の仕様を、調査 Issue の結論なしに確定すること。
- 完了条件を満たしていない Issue に `Closes` を付けること。部分的な対応は `Refs` を使う。

## Pull Request 本文

次の見出しを含めてください。

```markdown
## 変更内容

## テスト結果

## 関連 Issue
```

関連 Issue では、完了条件をすべて満たすときだけ `Closes #<番号>` を使います。途中の変更は `Refs #<番号>` にします。

## ブランチ保護

`main` は Pull Request 経由の変更だけを受け付ける想定です。force push とブランチ削除も禁止します。必須ステータスチェックは、CI のワークフロー名が決まってから ruleset に追加します。個人リポジトリでは作者が自分の Pull Request を承認できないため、必須レビュー人数は 0 とし、承認は本ファイルの運用で行います。

設定手順の根拠は GitHub の ruleset 文書です。

- https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/creating-rulesets-for-a-repository
- https://docs.github.com/en/rest/repos/rules

## 言語

文書と Issue は日本語、コード上の識別子は英語です。

## 行動規範

相手の作業とレビューコメントを具体的に扱ってください。嫌がらせや、スコープを越えた無断の大規模変更は受け入れません。
