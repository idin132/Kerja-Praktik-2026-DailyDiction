import { unstable_cache } from "next/cache";
import { NextResponse } from "next/server";
import { getTweet, type Tweet } from "react-tweet/api";

// Path ini sengaja di luar /api/* karena di domain produksi /api/*
// diarahkan LiteSpeed ke backend Laravel (/api/v1), bukan ke Next.js.
interface TweetEmbedResult {
  data: Tweet | null;
  oembedHtml: string | null;
}

async function fetchOEmbedHtml(id: string): Promise<string | null> {
  const tweetUrl = `https://x.com/i/status/${id}`;
  const res = await fetch(
    `https://publish.twitter.com/oembed?url=${encodeURIComponent(
      tweetUrl
    )}&omit_script=1`,
    { headers: { Accept: "application/json" } }
  );
  if (!res.ok) return null;

  const json: { html?: unknown; url?: unknown } = await res.json();
  const html = typeof json.html === "string" ? json.html : "";
  if (!html) return null;
  if (typeof json.url === "string" && !json.url.endsWith(`/status/${id}`)) {
    return null;
  }
  return html;
}

// Syndication API sering menolak panggilan server-to-server dari IP
// shared hosting (403), jadi bila gagal/kosong dipakai oEmbed resmi
// Twitter sebagai fallback. Hasilnya (termasuk kegagalan total)
// di-cache di server selama 5 menit; respons sukses tetap boleh
// di-cache browser/CDN selama 24 jam lewat header di bawah.
const resolveTweetEmbed = unstable_cache(
  async (id: string): Promise<TweetEmbedResult> => {
    let data: Tweet | null = null;
    let oembedHtml: string | null = null;

    try {
      data = (await getTweet(id)) ?? null;
    } catch (error) {
      console.error(`Syndication fetch failed for tweet ${id}:`, error);
    }

    if (!data) {
      try {
        oembedHtml = await fetchOEmbedHtml(id);
      } catch (error) {
        console.error(`oEmbed fetch failed for tweet ${id}:`, error);
      }
    }

    return { data, oembedHtml };
  },
  ["tweet-embed"],
  { revalidate: 300 }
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

  const { data, oembedHtml } = await resolveTweetEmbed(id);
  const found = Boolean(data || oembedHtml);

  return NextResponse.json(
    { data, oembedHtml },
    {
      status: found ? 200 : 404,
      headers: {
        "Cache-Control": found
          ? "public, max-age=86400, s-maxage=86400, stale-while-revalidate=604800"
          : "public, max-age=300, s-maxage=300",
      },
    }
  );
}
