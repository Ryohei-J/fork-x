import Image from "next/image";
import Link from "next/link";
import ThemeToggle from "@/components/ThemeToggle";

const NAV_LINKS = [
  { href: "/articles", label: "記事" },
  { href: "/glossary", label: "用語集" },
];

export default function Header() {
  return (
    <header className="sticky top-0 z-10 border-b border-accent-100 bg-white/80 backdrop-blur dark:border-accent-900/60 dark:bg-zinc-900/80">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 py-3.5 sm:px-8">
        <Link
          href="/"
          className="flex cursor-default items-center gap-2 whitespace-nowrap text-sm font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-lg"
        >
          <Image src="/logo.png" alt="" width={28} height={28} className="hidden rounded min-[400px]:block" />
          <span>
            正社員 <span className="text-accent-600 dark:text-accent-400">vs</span> フリーランス
            <span className="hidden sm:inline"> 手取り比較シミュレーター</span>
          </span>
        </Link>
        <div className="flex items-center gap-1 sm:gap-3">
          <nav aria-label="メインメニュー" className="flex whitespace-nowrap text-xs font-semibold sm:text-sm">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="px-2 py-2.5 text-zinc-600 hover:text-accent-600 dark:text-zinc-400 dark:hover:text-accent-400"
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
