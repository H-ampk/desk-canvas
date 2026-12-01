# Electron 透過ウィンドウ検証

破棄してよい最小構成です。製品のデスクトップ実行環境ではありません。リモートコンテンツは読み込みません。

## バージョン

- Electron `45.5.0`（`devDependencies` に固定）
- ロックファイルは `package-lock.json`

## 起動

```powershell
cd experiments/electron-transparent-window
npm ci
npm start
```

管理者権限は不要です。ウィンドウは 640×420、フレームなし、背景透明、最前面です。中央のカードは不透明、カード内の帯は半透明、カードの外側は透明です。

## 終了

- ウィンドウ内の「終了」
- ウィンドウがフォーカスを持っているときの `Esc`
- 同じく `Ctrl+Q`
- `Alt+F4`（OS の閉じる操作）

いずれでも Main プロセスは `app.quit()` またはウィンドウ破棄後の `window-all-closed` で終了します。

## 目視で見る項目

1. タイトルバーと枠線が出ていない。
2. カードの外側から、背後のデスクトップまたは他アプリが見える。
3. カード本体は不透明で文字が読める。半透明の帯は背後がにじむ。
4. 他の通常ウィンドウより前面に残る。タスクバーより上へ出す設定にはしていない。
5. このウィンドウの矩形の上ではマウスを受ける。矩形の外は通常操作できる。クリック透過は対象外。
6. 終了後に `electron` プロセスが残っていない。

## 起動情報だけを取る

ウィンドウを約 1.5 秒表示して終了し、Electron 版、GPU 機能状態、プライマリディスプレイを標準出力へ JSON で出します。透過の成否は判定しません。

```powershell
$env:DESKCANVAS_PROBE_QUIT = '1'
npm start
Remove-Item Env:DESKCANVAS_PROBE_QUIT
```

## セキュリティ設定

`nodeIntegration: false`、`contextIsolation: true`、`sandbox: true`、`webSecurity: true`。終了ボタンは preload の `contextBridge` 経由だけが `quit` チャンネルを送ります。
