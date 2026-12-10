import type { Metadata } from "next";

export const SITE_URL = "https://dailydiction.id";
export const SITE_NAME = "Daily Diction";
export const DEFAULT_OG_IMAGE = `${SITE_URL}/image/logo-dd.png`;

export function safeSeoString(val: unknown, fallback = ""): string {
  if (val === null || val === undefined) return fallback;
  if (typeof val === "string") return val.trim() || fallback;
  if (typeof val === "number" || typeof val === "boolean") return String(val);
  if (typeof val === "object") {
    const obj = val as Record<string, unknown>;
    const candidate =
      obj.name ?? obj.title ?? obj.label ?? obj.username ?? obj.slug;
    if (candidate !== undefined && candidate !== null) {
      return String(candidate).trim() || fallback;
    }
  }
  return fallback;
}

export function stripHtmlAndNormalize(text: string): string {
  return text
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, " ")
    .trim();
}

export function extractPlainTextFromContent(content: unknown): string {
  if (!content) return "";
  if (typeof content === "string") return stripHtmlAndNormalize(content);
  if (Array.isArray(content)) {
    return stripHtmlAndNormalize(
      content
        .map((block) => {
          if (typeof block === "string") return block;
          if (block && typeof block === "object") {
            const obj = block as Record<string, unknown>;
            return String(
              obj.content ?? obj.html ?? obj.text ?? obj.value ?? "",
            );
          }
          return "";
        })
        .join(" "),
    );
  }
  if (typeof content === "object") {
    const obj = content as Record<string, unknown>;
    return stripHtmlAndNormalize(
      String(obj.content ?? obj.html ?? obj.text ?? obj.value ?? ""),
    );
  }
  return "";
}

export function truncateDescription(
  summary: unknown,
  content?: unknown,
  fallback = "Baca berita game, teknologi, dan ulasan terbaru di Daily Diction.",
  maxLength = 158,
): string {
  const rawSummary = safeSeoString(summary);
  const cleanSummary = rawSummary ? stripHtmlAndNormalize(rawSummary) : "";
  const source =
    cleanSummary || extractPlainTextFromContent(content) || fallback;

  if (source.length <= maxLength) return source;
  const sliced = source.slice(0, maxLength - 3);
  const lastSpace = sliced.lastIndexOf(" ");
  return `${lastSpace > 80 ? sliced.slice(0, lastSpace) : sliced}...`;
}

export function resolveAbsoluteImageUrl(
  itemOrUrl: unknown,
  fallback = DEFAULT_OG_IMAGE,
): string {
  if (!itemOrUrl) return fallback;

  let rawUrl: unknown = itemOrUrl;
  if (typeof itemOrUrl === "object") {
    const item = itemOrUrl as Record<string, unknown>;
    rawUrl =
      item.banner_image ??
      item.image_full_url ??
      item.thumbnail_url ??
      item.image_path ??
      item.image_url ??
      item.thumbnail ??
      item.image;
  }

  let clean = safeSeoString(rawUrl);
  if (!clean || clean.startsWith("data:") || clean.startsWith("blob:")) {
    return fallback;
  }

  if (
    clean.includes("localhost") ||
    clean.includes("127.0.0.1") ||
    (clean.includes("/storage/") && !clean.includes("dailydiction.id"))
  ) {
    const storageIdx = clean.indexOf("/storage/");
    if (storageIdx !== -1) {
      clean = clean.substring(storageIdx + 1);
    }
  }

  if (clean.includes("dailydiction.id/storage/http")) {
    clean = clean.replace(
      /https?:\/\/[^\/]+\/storage\/(https?:\/\/)/i,
      "$1",
    );
  }

  if (clean.startsWith("http://")) {
    return clean.replace("http://", "https://");
  }
  if (clean.startsWith("https://")) {
    return clean;
  }

  if (clean.startsWith("/image/")) {
    return `${SITE_URL}${clean}`;
  }

  const cleanPath = clean.replace(/^\/+/, "");
  if (cleanPath.startsWith("storage/") || cleanPath.startsWith("image/")) {
    return `${SITE_URL}/${cleanPath}`;
  }

  return `${SITE_URL}/storage/${cleanPath}`;
}

export function extractPrimaryCategory(
  item: Record<string, unknown>,
  fallback = "Gaming",
): string {
  const categories = item.categories;
  if (Array.isArray(categories) && categories.length > 0) {
    const first = safeSeoString(categories[0]);
    if (first) return first;
  }

  const catInput = item.category_input;
  if (Array.isArray(catInput) && catInput.length > 0) {
    const first = safeSeoString(catInput[0]);
    if (first) return first;
  } else if (catInput) {
    const single = safeSeoString(catInput);
    if (single) return single;
  }

  const cat = item.category;
  if (Array.isArray(cat) && cat.length > 0) {
    const first = safeSeoString(cat[0]);
    if (first) return first;
  } else if (typeof cat === "string" && cat.trim()) {
    if (cat.trim().startsWith("[")) {
      try {
        const parsed = JSON.parse(cat);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const first = safeSeoString(parsed[0]);
          if (first) return first;
        }
      } catch {
        return cat.trim();
      }
    }
    return cat.trim();
  }

  return fallback;
}

export function buildArticleMetadata({
  item,
  pathPrefix,
  fallbackSection,
  notFoundTitle,
}: {
  item: Record<string, unknown> | null;
  pathPrefix: "/artikel" | "/review";
  fallbackSection: string;
  notFoundTitle: string;
}): Metadata {
  if (!item || !item.title) {
    return {
      title: notFoundTitle,
      robots: { index: false, follow: false },
    };
  }

  const slug = safeSeoString(item.slug);
  const title = safeSeoString(item.title, SITE_NAME);
  const description = truncateDescription(item.summary, item.content);
  const imageUrl = resolveAbsoluteImageUrl(item);
  const canonicalPath = `${pathPrefix}/${slug}`;
  const fullUrl = `${SITE_URL}${canonicalPath}`;
  const authorName = safeSeoString(item.author, "Redaksi Daily Diction");
  const section = extractPrimaryCategory(item, fallbackSection);
  const publishedTime = safeSeoString(item.published_at || item.created_at);
  const modifiedTime = safeSeoString(
    item.updated_at || item.published_at || item.created_at,
  );

  return {
    title,
    description,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      type: "article",
      locale: "id_ID",
      url: fullUrl,
      siteName: SITE_NAME,
      title,
      description,
      section,
      ...(publishedTime ? { publishedTime } : {}),
      ...(modifiedTime ? { modifiedTime } : {}),
      authors: [authorName],
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [imageUrl],
    },
  };
}

export function buildCategoryMetadata({
  title,
  description,
  path,
  image = DEFAULT_OG_IMAGE,
}: {
  title: string;
  description: string;
  path: string;
  image?: string;
}): Metadata {
  const imageUrl = resolveAbsoluteImageUrl(image);
  const fullUrl = `${SITE_URL}${path}`;

  return {
    title,
    description,
    alternates: {
      canonical: path,
    },
    openGraph: {
      type: "website",
      locale: "id_ID",
      url: fullUrl,
      siteName: SITE_NAME,
      title,
      description,
      images: [{ url: imageUrl, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [imageUrl],
    },
  };
}
