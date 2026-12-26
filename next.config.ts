import type { NextConfig } from "next";
import createMDX from "@next/mdx";

const nextConfig: NextConfig = {
  output: "export",
  pageExtensions: ["ts", "tsx", "mdx"],
  images: {
    unoptimized: true,
  },
};

const withMDX = createMDX({
  options: {
    // Turbopackには関数を渡せないため、プラグインは文字列で指定する
    remarkPlugins: ["remark-gfm"],
  },
});

export default withMDX(nextConfig);
