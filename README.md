# CleanBrowse - 広告 & ショート動画ブロッカー

iPhoneのホーム画面に追加して使えるPWA（Progressive Web App）です。
ブックマークレットを生成し、Safariで広告要素とショート動画要素をブロックします。

## 機能

- **広告ブロック**: YouTube、X/Twitter、Instagram、Facebook、一般サイトの広告を非表示
- **ショート動画ブロック**: YouTube Shorts、Instagram Reels、Facebook Reels等を非表示
- **ブックマークレット生成**: サイト別に最適化されたブックマークレットを生成
- **カスタムルール**: 独自のCSSセレクタを追加可能
- **PWA対応**: ホーム画面に追加してオフラインでも利用可能

## セットアップ

### GitHub Pagesでのデプロイ

```bash
# 1. リポジトリ作成
gh repo create ad-block-pwa --public --source=. --push

# 2. GitHub Pagesを有効化
# Settings → Pages → Source: main branch → Save

# 3. アクセス
# https://<username>.github.io/ad-block-pwa/
```

### ローカルでの動作確認

```bash
# 任意のHTTPサーバーで起動
npx serve .
# または
python -m http.server 8000
```

## 使い方

1. PWAアプリを開く（またはブラウザでアクセス）
2. フィルタ設定を選択（広告 / ショート動画）
3. 対象サイトを選択
4. 「ブックマークレットを生成」ボタンを押す
5. 生成されたコードをコピー
6. Safariで適当なページをブックマークに追加
7. ブックマークの編集画面でURLをコピーしたコードに置き換え
8. 対象サイト閲覧中にそのブックマークをタップ → フィルタ適用

## 技術スタック

- Vanilla HTML/CSS/JavaScript（依存ライブラリなし）
- Service Worker（オフラインキャッシュ）
- Web App Manifest（PWA対応）

## 制限事項

- CORS制限により、PWAから直接他サイトのDOMを操作することは不可。ブックマークレット方式で回避
- 動画ストリーム自体のブロック（プリロール広告等）はCSS非表示のみの対応
- iOSのPWAはService Workerの寿命が短いため、アプリシェルキャッシュに限定
- SPAの動的読み込みにはMutationObserverで対応

## ライセンス

MIT
