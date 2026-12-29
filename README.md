# fp-simulator

FP3級の勉強内容のまとめと、計算問題を試せる計算UIを置くリポジトリです。

## 目次

- [分野](#分野)
- [ディレクトリ構成](#ディレクトリ構成)
- [開発](#開発)
- [計算UIの追加](#計算uiの追加)

## 分野

1. [ライフプランニングと資金計画](1_life_planning/README.md)
2. [リスク管理](2_risk_management/README.md)
3. [金融資産運用](3_finance/README.md)
4. [タックスプランニング](4_tax/README.md)
5. [不動産](5_real_estate/README.md)
6. [相続・事業承継](6_inheritance/README.md)

## ディレクトリ構成

```text
<分野>/
├── README.md          # 分野の目次
├── notes/             # 勉強のまとめ（Markdown）
└── simulators/<名前>/ # 計算UI
    ├── index.html     # 画面
    ├── main.ts        # 入力の受け取りと結果の表示
    ├── calc.ts        # 計算だけを行う関数
    └── calc.test.ts   # 計算のテスト
shared/                # 複数の計算UIで使うもの
```

税率や控除額など、法改正で変わる数値は `shared/rate.ts` にまとめます。
このファイルは、必要になった時点で作ります。

## 開発

Node.js 26を使います（`.nvmrc` で指定）。

```bash
npm install
npm run dev
```

| コマンド | 内容 |
|---|---|
| `npm run dev` | 開発サーバーを起動する |
| `npm run typecheck` | 型を確認する |
| `npm test` | テストを実行する |
| `npm run build` | `dist/` に公開用のファイルを出力する |
| `npm run preview` | ビルド結果を手元で確認する |

## 計算UIの追加

1. `<分野>/simulators/<名前>/` に `index.html` などを作る。
2. トップページの `index.html` と、分野の `README.md` にリンクを追加する。
   リンクは `./<分野>/simulators/<名前>/` のような相対パスで書く（`/` で始めると公開先で404になる）。

ビルド対象は自動で集まるため、`vite.config.ts` の変更は不要です。
