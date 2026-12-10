import type { Metadata } from "next";
import KomunitasClient from "./KomunitasClient";
import { buildCategoryMetadata } from "@/lib/seo";

export const metadata: Metadata = buildCategoryMetadata({
  title: "Komunitas Gamer",
  description:
    "Ruang diskusi, cari teman mabar, berbagi PC build, dan ngobrol seputar pop culture bersama komunitas Daily Diction.",
  path: "/komunitas",
});

export default function CommunityPage() {
  return <KomunitasClient />;
}
