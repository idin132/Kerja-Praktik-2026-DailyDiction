import type { Metadata } from "next";
import ReelsClient from "./ReelsClient";
import { getReelsList } from "@/lib/api";
import { buildCategoryMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildCategoryMetadata({
  title: "Reels & Shorts",
  description:
    "Tonton video pendek, cuplikan gameplay, dan reels berita game terbaru dari Daily Diction.",
  path: "/reels",
});

export default async function ReelsPage() {
  const reelsRes = await getReelsList();

  return (
    <ReelsClient
      initialReels={reelsRes.items}
      initialLoaded={reelsRes.ok}
    />
  );
}
