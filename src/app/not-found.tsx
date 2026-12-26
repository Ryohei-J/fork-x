import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";

export const metadata: Metadata = {
  title: "ページが見つかりません",
};

const LINKS = [
  { href: "/", label: "手取り比較シミュレーター" },
  { href: "/articles", label: "お役立ち記事" },
  { href: "/glossary", label: "用語集" },
];

export default function NotFound() {
  return (
    <div className="flex flex-1 flex-col bg-zinc-50 font-sans dark:bg-zinc-900">
      <Header />
      <main className="flex w-full flex-1 justify-center px-4 py-16 sm:px-8">
        <div className="flex w-full max-w-3xl flex-col gap-4">
          <h1 className="text-xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-100">
            ページが見つかりません
          </h1>
          <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
            アドレスが間違っているか、ページが移動または削除された可能性があります。
          </p>
          <ul className="flex flex-col gap-2 text-sm font-semibold">
            {LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-accent-600 hover:text-accent-700 dark:text-accent-400 dark:hover:text-accent-300"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </main>
    </div>
  );
}
