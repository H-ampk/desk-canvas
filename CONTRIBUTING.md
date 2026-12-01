# DeskCanvas への貢献

## 開発の流れ

1. 対象の Issue を読み、要求仕様と完了条件を確認する。
2. 作業ツリーに自分以外の未コミットの変更がないことを確認する。ある場合は上書きしない。
3. `main` から、次のいずれかのブランチを作る。原則として 1 Issue につき 1 ブランチ、1 Pull Request とする。
   - `feature/issue-{番号}-{概要}`
   - `fix/issue-{番号}-{概要}`
   - `research/issue-{番号}-{概要}`
   - `docs/issue-{番号}-{概要}`
   - `chore/issue-{番号}-{概要}`
   - `test/issue-{番号}-{概要}`
4. スコープ内だけを変更する。設計が変わった場合は関連文書も更新する。
5. Pull Request を作る。タイトルと本文は日本語とし、変更の目的、変更内容、テスト・検証結果、未対応事項、関連 Issue を書く。
6. 必須 CI が整備されている場合は、すべての必須チェックが成功するまでマージしない。
7. ユーザーの明示的な承認があるまでマージしない。

概要は短い英語にします。例: `docs/issue-38-github-workflow`。

## 禁止事項

- `main` への直接 push。すべての変更は作業ブランチと Pull Request を経由する。
- force push（`--force` と `--force-with-lease` を含む）。
- Issue のスコープ外の変更。
- 他の作業者やユーザーの未コミットの変更を上書きすること。
- 未確定の仕様を、調査 Issue の結論なしに確定すること。
- 完了条件を満たしていない Issue に `Closes` を付けること。部分的な対応は `Refs` を使う。
- 未実施のテストを成功済みと書くこと。

## Pull Request 本文

テンプレートは [.github/pull_request_template.md](.github/pull_request_template.md) です。関連 Issue では、完了条件をすべて満たすときだけ `Closes #<番号>` を使います。途中の変更は `Refs #<番号>` にします。

## ブランチ保護

`main` を対象にした ruleset で、次を有効にします。

- Pull Request を必須にする。
- force push を禁止する。
- ブランチの削除を禁止する。
- レビューコメントの解決を必須にする。
- 必須承認者数は 0 にする。個人リポジトリでは作者が自分の Pull Request を承認できないため、人数ではゲートせず、上記の明示的な承認を運用で行う。
- bypass 対象は設定しない。
- 必須ステータスチェックは、CI が整備されジョブ名が決まってから追加する。未整備のチェックは必須にしない。

設定の根拠は GitHub の ruleset 文書です。

- https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/creating-rulesets-for-a-repository
- https://docs.github.com/en/rest/repos/rules

## 言語

文書、Issue、Pull Request は日本語です。コード上の識別子とコミットメッセージは英語です。

## 行動規範

相手の作業とレビューコメントを具体的に扱ってください。嫌がらせ、スコープを越えた無断の変更、他人の未コミットの変更の上書きは受け入れません。
