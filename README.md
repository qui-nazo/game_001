# 🍉 スイカゲーム (Watermelon Game)

ブラウザで遊べるスイカゲームの実装です！

## 🌐 オンラインでプレイ

このゲームはGitHub Pagesで公開されています！

**🎮 今すぐプレイ: `https://qui-nazo.github.io/game_001/`**

（GitHub Pagesの設定後、上記URLでアクセス可能になります）

## 🎮 ゲームの遊び方

1. **ゲーム開始ボタン**をクリックしてゲームをスタート
2. マウスを動かして果物を落とす位置を決める
3. **クリック**または**スペースキー**で果物を落とす
4. 同じ果物同士をくっつけると、より大きな果物に進化します
5. 最終目標は**スイカ🍉**を作ること！
6. デッドライン（赤い点線）を超えるとゲームオーバー

## 🍎 果物の進化順序

1. 🍒 さくらんぼ (Cherry)
2. 🍓 いちご (Strawberry)
3. 🍇 ぶどう (Grape)
4. 🍊 デコポン (Dekopon)
5. 🥭 柿 (Persimmon)
6. 🍎 りんご (Apple)
7. 🍐 梨 (Pear)
8. 🍑 桃 (Peach)
9. 🍍 パイナップル (Pineapple)
10. 🍈 メロン (Melon)
11. 🍉 スイカ (Watermelon)

## 🚀 起動方法

1. リポジトリをクローン
```bash
git clone <repository-url>
cd game_001
```

2. `index.html` をブラウザで開く
   - ダブルクリックで開く
   - またはローカルサーバーで開く:
   ```bash
   python -m http.server 8000
   ```
   ブラウザで `http://localhost:8000` にアクセス

## 🛠 技術スタック

- **HTML5 Canvas** - ゲーム描画
- **Matter.js** - 物理エンジン（果物の落下と衝突）
- **Vanilla JavaScript** - ゲームロジック
- **CSS3** - スタイリング

## ✨ 主な機能

- ✅ リアルな物理演算による果物の動き
- ✅ 果物の合体とスコアシステム
- ✅ 次の果物のプレビュー表示
- ✅ ハイスコアの保存（LocalStorage）
- ✅ レスポンシブデザイン
- ✅ ゲームオーバー検知

## 📝 ファイル構成

```
game_001/
├── .github/
│   └── workflows/
│       └── deploy.yml  # GitHub Pages自動デプロイ
├── index.html          # メインHTML
├── style.css           # スタイルシート
├── game.js             # ゲームロジック
└── README.md           # このファイル
```

## 🚀 デプロイメント

このプロジェクトはGitHub Actionsで自動的にGitHub Pagesにデプロイされます。

### GitHub Pagesの有効化手順

1. GitHubリポジトリの **Settings** タブを開く
2. 左メニューから **Pages** を選択
3. **Source** で「GitHub Actions」を選択
4. ブランチにプッシュすると自動的にデプロイが開始されます

デプロイが完了すると、`https://qui-nazo.github.io/game_001/` でゲームが公開されます！

## 🎯 ゲームのコツ

- 同じ果物を隣接させるように配置しよう
- 大きな果物は下に、小さな果物は上に配置すると良い
- 左右のバランスを考えて果物を落とそう
- 一箇所に集中させすぎないように注意！

楽しんでください！🎉
