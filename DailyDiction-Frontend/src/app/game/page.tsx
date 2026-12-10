import type { Metadata } from "next";
import GameClient from "./GameClient";
import {
  getAdvertisements,
  getPaginatedContent,
  type AdvertisementItem,
} from "@/lib/api";
import { buildCategoryMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildCategoryMetadata({
  title: "Gaming News",
  description:
    "Pusat informasi berita game terbaru, rilisan konsol PlayStation, Xbox, Nintendo, PC gaming, dan update industri game terkini di Daily Diction.",
  path: "/game",
});

export default async function GamePage() {
  const [articlesRes, adsRes] = await Promise.all([
    getPaginatedContent("articles?type=article&page=1&per_page=8", 8),
    getAdvertisements().catch(() => ({ data: [] })),
  ]);

  const sidebarAds = (adsRes?.data || []).filter(
    (ad: AdvertisementItem) => ad.position === "sidebar",
  );

  return (
    <GameClient
      initialArticles={articlesRes.items}
      initialTotalPages={articlesRes.totalPages}
      initialSidebarAds={sidebarAds}
      initialLoaded={articlesRes.ok}
    />
  );
}
