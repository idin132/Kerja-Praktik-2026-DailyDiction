import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

interface SitemapEntry {
  slug: string;
  type?: string | null;
  published_at?: string | null;
  updated_at?: string | null;
  created_at?: string | null;
}

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "https://dailydiction.id/api/v1";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: SITE_URL,
      lastModified: now,
      changeFrequency: "daily",
      priority: 1.0,
    },
    {
      url: `${SITE_URL}/game`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/review`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/technology`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/entertainment`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/reels`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/holiday-rush`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/komunitas`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/about`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.6,
    },
  ];

  try {
    const res = await fetch(`${API_BASE_URL}/sitemap`, {
      headers: { Accept: "application/json" },
      next: { revalidate: 3600 },
    });

    if (!res.ok) {
      return staticRoutes;
    }

    const json = await res.json();
    const items: SitemapEntry[] = Array.isArray(json?.data)
      ? json.data
      : Array.isArray(json)
        ? json
        : [];

    const dynamicRoutes: MetadataRoute.Sitemap = items
      .filter((item) => item?.slug)
      .map((item) => {
        const type = (item.type || "").toLowerCase();
        const isReview = type === "review" || type === "reviews";
        const path = isReview
          ? `/review/${item.slug}`
          : `/artikel/${item.slug}`;
        const rawDate = item.updated_at || item.published_at || item.created_at;
        const parsedDate = rawDate ? new Date(rawDate) : now;

        return {
          url: `${SITE_URL}${path}`,
          lastModified: Number.isNaN(parsedDate.getTime()) ? now : parsedDate,
          changeFrequency: isReview ? "weekly" : "daily",
          priority: 0.8,
        };
      });

    return [...staticRoutes, ...dynamicRoutes];
  } catch (error) {
    console.warn("Gagal mengambil data sitemap:", error);
    return staticRoutes;
  }
}
