"use client";

import Link from "next/link";
import { useSelectedLayoutSegment } from "next/navigation";
import { ARTICLES } from "@/lib/articles";
import { formatDate } from "@/lib/format";

const LINK_CLASS_NAME =
  "text-accent-600 underline hover:text-accent-700 dark:text-accent-400 dark:hover:text-accent-300";

function useCurrentArticle() {
  const slug = useSelectedLayoutSegment();
  return ARTICLES.find((article) => article.slug === slug);
}

export function ArticleByline() {
  const article = useCurrentArticle();
  if (!article) return null;

  return (
    <p className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-zinc-500 dark:text-zinc-400">
      <span>
        公開 <time dateTime={article.publishedAt}>{formatDate(article.publishedAt)}</time>
      </span>
      <span>
        更新 <time dateTime={article.updatedAt}>{formatDate(article.updatedAt)}</time>
      </span>
      <span>
        著者{" "}
        <Link href="/about" rel="author" className={LINK_CLASS_NAME}>
          Ryohei-J
        </Link>
      </span>
    </p>
  );
}

export function ArticleSources() {
  const article = useCurrentArticle();
  if (!article) return null;

  return (
    <section className="flex flex-col gap-2 border-t border-black/[.08] pt-4 dark:border-white/[.145]">
      <h2 className="text-sm font-bold text-zinc-800 dark:text-zinc-200">出典・参考</h2>
      <ul className="list-disc space-y-1 pl-5 text-sm text-zinc-600 dark:text-zinc-400">
        {article.sources.map((source) => (
          <li key={source.url}>
            <a href={source.url} target="_blank" rel="noopener noreferrer" className={LINK_CLASS_NAME}>
              {source.title}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
