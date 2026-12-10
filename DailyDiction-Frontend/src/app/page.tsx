import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import YoutubeHero from "@/components/YoutubeHero";
import YoutubeShorts from "@/components/YoutubeShorts";
import TechSection from "@/components/TechSection";
import EntertainmentSection from "@/components/EntertainmentSection";
import AdCarousel from "@/components/AdCarousel";
import { NewsFeedCard, ReviewCard } from "@/components/Cards";
import { DiscordWidget } from "@/components/Sidebar";
import Footer from "@/components/Footer";
import {
  getArticles,
  getGameReviews,
  getAdvertisements,
} from "@/lib/api";
import { getYouTubeVideos } from "@/lib/youtube";
import { Flame, Star, ArrowRight } from "lucide-react";
import TrendingSection from "@/components/TrendingSection";
import StickySidebar from "@/components/StickySidebar";

export const metadata: Metadata = {
  title: {
    absolute: "Daily Diction - Portal Berita & Ulasan Game",
  },
  description:
    "Pusat informasi berita game, rilisan konsol, hardware PC, ulasan game, dan tren pop-culture terbaru.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "id_ID",
    url: "https://dailydiction.id",
    siteName: "Daily Diction",
    title: "Daily Diction - Portal Berita & Ulasan Game",
    description:
      "Pusat informasi berita game, rilisan konsol, hardware PC, ulasan game, dan tren pop-culture terbaru.",
    images: ["/image/logo-dd.png"],
  },
};

// OPTIMASI LCP: ISR (Cache 60 Detik)
export const revalidate = 60;

function formatImageUrl(
  imageUrl: string | null | undefined,
  fallback: string,
): string {
  if (!imageUrl || typeof imageUrl !== "string") return fallback;

  const clean = imageUrl.trim();

  // Handle URL Eksternal (http:// atau https://)
  if (clean.startsWith("http://") || clean.startsWith("https://")) {
    if (clean.includes("dailydiction.id/storage/http")) {
      return clean.replace(
        /https?:\/\/[^\/]+\/storage\/(https?:\/\/)/i,
        "$1",
      );
    }
    return clean;
  }

  // Handle Storage Lokal Laravel
  let cleanPath = clean.replace(/^\/+/, "");
  if (!cleanPath.startsWith("storage/")) {
    cleanPath = `storage/${cleanPath}`;
  }

  return `https://dailydiction.id/${cleanPath}`;
}

// HELPER SANITASI STRING
function safeStringify(val: any, fallback: string = ""): string {
  if (val === null || val === undefined) return fallback;
  if (typeof val === "string") return val || fallback;
  if (typeof val === "number" || typeof val === "boolean") return String(val);
  if (typeof val === "object") {
    if (val.name) return String(val.name);
    if (val.title) return String(val.title);
    if (val.label) return String(val.label);
    if (val.username) return String(val.username);
  }
  return fallback;
}

export default async function Home() {
  const [articlesData, reviewsData, adsData, allYouTubeVideos] =
    await Promise.all([
      getArticles().catch(() => ({ data: [] })),
      getGameReviews().catch(() => ({ data: [] })),
      getAdvertisements().catch(() => ({ data: [] })),
      getYouTubeVideos(50).catch(() => []),
    ]);

  const rawArticles = Array.isArray(articlesData)
    ? articlesData
    : articlesData?.data || [];
  let reviews = Array.isArray(reviewsData)
    ? reviewsData
    : reviewsData?.data || [];

  const adsList: any[] =
    adsData?.data || (Array.isArray(adsData) ? adsData : []);

  const horizontalBannerAds = adsList.filter(
    (ad: any) => ad.position === "horizontal",
  );

  const sidebarAds = adsList.filter((ad: any) => ad.position === "sidebar");

  const isReviewItem = (item: any) => {
    if (
      item.type?.toLowerCase() === "review" ||
      item.type?.toLowerCase() === "reviews"
    ) {
      return true;
    }

    const cats = [
      ...(Array.isArray(item.category_input)
        ? item.category_input
        : [item.category_input]),
      ...(Array.isArray(item.category) ? item.category : [item.category]),
      ...(Array.isArray(item.categories)
        ? item.categories.map((c: any) => c.name)
        : []),
    ]
      .filter(Boolean)
      .map((c) => safeStringify(c).toUpperCase());

    return cats.some((cat) => cat.includes("REVIEW") || cat.includes("ULASAN"));
  };

  const newsArticles = rawArticles.filter((item: any) => !isReviewItem(item));

  if (reviews.length === 0) {
    reviews = rawArticles.filter((item: any) => isReviewItem(item));
  }

  const getDurationInSeconds = (duration: string) => {
    let hours = 0,
      minutes = 0,
      seconds = 0;
    const hMatch = duration.match(/(\d+)H/);
    const mMatch = duration.match(/(\d+)M/);
    const sMatch = duration.match(/(\d+)S/);

    if (hMatch) hours = parseInt(hMatch[1]);
    if (mMatch) minutes = parseInt(mMatch[1]);
    if (sMatch) seconds = parseInt(sMatch[1]);

    return hours * 3600 + minutes * 60 + seconds;
  };

  const shortsList = allYouTubeVideos.filter((vid: any) => {
    const durationStr = vid.contentDetails?.duration || "";
    const durationSec = getDurationInSeconds(durationStr);
    const title = vid.snippet?.title?.toLowerCase() || "";
    const desc = vid.snippet?.description?.toLowerCase() || "";

    return (
      durationSec <= 180 || title.includes("#short") || desc.includes("#short")
    );
  });

  const longVideosList = allYouTubeVideos.filter((vid: any) => {
    const durationStr = vid.contentDetails?.duration || "";
    const durationSec = getDurationInSeconds(durationStr);
    const title = vid.snippet?.title?.toLowerCase() || "";
    const desc = vid.snippet?.description?.toLowerCase() || "";

    const isShort =
      durationSec <= 180 || title.includes("#short") || desc.includes("#short");

    return !isShort;
  });

  return (
    <div className="min-h-screen bg-dark-bg text-text-primary selection:bg-[#FFD700] selection:text-black">
      <Navbar />
      <HeroSection />

      <main className="mx-auto max-w-[1600px] px-4 py-8 sm:px-6 lg:px-8">
        <YoutubeHero videos={longVideosList} />

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 2xl:gap-12 mt-8 items-start">
          {/* KOLOM KIRI */}
          <div className="xl:col-span-8 2xl:col-span-9 space-y-8 2xl:space-y-12 min-w-0">
            {/* BANNER HORIZONTAL */}
            <div className="w-full aspect-[4/1] sm:aspect-[6/1] md:aspect-[8/1] max-h-[160px] rounded-xl border border-dashed border-dark-border bg-dark-bg/30 relative overflow-hidden">
              <AdCarousel
                ads={horizontalBannerAds}
                interval={5000}
                fallbackText="Space Iklan Horizontal"
                dimensions="1200 x 250 px"
                objectFit="object-contain"
              />
            </div>

            {/* News Feed Section */}
            <section>
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2">
                  <Flame className="h-5 w-5 text-[#FFD700]" />
                  <h2 className="text-lg font-black uppercase tracking-wider text-text-primary">
                    News Feed
                  </h2>
                </div>
                <a
                  href="/game"
                  className="flex items-center gap-1 text-xs font-mono font-bold text-[#FFD700] hover:underline hover:opacity-80 transition-opacity"
                >
                  <span>ALL NEWS</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </a>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                {newsArticles.slice(0, 6).map((item: any) => {
                  let rawCategory = ["Berita"];

                  if (item.category_input && item.category_input.length > 0) {
                    rawCategory = item.category_input;
                  } else if (item.category && item.category.length > 0) {
                    rawCategory = item.category;
                  } else if (item.categories && item.categories.length > 0) {
                    rawCategory = item.categories.map((c: any) => c.name);
                  }

                  const finalCategory = Array.isArray(rawCategory)
                    ? rawCategory.map((c) => safeStringify(c, "Berita"))
                    : [safeStringify(rawCategory, "Berita")];

                  return (
                    <NewsFeedCard
                      key={item.id}
                      category={finalCategory}
                      categoryColor="yellow"
                      title={safeStringify(item.title)}
                      summary={safeStringify(item.summary)}
                      imageUrl={formatImageUrl(
                        item.image_url ||
                          item.image_full_url ||
                          item.thumbnail ||
                          item.thumbnail_url ||
                          item.image,
                        "https://images.unsplash.com/photo-1550745165-9bc0b252726f?q=80&w=800",
                      )}
                      slug={safeStringify(item.slug)}
                      author={safeStringify(item.author, "Redaksi")}
                      createdAt={item.created_at}
                      views={item.views}
                    />
                  );
                })}
              </div>
            </section>

            {/* Game Reviews Section */}
            <section>
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2">
                  <Star className="h-5 w-5 text-[#FFD700] fill-[#FFD700]" />
                  <h2 className="text-lg font-black uppercase tracking-wider text-text-primary">
                    Ulasan Game Terbaru
                  </h2>
                </div>
                <a
                  href="/review"
                  className="flex items-center gap-1 text-xs font-mono font-bold text-[#FFD700] hover:underline hover:opacity-80 transition-opacity"
                >
                  <span>SEMUA REVIEW</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </a>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                {reviews.length > 0 ? (
                  reviews.slice(0, 9).map((review: any) => {
                    const rawPlatform = review.platform || review.category || ["PC"];
                    const finalPlatform = Array.isArray(rawPlatform)
                      ? rawPlatform.map((p) => safeStringify(p, "PC"))
                      : [safeStringify(rawPlatform, "PC")];

                    return (
                      <ReviewCard
                        key={review.id}
                        summary={safeStringify(review.summary)}
                        title={safeStringify(review.title)}
                        platform={finalPlatform}
                        imageUrl={formatImageUrl(
                          review.image_url ||
                            review.image_full_url ||
                            review.thumbnail ||
                            review.thumbnail_url ||
                            review.image,
                          "https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=800",
                        )}
                        slug={safeStringify(review.slug)}
                        views={review.views}
                      />
                    );
                  })
                ) : (
                  <p className="text-xs font-mono text-text-muted col-span-full">
                    Belum ada ulasan game yang dipublikasikan dari Admin Panel.
                  </p>
                )}
              </div>
            </section>

            <TechSection />
            <EntertainmentSection />
            <YoutubeShorts videos={shortsList} />
          </div>

          {/* KOLOM KANAN (SIDEBAR STICKY) */}
          <StickySidebar
            className="xl:col-span-4 2xl:col-span-3 xl:self-stretch"
            innerClassName="space-y-8"
            minBreakpoint={1280}
          >
            <div className="w-full flex justify-center">
              <div className="w-full max-w-[330px] aspect-[4/3] rounded-xl border border-dashed border-dark-border bg-dark-bg/30 relative overflow-hidden group flex items-center justify-center">
                <AdCarousel
                  ads={sidebarAds}
                  interval={5000}
                  fallbackText="Space Iklan Google Ads"
                  dimensions="300 x 250 px"
                  objectFit="object-contain"
                />
              </div>
            </div>

            <DiscordWidget />
            <TrendingSection />
          </StickySidebar>
        </div>
      </main>

      <Footer />

      {/* SCROLLBAR NATIVE STANDAR BROWSER */}
      <style
        dangerouslySetInnerHTML={{
          __html: `
          html {
            overflow-y: scroll;
          }
        `,
        }}
      />
    </div>
  );
}