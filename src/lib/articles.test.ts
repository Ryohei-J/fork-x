import { readdirSync } from "node:fs";
import { expect, test } from "vitest";
import { ARTICLES } from "./articles";

test("記事のフォルダと記事一覧の登録が一致する", () => {
  const folders = readdirSync("src/app/articles/(posts)", { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name);
  expect(ARTICLES.map((article) => article.slug).sort()).toEqual(folders.sort());
});

test.each(ARTICLES)("$slug に出典があり、更新日が公開日以降である", (article) => {
  expect(article.sources.length).toBeGreaterThan(0);
  expect(article.updatedAt >= article.publishedAt).toBe(true);
});
