import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";
import Footer from "@/components/Footer";
import { SHARED_INPUT_CAPTURE_SCRIPT } from "@/lib/share";
import { THEME_INIT_SCRIPT } from "@/lib/theme";
import "./globals.css";

const GA_MEASUREMENT_ID = "G-M38RP5FB3P";
const ADSENSE_CLIENT_ID = "ca-pub-3602855427708245";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://forkx.dev"),
  title: "正社員 vs フリーランス 手取り比較シミュレーター",
  description: "年収・月報酬から正社員とフリーランスの手取りを概算で比較するシミュレーター",
  // 各ページの title と description は、Next.js が OGP にも引き継ぐ
  openGraph: {
    type: "website",
    siteName: "正社員 vs フリーランス 手取り比較シミュレーター",
    locale: "ja_JP",
    url: "./",
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  // キーボードを開いたときに表示領域を縮め、画面下に固定した差額が隠れないようにする（Android の Chrome など）
  interactiveWidget: "resizes-content",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ja"
      data-theme="light"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: SHARED_INPUT_CAPTURE_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        <script
          async
          src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT_ID}`}
          crossOrigin="anonymous"
        />
      </head>
      <body className="min-h-full flex flex-col">
        <Script
          async
          src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
          strategy="afterInteractive"
        />
        <Script id="ga-init" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '${GA_MEASUREMENT_ID}');
          `}
        </Script>
        {children}
        <Footer />
      </body>
    </html>
  );
}
