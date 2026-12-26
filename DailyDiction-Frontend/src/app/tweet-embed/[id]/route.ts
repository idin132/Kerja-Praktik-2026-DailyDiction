import { unstable_cache } from "next/cache";
import { NextResponse } from "next/server";
import { getTweet } from "react-tweet/api";

// Cache hasil Syndication API per tweet selama 24 jam agar setiap tweet
// hanya diambil sekali dari server Twitter, bukan setiap ada pengunjung.
// Path ini sengaja di luar /api/* karena di domain produksi /api/*
// diarahkan LiteSpeed ke backend Laravel (/api/v1), bukan ke Next.js.
const getCachedTweet = unstable_cache(
  async (id: string) => getTweet(id),
  ["tweet"],
  { revalidate: 86400 }
);

const TWEET_ID_PATTERN = /^\d{1,40}$/;

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  if (!TWEET_ID_PATTERN.test(id)) {
    return NextResponse.json(
      { error: "Invalid tweet id." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  try {
    const tweet = await getCachedTweet(id);

    return NextResponse.json(
      { data: tweet ?? null },
      {
        status: tweet ? 200 : 404,
        headers: {
          "Cache-Control": tweet
            ? "public, max-age=86400, s-maxage=86400, stale-while-revalidate=604800"
            : "public, max-age=300, s-maxage=300",
        },
      }
    );
  } catch (error) {
    console.error(`Failed to fetch tweet ${id}:`, error);
    return NextResponse.json(
      { error: "Failed to fetch tweet." },
      { status: 502, headers: { "Cache-Control": "no-store" } }
    );
  }
}
