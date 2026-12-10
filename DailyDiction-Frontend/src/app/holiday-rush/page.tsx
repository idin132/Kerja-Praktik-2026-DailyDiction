import type { Metadata } from "next";
import HolidayRushClient from "./HolidayRushClient";
import { buildCategoryMetadata } from "@/lib/seo";

export const metadata: Metadata = buildCategoryMetadata({
  title: "Holiday Rush Board Game",
  description:
    "Kenali Holiday Rush, board game seru bertema perjalanan liburan Jawa - Bali karya Daily Diction lengkap dengan aturan main, kartu efek, dan info pemesanan.",
  path: "/holiday-rush",
  image: "/image/holiday-rush/HR_Logo_BG.png",
});

export default function HolidayRushPage() {
  return <HolidayRushClient />;
}
