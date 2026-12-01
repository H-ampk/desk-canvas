# 技術調査

本書は 2026-12-01 時点の公開資料に基づく。実装の成否は、対応する技術検証 Issue で Windows 実機を使って確認する。資料調査だけでは透過とクリック透過を確定しない。

## 既存のゲームエンジンと類似製品

| 系統 | 例 | DeskCanvas との関係 |
| --- | --- | --- |
| 汎用 2D エンジン | PixiJS、Phaser | 描画とシーン管理は参考になる。デスクトップのクリック透過やウィンドウ方針は持たない。PixiJS は Canvas / WebGL に寄る。https://pixijs.com/ https://phaser.io/ |
| デスクトップマスコット | shimeji（Java 実装が広く知られる）、自作の Electron オーバーレイ | 透過ウィンドウとクリック透過が中心機能である。シーンを JSON で編集するノーコード基盤ではない。 |
| ウィジェット / 壁紙 | Rainmeter、Lively Wallpaper、Wallpaper Engine、DeskX | デスクトップへの重畳と動画壁紙の実例。壁紙背面への埋め込みは Windows シェルの内部構造に依存する実装が多い。https://www.rainmeter.net/ https://github.com/rocksdanister/lively https://github.com/Felix-au/DeskX-Wallpaper-Engine |
| Electron の壁紙補助 | electron-wallpaper、electron-as-wallpaper | Windows 専用。`Progman` へ未文書のメッセージを送り、`WorkerW` へ `SetParent` する。https://github.com/robinwassen/electron-wallpaper https://github.com/meslzy/electron-as-wallpaper |

v0.1.0 は、これらのジャンル実装を取り込まない。重なるのは「透過したホストの上で 2D 素材を置く」までに限る。

汎用エンジンを丸ごと採用しない理由は、デスクトップの入力透過とファイル境界がホスト側の問題であり、エンジン本体に置くと OS 依存がドメインへ染み出すためである。描画ライブラリを `packages/renderer` の内部に閉じ込める余地は残す。

## 技術スタックの比較

### TypeScript

採用する。シーン、IPC、公開ライブラリの境界を型で表せ、利用者がライブラリとして読むときも同じ型を使える。代替の JavaScript 直書きは、スキーマと実装の乖離をテストだけに頼ることになる。

### Electron

v0.1.0 のデスクトップ実行環境として採用する。根拠は本書の「Issue #2」である。透過、半透明の合成、最前面、通常操作との両立を、Electron 45.5.0 の検証ウィンドウで確認した。クリック透過は未確認で、Issue #3 に残す。エディターを Electron で包むかは、ここには含めない。

採用を検討する理由:

- Windows でフレームなし透過ウィンドウを作る API がある。`transparent` は Windows ではフレームなしが条件である。https://www.electronjs.org/docs/latest/api/structures/base-window-options
- `setAlwaysOnTop`、`setIgnoreMouseEvents`、`screen` モジュールがある。https://www.electronjs.org/docs/latest/api/browser-window
- Chromium が PNG のアルファと MP4 再生を持つ。

主な代替:

- Tauri: 配布物は小さい。WebView2 上の透過、ヒットテスト、動画の組み合わせは別途検証が必要で、v0.1.0 の未知数を増やす。
- 素の Win32 / WPF: クリック透過の制御は直接的だが、TypeScript のノーコードエディターと実装言語が割れる。

透過ウィンドウの実機確認は Issue #2 で満たした。オブジェクト上のクリックと、オブジェクト外のクリックがデスクトップへ届くことは Issue #3 の完了条件である。MP4 のループと、DPI での座標の一致は、それぞれの検証 Issue が終わるまで未確定である。

### React と Vite

エディターの第一候補にする。フォーム、一覧、プロパティ編集の構成に合い、Vite は npm workspaces と相性がよい。デスクトップ実行環境の描画まで React にするかは、描画方式 Issue の結論を待つ。実行環境は、シーンから DOM を生成する薄いレンダラーでも要件を満たせる。

代替は、エディターもバニラ DOM にすることである。依存は減るが、プロパティ編集 UI の実装量が増える。

### DOM / Canvas API

比較は次のとおりである。選定は描画方式 Issue で行う。

| 方式 | PNG アルファ | MP4 ループ | ヒットテスト | 懸念 |
| --- | --- | --- | --- | --- |
| DOM（`img` と `video`） | スタイルと画像のアルファで扱える | `loop` 属性で扱える | 要素の矩形、または透過ピクセルの別判定 | オブジェクト数が極端に増えると DOM コストが増える。v0.1.0 の規模では第一候補 |
| Canvas 2D | `drawImage` で扱える | 動画フレームを毎フレーム描画する | 自前の当たり判定が必要 | ループと音声、復号の寿命管理を自前に近い形で持つ |
| WebGL（PixiJS など） | 得意 | 動画テクスチャは追加実装 | 自前 | v0.1.0 の要件に対して導入量が多い |

初期の推奨は、DOM を第一候補、Canvas 2D を代替とすることである。理由は、要件が「少数の PNG と MP4 を置き、一部だけクリックを受ける」であり、ゲームループやバッチ描画を必須にしていないためである。オブジェクト数が性能計測で問題になったとき、`renderer` の内部だけを差し替える。

### Zod

シーン JSON の実行時検証の第一候補である。TypeScript の型だけでは、読み込んだ JSON を検証できない。代替は Ajv と JSON Schema を直接書くことである。公開するスキーマファイルが先に必要になった場合は Ajv 側を再評価する。

### Vitest と Playwright

Vitest は `core` と `schema` のユニットテストに使う候補である。Node 上で動き、Vite と同じ変換系を使える。

Playwright はエディターの E2E 候補である。Electron 専用の操作試験は、Playwright の Electron 対応状況を E2E 環境 Issue で確認し、足りなければ Electron のテストランナーを限定的に使う。透過ウィンドウのクリックが OS へ抜ける試験は、ブラウザ E2E では代替できないため、Windows 実機確認に分ける。

### npm workspaces と GitHub Actions

モノレポの依存方向をパッケージ境界で守るため、npm workspaces を採用する。pnpm はディスク効率がよい代替だが、初期のツールチェーンを増やす理由が今はない。

CI は GitHub Actions を使う。初期ワークフローは、型チェック、ユニットテスト、エディターの E2E を想定する。名前が決まってから、ruleset の必須チェックへ登録する。

## Windows 固有の制約

### 透過ウィンドウ

Electron の `transparent: true` は、Windows ではフレームなしウィンドウでないと機能しない。現行のコンストラクタ説明はそれだけを条件にしている。Electron 35 のリリースノートは、対応する Windows 10 以降では DWM 合成を無効化できず、`isAeroGlassEnabled()` は常に `true` だと説明している。詳細は本書の Issue #2 に書いた。

- https://www.electronjs.org/docs/latest/tutorial/window-customization
- https://www.electronjs.org/docs/latest/api/structures/base-window-options

### クリック透過

`setIgnoreMouseEvents(true, { forward: true })` は、ウィンドウ全体のマウスを背面へ渡しつつ、移動イベントを Chromium へ届ける。公式チュートリアルは、要素の `mouseenter` / `mouseleave` でこの切替を行う例を示している。

- https://www.electronjs.org/docs/latest/api/browser-window
- https://www.electronjs.org/docs/latest/tutorial/window-customization

Windows では、完全に透明な領域がヒットテストを受けない挙動が報告されている。回避として、ごく小さい不透明色 `backgroundColor: '#01FFFFFF'` を置く例がある。この回避は「透明な余白もクリックを受ける」方向であり、DeskCanvas の「余白は通す」要件と対立し得る。したがって、この色を要件の解決策としては採用せず、実機検証で切り分ける。

- https://github.com/electron/electron/issues/30116
- https://github.com/electron/electron/issues/1335

`setShape` は Windows で実験的であり、形状の外は描画も入力も落ちる。当たり領域の更新頻度が高い用途に載せる前に、ちらつきと更新コストを測る。

追加の制約: `forward: true` は、前面のアプリがより高い整合性レベル（管理者権限など）で動いているあいだ、UIPI により一時的に効かなくなる、と BrowserWindow の文書にある。DeskCanvas は管理者権限では動かさない。

### 動画

MP4 再生は Chromium の `video` 要素に依存する。コーデックがサポート外の MP4 は、ファイル拡張子が正しくても失敗し得る。失敗は素材エラーとして扱う。アルファ付き動画は v0.1.0 の対象にしない。一般的な MP4 はアルファを持たない。

### マルチディスプレイと DPI

Electron の `screen.getAllDisplays()` はディスプレイごとの `bounds`、`workArea`、`scaleFactor` を返す。ウィンドウ座標は DIP（device-independent pixel）で扱う、と screen 文書に書かれている。

- https://www.electronjs.org/docs/latest/api/screen

スケールの異なるディスプレイを一枚のウィンドウでまたぐと、境界でサイズ解釈が崩れやすい。検証で問題が出た場合、v0.1.0 はプライマリディスプレイの作業領域に一枚のウィンドウを出す範囲へ縮める。ディスプレイごとのウィンドウは、その検証のあとで設計に追加する。

### 壁紙レイヤー

アイコンより背面へウィンドウを入れる広く知られた手法は、次の未公開の手順に依存する。

1. `Progman` を探す。
2. 未文書のメッセージ `0x052C` を送る。
3. 生成された `WorkerW` を探し、`SetParent` で自ウィンドウを子にする。

この手順は Microsoft の安定した公開契約ではない。公開実装でも Windows 専用と明記されている。

- https://github.com/robinwassen/electron-wallpaper
- https://github.com/meslzy/electron-as-wallpaper/blob/4d76f1bf/src/attach.rs

Windows 11 24H2 以降では、デスクトップの構成が変わり、従来の `WorkerW` への再親化ではピクセルが出ない事例が報告されている。`Progman` の `WS_EX_NOREDIRECTIONBITMAP` を見て親を切り替え、DirectComposition で提示する必要がある、という調査記録がある。Explorer の再起動や壁紙変更でレイヤーが破棄されるため、再接続も必要になる。

- https://github.com/Ivy-Interactive/Ivy-Windows-Wallpaper
- https://github.com/Felix-au/DeskX-Wallpaper-Engine

これらは将来の互換性リスクそのものである。OS の更新で配置先が変わり、描画経路も公開 API の BrowserWindow だけでは足りなくなる可能性がある。v0.1.0 の必須要件からは外す。調査 Issue では、現行の Windows 11 で従来手法が使えるか、公開 API の範囲に代替があるかを記録し、実装は始めない。

## 技術的リスク

| リスク | 影響 | 扱い |
| --- | --- | --- |
| 透過領域のヒットテストが Windows と macOS で違う | 余白のクリックがゲームに吸われる、またはオブジェクトが押せない | v0.1.0 は Windows のみ。実機の検証 Issue を実装の前提にする |
| UIPI でマウス転送が止まる | 管理者権限のウィンドウが前面のとき、ホバー検出が止まる | 既知の制限として文書化する。昇格して回避しない |
| 壁紙用の未公開メッセージ | OS 更新で無表示やクラッシュに近い不整合が起きる | v0.1.0 では実装しない |
| 動画の復号と要素の破棄漏れ | 長時間実行でメモリが増える | 終了とオブジェクト削除で `video` の後始末を完了条件にする |
| 任意パスの読み込み | シーン JSON を介したファイル読み出し | 相対パスと起点ディレクトリに制限する |
| 実験的 `setShape` | Electron の版上げで挙動が変わる | 検証で必要と判断するまで使わない |

## 未確定事項

実装 Issue から参照してよい結論は、次の Issue が閉じるまで存在しない。デスクトップ実行環境のホストを Electron にすることは、Issue #2 で決めた。

- クリック透過を `setIgnoreMouseEvents` の切り替えで実現するか、別のヒットテストにするか。
- 描画を DOM にするか、Canvas 2D にするか。
- エディターのシェルを Electron にするか、ブラウザアプリのままでシーンファイルを受け渡すか。
- 終了 UI をトレイ、ショートカット、エディター操作のどれにするか。
- マルチディスプレイを v0.1.0 に含めるか。
- 壁紙モードを将来の版で再度検討する価値があるか。

シーンの座標単位と、素材ディレクトリ方式も、設計 Issue の完了までは初期案のままである。初期案を実装してよいのは、その Issue が初期案の採用を完了条件として認めたあとである。

## Issue #2: フレームなし透過ウィンドウ

検証コードは `experiments/electron-transparent-window/` に置いた。製品の `apps/desktop` ではない。破棄してよい。

### 検証目的

Windows 上で、Electron がフレームなし・背景透過・最前面のウィンドウを出せるかを見る。結果を、v0.1.0 のデスクトップ実行環境に Electron を使うかの判断に使う。

### 公式仕様と、実機が必要な挙動

2026-12-01 に参照した公式文書の範囲で、仕様として書かれているものは次である。

- `frame: false` で OS のタイトルバーとウィンドウ制御を外す。[Custom Window Styles](https://www.electronjs.org/docs/latest/tutorial/custom-window-styles)
- `transparent: true` でウィンドウを透明にする。Windows ではフレームなしでないと機能しない。[BaseWindowConstructorOptions](https://www.electronjs.org/docs/latest/api/structures/base-window-options)
- `alwaysOnTop: true` で他ウィンドウより前に保つ。`setAlwaysOnTop` の既定レベル `floating` から `status` までは、Windows ではタスクバーより下である。タスクバーより上は `pop-up-menu` 以上が必要で、今回の検証はそのレベルを使わない。[BrowserWindow](https://www.electronjs.org/docs/latest/api/browser-window)
- 透過ウィンドウの制限として、透明領域をクリックで貫通できない、`resizable: true` にすると一部の環境で透過が壊れる、DevTools を開くと透過しない、が書かれている。Windows ではシステムメニューやタイトルバーのダブルクリックでは最大化できない。[Custom Window Styles](https://www.electronjs.org/docs/latest/tutorial/custom-window-styles)
- Electron 35 のリリースノートは、`systemPreferences.isAeroGlassEnabled()` を代替なしで非推奨にした。Electron 23 以降は常に `true` で、対応 OS は Windows 10 以降であり、DWM 合成は無効化できない、と説明している。[Electron 35.0.0](https://www.electronjs.org/blog/electron-35-0)、[Microsoft Learn: DWM composition](https://learn.microsoft.com/en-us/windows/win32/dwm/composition-ovw#disabling-dwm-composition-windows7-and-earlier)
- セキュリティの推奨は、リモート内容で Node 統合を有効にしない、context isolation、process sandbox、である。sandbox の既定有効化は Electron 20 以降と書かれている。[Security](https://www.electronjs.org/docs/latest/tutorial/security)、[Sandbox](https://www.electronjs.org/docs/latest/tutorial/sandbox)
- `app.quit()` は全ウィンドウを閉じ、`before-quit` と `will-quit` のあとプロセスを終了する。[app](https://www.electronjs.org/docs/latest/api/app)

公式文書は、今回の設定の組み合わせで背後のデスクトップが画素として見えることまでは保証していない。透過の見た目、最前面が通常操作を妨げるか、終了操作の手触りは実機確認が必要である。

Electron 本体の PR [#51175](https://github.com/electron/electron/pull/51175) は、Windows で `WS_THICKFRAME` がレイヤードウィンドウの透過を壊す、と変更理由に書いている。検証コードは `thickFrame: false` かつ `resizable: false` にして、このスタイルを足す操作を起動時に行わない。この設定で透過は見えた。`thickFrame: true` との比較はしていないので、`false` が必須かは未確認である。

GPU アクセラレーションを切る指示は、参照した Windows 向けの透過の説明にはない。検証プロセスは `disableHardwareAcceleration` を呼んでいない。

### 使用した設定

`BrowserWindow` は幅 640、高さ 420、`show: false` のあと `ready-to-show` で表示する。`frame: false`、`transparent: true`、`alwaysOnTop: true`、`resizable: false`、`thickFrame: false`、`hasShadow: false`、`roundedCorners: false`、`backgroundColor: '#00000000'`。

`webPreferences` は `nodeIntegration: false`、`contextIsolation: true`、`sandbox: true`、`webSecurity: true`。ページは `loadFile` のローカル HTML だけである。終了は、ボタン（preload の `contextBridge` から `quit` チャンネル）、フォーカス中の `Esc` と `Ctrl+Q`、ウィンドウを閉じたときの `window-all-closed` から `app.quit()` へつなぐ。

### 再現手順

```powershell
cd experiments/electron-transparent-window
npm ci
npm start
```

終了はウィンドウ内の「終了」、フォーカス中の `Esc` または `Ctrl+Q`、あるいは `Alt+F4`。詳細は同じディレクトリの README に書いた。

### 検証環境

記録日は 2026-12-01。

| 項目 | 値 |
| --- | --- |
| レジストリの ProductName | Windows 10 Home |
| DisplayVersion | 25H2 |
| ビルド | 26200.9974（`CurrentBuild` 26200、`UBR` 9974） |
| Electron | 45.5.0 |
| 同梱 Chrome | 156.0.8078.109 |
| 同梱 Node.js | 24.22.3（`npm start` が報告） |
| 開発マシンの Node.js | v24.12.0（Electron 起動前の `node -v`） |
| アーキテクチャ | win32 x64 |
| プライマリディスプレイ | bounds 1536×864、workArea 高さ 816、`scaleFactor` 1.25、回転 0 |
| GPU | `gpu_compositing: enabled`、`webgl: enabled`。ハードウェアアクセラレーションは無効化していない |

確認できた OS の事実は、レジストリの ProductName が `Windows 10 Home`、DisplayVersion が `25H2`、`CurrentBuild` が `26200`、`UBR` が `9974` であることだけである。ProductName とビルド番号の対応関係は、この検証では確かめていない。

ディスプレイは Electron が報告した DIP の bounds 1536×864 と `scaleFactor` 1.25 である。物理ピクセルを別の方法では測っていない。

### 検証結果

`DESKCANVAS_PROBE_QUIT=1` で起動し、約 1.5 秒後に `app.quit()` する経路を 1 回実行した。プロセスは終了コード 0 で戻った。標準出力の JSON では `alwaysOnTop` が `true`、ウィンドウ bounds が `{"x":448,"y":198,"width":640,"height":421}`、`visible: true` だった。指定高さ 420 に対し取得値は 421 である。理由は追っていない。

この自動実行は API が設定を受け取り、プロセスが終了したことまでを示す。見た目は別途、同じ検証コードをウィンドウが残る状態で起動して確認した。

初版の `.veil` は不透明な `.card`（背景 `#f4f1ea`）の子だった。帯の `rgba(31, 75, 58, 0.45)` はカードの色と合成され、OS のアルファ合成を見ていなかった。`cd1fc0b` で、透明な `.stage` の直下に `.card` と `.veil` を兄弟として置いた。帯の背後に不透明な HTML 要素はない。

メンテナーは `cd1fc0b` のウィンドウを目視し、操作した。起動、フレームなし、完全透明、不透明カード、半透明帯、最前面、通常の PC 操作、終了操作を確認した。半透明帯の背後では、GitHub の Issue 一覧の文字とラベルが見えた。終了は「操作できた」ことまでで、ボタン、`Esc`、`Ctrl+Q`、`Alt+F4` のどれを使ったかは記録されていない。透明領域のクリック貫通と、終了後のプロセス残留は確認していない。

| 項目 | 結果 |
| --- | --- |
| プロセス起動 | 成功。自動実行と、その後の目視 |
| タイマー経由の `app.quit()` | 自動実行で終了コード 0。目視の終了経路とは別 |
| フレームが画面上に無いか | 成功。目視 |
| 完全透明領域 | 成功。目視 |
| 不透明カード | 成功。目視 |
| 半透明帯の OS 合成 | 成功。帯越しに Issue 一覧の文字とラベルが見えた |
| 最前面 | 成功。目視 |
| 通常の PC 操作 | 成功。操作確認 |
| 終了操作 | 成功。操作できたことまで。手段ごとの確認はしていない |
| 透明領域のクリック貫通 | 未確認。Issue #3 へ引き継ぐ |
| 終了後のプロセス残留 | 未確認 |

### 確認された制約

目視で新しい制約は確認していない。文書上、この検証の範囲でホスト候補に影響するのは次である。

- Windows の透過はフレームなしが条件である。
- 公式制限として、透明部分はクリックが貫通しない。この検証では実装も確認もしていない。クリック透過は Issue #3 で扱う。
- 透過ウィンドウはリサイズ不可として扱うのが、公式の制限に沿う。
- DevTools を開くと透過しない、と公式にある。検証中に DevTools を開くと結果が無効になる。
- 既定の最前面レベルはタスクバーより下である。今回の要件「通常アプリより前」には足りる可能性があるが、タスクバーより前に出す要求には足りない。

### 未確認事項

透明領域のクリック貫通、終了手段ごとの成否、終了後のプロセス残留は未確認である。`thickFrame: true` でも透過するかも未確認である。

### 採用判断

v0.1.0 のデスクトップ実行環境には Electron を採用する。`cd1fc0b` の検証ウィンドウで、フレームなし、完全透明、不透明、半透明の OS 合成、最前面、通常操作との両立、終了操作を確認した。セキュリティ設定は推奨どおりで、リモートコンテンツは読んでいない。

この判断はクリック透過を含まない。公式文書は透明領域のクリック貫通を制限として書いており、実機でも未確認である。方式の調査と実装は Issue #3 に残す。エディターのシェル、描画方式、MP4、DPI 上の座標は、それぞれの Issue のままである。

### 参考資料

- https://www.electronjs.org/docs/latest/tutorial/custom-window-styles
- https://www.electronjs.org/docs/latest/api/structures/base-window-options
- https://www.electronjs.org/docs/latest/api/browser-window
- https://www.electronjs.org/docs/latest/api/app
- https://www.electronjs.org/docs/latest/tutorial/security
- https://www.electronjs.org/docs/latest/tutorial/sandbox
- https://www.electronjs.org/blog/electron-35-0
- https://learn.microsoft.com/en-us/windows/win32/dwm/composition-ovw
- https://github.com/electron/electron/pull/51175
