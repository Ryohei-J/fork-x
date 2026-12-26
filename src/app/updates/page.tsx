import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import { formatDate } from "@/lib/format";
import { UPDATES } from "@/lib/updates";

export const metadata: Metadata = {
  title: "更新履歴",
  description: "正社員 vs フリーランス 手取り比較シミュレーターの計算ロジック・機能・記事の更新履歴",
};

const CARD_CLASS_NAME =
  "rounded-2xl border border-black/[.08] bg-white dark:border-white/[.145] dark:bg-zinc-950";

export default function UpdatesPage() {
  return (
    <div className="flex flex-1 flex-col bg-zinc-50 font-sans dark:bg-zinc-900">
      <Header />
      <main className="flex w-full flex-1 justify-center px-4 py-8 sm:px-8">
        <div className={`flex w-full max-w-3xl flex-col gap-6 ${CARD_CLASS_NAME} p-6 sm:p-8`}>
          <h1 className="text-xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-100">
            更新履歴
          </h1>
          {UPDATES.map((update) => (
            <section key={update.date} className="flex flex-col gap-2">
              <h2 className="text-sm font-bold text-zinc-800 dark:text-zinc-200">
                <time dateTime={update.date}>{formatDate(update.date)}</time>
              </h2>
              <ul className="list-disc space-y-1 pl-5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                {update.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
          ))}
          <Link
            href="/"
            className="text-sm font-semibold text-accent-600 hover:text-accent-700 dark:text-accent-400 dark:hover:text-accent-300"
          >
            ← トップに戻る
          </Link>
        </div>
      </main>
    </div>
  );
}
