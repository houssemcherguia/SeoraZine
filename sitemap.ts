import { MetadataRoute } from "next";
import { GAMES_REGISTRY } from "@/types/games";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "https://seozan.web.app";
  const now  = new Date();

  const staticPages: MetadataRoute.Sitemap = [
    { url: base, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/leaderboard`, lastModified: now, changeFrequency: "hourly", priority: 0.8 },
    { url: `${base}/settings`, lastModified: now, changeFrequency: "monthly", priority: 0.3 },
    { url: `${base}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.4 },
  ];

  const gamePages: MetadataRoute.Sitemap = GAMES_REGISTRY.map((game) => ({
    url: `${base}/games/${game.slug}`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: 0.9,
  }));

  return [...staticPages, ...gamePages];
}
