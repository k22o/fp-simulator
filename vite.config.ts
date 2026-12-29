import { globSync } from "node:fs";
import { resolve } from "node:path";
import { defineConfig } from "vite";

const root = import.meta.dirname;

// 計算UIを追加したときに設定を変えなくて済むよう、各ページのHTMLを自動で集める
const pages = globSync(["index.html", "[1-6]_*/simulators/*/index.html"], {
  cwd: root,
}).map((page) => resolve(root, page));

export default defineConfig({
  // GitHub Pagesの公開URL（https://k22o.github.io/fp-simulator/）に合わせる
  base: "/fp-simulator/",
  build: {
    rolldownOptions: { input: pages },
  },
});
