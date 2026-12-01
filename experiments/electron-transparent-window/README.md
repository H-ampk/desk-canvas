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

管理者権限は不要です。ウィンドウは 640×420、フレームなし、背景透明、最前面です。画面中央の透明な `.stage` の中に、不透明なカードと半透明の帯を縦に並べています。帯はカードの子ではなく、背後に不透明な HTML 要素はありません。帯の色は `rgba(31, 75, 58, 0.45)` です。カードにも帯にも重ならない余白は完全に透明です。

## 終了

- ウィンドウ内の「終了」
- ウィンドウがフォーカスを持っているときの `Esc`
- 同じく `Ctrl+Q`
- `Alt+F4`（OS の閉じる操作）

いずれでも Main プロセスは `app.quit()` またはウィンドウ破棄後の `window-all-closed` で終了します。

## 目視で見る項目

1. タイトルバーと枠線が出ていない。
2. カードの外側から、背後のデスクトップまたは他アプリが見える。
3. カードは不透明で文字が読める。カードの色が帯ににじまない。半透明の帯は、カードではなく背後のデスクトップが透ける。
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
