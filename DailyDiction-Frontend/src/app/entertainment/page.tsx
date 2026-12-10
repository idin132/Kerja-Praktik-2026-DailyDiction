import type { Metadata } from "next";
import EntertainmentClient from "./EntertainmentClient";
import {
  getAdvertisements,
  getPaginatedContent,
  type AdvertisementItem,
} from "@/lib/api";
import { buildCategoryMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildCategoryMetadata({
  title: "Entertainment & Pop Culture",
  description:
    "Update pop culture, film, serial, anime, musik, dan tren hiburan pilihan gamer masa kini di Daily Diction.",
  path: "/entertainment",
});

export default async function EntertainmentPage() {
  const [entRes, adsRes] = await Promise.all([
    getPaginatedContent("articles?type=entertainment&page=1&per_page=8", 8),
    getAdvertisements().catch(() => ({ data: [] })),
  ]);

  const sidebarAds = (adsRes?.data || []).filter(
    (ad: AdvertisementItem) => ad.position === "sidebar",
  );

  return (
    <EntertainmentClient
      initialArticles={entRes.items}
      initialTotalPages={entRes.totalPages}
      initialSidebarAds={sidebarAds}
      initialLoaded={entRes.ok}
    />
  );
}
