"use client";

import React, { Component, ReactNode, useEffect, useRef, useState } from "react";
import { EmbeddedTweet } from "react-tweet";
import type { Tweet as TweetData } from "react-tweet/api";

class SafeTweetBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: any) {
    console.warn("React-Tweet error caught safely:", error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="p-4 my-2 rounded-lg border border-dark-border bg-dark-card/50 text-center text-xs font-mono text-text-muted">
          Gagal memuat Tweet (Embed diblokir atau Tweet telah dihapus)
        </div>
      );
    }
    return this.props.children;
  }
}

type TwitterWidgets = {
  widgets?: { load: (element?: HTMLElement) => Promise<unknown> };
};

let widgetsScriptPromise: Promise<void> | null = null;

function loadTwitterWidgets(): Promise<void> {
  if (!widgetsScriptPromise) {
    widgetsScriptPromise = new Promise<void>((resolve) => {
      const win = window as Window & { twttr?: TwitterWidgets };
      if (win.twttr?.widgets?.load) {
        resolve();
        return;
      }
      const script = document.createElement("script");
      script.src = "https://platform.x.com/widgets.js";
      script.async = true;
      script.onload = () => resolve();
      script.onerror = () => resolve();
      document.head.appendChild(script);
    });
  }
  return widgetsScriptPromise;
}

type TweetEmbedState =
  | { status: "loading" }
  | { status: "ready"; data: TweetData | null; oembedHtml: string | null }
  | { status: "error" };

function TweetEmbed({ tweetId }: { tweetId: string }) {
  const [state, setState] = useState<TweetEmbedState>({ status: "loading" });
  const oembedRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`/tweet-embed/${tweetId}`);
        const json = (await res.json().catch(() => null)) as {
          data?: TweetData | null;
          oembedHtml?: string | null;
        } | null;
        if (cancelled) return;
        if (!json) {
          setState({ status: "error" });
          return;
        }
        setState({
          status: "ready",
          data: json.data ?? null,
          oembedHtml: json.oembedHtml ?? null,
        });
      } catch {
        if (!cancelled) setState({ status: "error" });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [tweetId]);

  const oembedHtml = state.status === "ready" ? state.oembedHtml : null;

  useEffect(() => {
    if (!oembedHtml) return;
    let cancelled = false;
    loadTwitterWidgets().then(() => {
      if (cancelled) return;
      const win = window as Window & { twttr?: TwitterWidgets };
      win.twttr?.widgets?.load(oembedRef.current ?? undefined)?.catch(() => {});
    });
    return () => {
      cancelled = true;
    };
  }, [oembedHtml]);

  if (state.status === "loading") {
    return (
      <div className="w-full h-40 rounded-xl border border-dark-border bg-dark-card/50 animate-pulse" />
    );
  }

  if (state.status === "ready" && state.data) {
    return <EmbeddedTweet tweet={state.data} />;
  }

  if (state.status === "ready" && state.oembedHtml) {
    return (
      <div
        ref={oembedRef}
        className="tweet-oembed w-full flex justify-center [&_blockquote]:mx-auto"
        dangerouslySetInnerHTML={{ __html: state.oembedHtml }}
      />
    );
  }

  return (
    <a
      href={`https://x.com/i/status/${tweetId}`}
      target="_blank"
      rel="noopener noreferrer"
      className="block p-4 my-2 rounded-lg border border-dark-border bg-dark-card/50 text-center text-xs font-mono text-text-muted hover:text-text-primary transition-colors"
    >
      Tweet tidak dapat disematkan. Lihat di X ↗
    </a>
  );
}

function sanitizeContent(html: string): string {
  if (!html) return "";

  let clean = html
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F]/g, "")
    .replace(/\s*class="w-full h-full border-0 rounded-xl"/gi, "")
    .replace(/%3Cdiv%3E/gi, "")
    .replace(/%3Cdiv/gi, "")
    .replace(/div%3E%3Cdiv/gi, "");

  clean = clean.replace(
    /https?:\/\/[^\/]+\/storage\/(https?:\/\/)/gi,
    "\$1"
  );

  return clean;
}

export default function TweetRenderer({ htmlContent }: { htmlContent: string }) {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!htmlContent) return null;

  const cleaned = sanitizeContent(htmlContent);

  // KUNCI UTAMA: Selama proses Server Rendering (SSR / saat di-refresh), 
  // render HTML biasa saja tanpa parsing Tweet agar TIDAK BENTROK/HYDRATION ERROR.
  if (!isMounted) {
    return (
      <div
        className="rich-text-content prose prose-invert max-w-none text-text-primary leading-relaxed mb-8"
        dangerouslySetInnerHTML={{ __html: cleaned }}
      />
    );
  }

  // Setelah dimuat di browser (Client-Side), baru parse Tweet ID
  const hasTweet = /(?:x|twitter)\.com\/[^\/]+\/status\/\d+/i.test(cleaned);

  if (!hasTweet) {
    return (
      <div
        className="animate-fade-up-2 rich-text-content prose prose-invert max-w-none text-text-primary leading-relaxed mb-8"
        dangerouslySetInnerHTML={{ __html: cleaned }}
      />
    );
  }

  const marker = "___TWEET_BLOCK_";
  const markerEnd = "___";

  let parsed = cleaned;

  // 1. Replace tag oembed dari CKEditor
  parsed = parsed.replace(
    /<figure[^>]*>\s*<oembed[^>]*url=["']https?:\/\/(?:www\.)?(?:x|twitter)\.com\/[^\/]+\/status\/(\d+)[^"']*["'][^>]*>\s*<\/oembed>\s*<\/figure>/gi,
    `${marker}$1${markerEnd}`
  );

  // 2. Replace anchor link / plain text link Tweet
  parsed = parsed.replace(
    /(?:<p[^>]*>)?\s*(?:<a[^>]*href=["'][^"']*(?:x|twitter)\.com\/[^\/]+\/status\/(\d+)[^"']*["'][^>]*>.*?<\/a>|https?:\/\/(?:www\.)?(?:x|twitter)\.com\/[^\/]+\/status\/(\d+)(?:\?[^\s<"']*)?)\s*(?:<\/p>)?/gi,
    (match, id1, id2) => {
      const tweetId = id1 || id2;
      return tweetId ? `${marker}${tweetId}${markerEnd}` : match;
    }
  );

  const parts: (string | { tweetId: string })[] = [];
  const regexSplit = new RegExp(`${marker}(\\d+)${markerEnd}`, "g");
  let lastIndex = 0;
  let match;

  try {
    while ((match = regexSplit.exec(parsed)) !== null) {
      if (match.index > lastIndex) {
        const textChunk = parsed.substring(lastIndex, match.index);
        if (textChunk) parts.push(textChunk);
      }
      if (match[1]) {
        parts.push({ tweetId: match[1] });
      }
      lastIndex = regexSplit.lastIndex;
    }

    if (lastIndex < parsed.length) {
      const remainingChunk = parsed.substring(lastIndex);
      if (remainingChunk) parts.push(remainingChunk);
    }
  } catch (err) {
    console.error("Error parsing tweet split:", err);
    return (
      <div
        className="rich-text-content prose prose-invert max-w-none text-text-primary leading-relaxed mb-8"
        dangerouslySetInnerHTML={{ __html: cleaned }}
      />
    );
  }

  return (
    <div className="animate-fade-up-2 rich-text-content prose prose-invert max-w-none text-text-primary leading-relaxed mb-8">
      {parts.map((item, index) => {
        if (typeof item === "object" && item?.tweetId) {
          return (
            <div key={`tweet-${index}`} className="flex justify-center w-full my-6 py-0 not-prose">
              <div className="w-full max-w-lg">
                <SafeTweetBoundary>
                  <TweetEmbed tweetId={item.tweetId} />
                </SafeTweetBoundary>
              </div>
            </div>
          );
        }

        return (
          <div
            key={`html-${index}`}
            dangerouslySetInnerHTML={{ __html: String(item || "") }}
          />
        );
      })}
    </div>
  );
}