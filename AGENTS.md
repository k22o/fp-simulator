# AGENTS.md

このリポジトリでコードや文書を書くときのルールです。

## 目次

- [CSS](#css)
  - [セレクタと命名](#セレクタと命名)
  - [余白](#余白)
  - [単位とフォント](#単位とフォント)
  - [レスポンシブ](#レスポンシブ)
  - [プロパティの記載順](#プロパティの記載順)
  - [ネストとSCSS](#ネストとscss)
- [Markdown](#markdown)
  - [数式](#数式)
  - [図](#図)
- [法令の数値](#法令の数値)
- [Git](#git)

## CSS

[CSSコーディングルール](https://github.com/k22o/html_css_samples/blob/master/css-rules.md)に従います。
以下はその要約です。食い違う場合や判断に迷う場合は、リンク先を優先します。

### セレクタと命名

- スタイルはclassで指定する。idとタグセレクタは使わない。
- `*` や `body` などのベーススタイルに限り、タグセレクタを使ってよい。
- BEM記法とlowerCamelCaseを組み合わせる（例: `.cardList__item--active`）。
- ModifierはBlockかElementに付ける。
- Blockにするのは、明示的な役割を持ち、さまざまな場所で繰り返し使う汎用的な部品とする。

### 余白

- `margin-top` を基本とし、`margin-bottom` は使わない。
- 隣り合う要素の間隔は、後続の要素に `margin-top` を付けて空ける。
- FlexboxとGridの間隔には `gap` を使う。
- Block自体には `margin` を設定しない。外側の余白は、配置する側（親やElement）で指定する。
- 要素間の余白は `margin`、セクション間の余白は `padding` で指定する。

### 単位とフォント

| 用途 | 単位 |
|---|---|
| `font-size` | `rem` |
| `line-height` | 単位なし |
| レイアウトの余白・幅 | `px` / `%` |
| コンポーネント内部の余白・幅 | `px` / `rem` |
| 文字サイズに連動させるもの（アイコンなど） | `em` |
| ブレークポイント | `px` |

- `em` は、文字サイズとの連動が明確に必要な場合だけ使う。
- 太字は `bold` ではなく `font-weight: 700` と書く。

### レスポンシブ

モバイル向けを基本として書き、`min-width` のメディアクエリで広い画面に対応します。

| 名称 | 値 |
|---|---|
| tablet | `768px` |
| desktop | `1024px` |
| wide | `1280px` |

### プロパティの記載順

1. ポジション: `position`、`top`、`right`、`bottom`、`left`、`z-index`
2. ボックス: `display`、`flex-direction`、`justify-content`、`align-items`、`gap`、`grid-template-*`、
   `width`、`height`、`margin`、`padding`、`overflow`
3. テキスト: `font-size`、`font-weight`、`line-height`、`letter-spacing`、`text-align`、`color`
4. 装飾: `background`、`border`、`border-radius`、`box-shadow`、`opacity`
5. アニメーション: `transition`、`animation`、`transform`

### ネストとSCSS

- ネストは3階層までとする。それより深くなる場合はclassを分ける。
- 現在は素のCSSを使っているため、コメントは `/* */` で書く。
- SCSSを導入した場合は、変数を `_variables.scss`、mixinを `_mixins.scss` に分け、コメントは `//` で書く。

## Markdown

### 数式

数式はTeX形式で書きます。GitHubとVS Codeのプレビューで正しく表示するため、次の点を守ります。

- 文中や表の中では `$...$`、独立した行では `$$...$$` で囲む。
- `$...$` の前後には半角スペースを入れる。日本語や句読点と隣り合うと、GitHubで数式にならないことがある。
- 分数は `\dfrac` で書く。`\frac` は文中や表の中で小さく表示される。
- 桁区切りのカンマは `{,}` と書く（例: `1{,}000`）。
- 数式の中に `%` を書かない。`\%` と書いても、GitHubではそれ以降が表示されないことがある。
  `0.1` や `\dfrac{60}{100}` のように書くか、`$2.5$ %` のように数式の外に出す。

### 図

- 手順の多い計算の流れは、Mermaidで図示する。
- 図には具体的な金額を入れない。金額は計算例の節に書く。

## 法令の数値

税率や控除額など、法改正で変わりやすい数値の扱いです。

- 計算UIで使う数値は `shared/rate.ts` に置き、出典のURLをコメントに書く。
- 数値は、国税庁やe-Govなど公的機関の資料で確認してから使う。
- ノートには、いつの時点の法令かと出典を書く。
- 試験の法令基準日（`shared/rate.ts` の `LAW_BASE_DATE`）より後に施行される改正は、改正前と改正後の両方をノートに書く。

## Git

- ユーザーの許可があるまでコミットしない。変更内容を報告し、許可を得てからコミットする。
- 許可は、そのとき報告した変更だけに有効とする。次の変更では、改めて許可を得る。
- 作業ブランチとPRは作らず、`main` に直接コミットする。
- pushはユーザーが行う。
