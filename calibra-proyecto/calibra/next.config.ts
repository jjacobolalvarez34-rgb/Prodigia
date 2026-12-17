import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  // 2026-12-17: /ranking no existía (404); el ranking semanal vive en /leaderboard.
  async redirects() {
    return [
      { source: "/:locale(es|en)/ranking", destination: "/:locale/leaderboard", permanent: false },
      { source: "/ranking", destination: "/leaderboard", permanent: false },
    ];
  },
};

export default withNextIntl(nextConfig);
