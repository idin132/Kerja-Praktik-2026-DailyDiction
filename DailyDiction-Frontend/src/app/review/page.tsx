import type { Metadata } from "next";
import ReviewClient from "./ReviewClient";
import { getGameReviews } from "@/lib/api";
import { buildCategoryMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildCategoryMetadata({
  title: "Game Reviews",
  description:
    "Ulasan dan review game mendalam untuk PC, PlayStation, Xbox, Nintendo Switch, dan Mobile beserta opini jujur tim Daily Diction.",
  path: "/review",
});

export default async function ReviewPage() {
  const reviews = await getGameReviews().catch(() => []);

  return (
    <ReviewClient
      initialReviews={reviews}
      initialLoaded={reviews.length > 0}
    />
  );
}
