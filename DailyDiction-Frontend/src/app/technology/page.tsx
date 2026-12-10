import type { Metadata } from "next";
import TechnologyClient, { type TechItem } from "./TechnologyClient";
import {
  getAdvertisements,
  getPaginatedContent,
  type AdvertisementItem,
} from "@/lib/api";
import { buildCategoryMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildCategoryMetadata({
  title: "Technology & Hardware",
  description:
    "Berita teknologi terbaru, pengujian hardware PC, GPU, prosesor, gadget, dan perangkat gaming terkini di Daily Diction.",
  path: "/technology",
});

export default async function TechnologyPage() {
  const [techRes, adsRes] = await Promise.all([
    getPaginatedContent<TechItem>("technologies?page=1&per_page=8", 8),
    getAdvertisements().catch(() => ({ data: [] })),
  ]);

  const sidebarAds = (adsRes?.data || []).filter(
    (ad: AdvertisementItem) => ad.position === "sidebar",
  );

  return (
    <TechnologyClient
      initialTechList={techRes.items}
      initialTotalPages={techRes.totalPages}
      initialSidebarAds={sidebarAds}
      initialLoaded={techRes.ok}
    />
  );
}
