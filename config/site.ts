export type SiteConfig = typeof siteConfig;

export const siteConfig = {
  get name() {
    return process.env.SITE_NAME?.trim() || "Bitmagnet Next Web";
  },
  description: "🧲 A modern BitTorrent indexer, powered by Bitmagnet.",
};
