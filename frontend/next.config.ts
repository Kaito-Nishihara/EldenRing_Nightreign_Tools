import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 動かすのに要るファイルだけを .next/standalone に集める。イメージに開発用の依存を入れないためである
  output: "standalone",
  webpack: (config, { isServer }) => {
    // Konva.jsはSSR非対応のため、サーバーサイドでcanvasモジュールを除外
    if (isServer) {
      config.externals = [...(config.externals || []), "canvas"];
    }
    return config;
  },
};

export default nextConfig;
