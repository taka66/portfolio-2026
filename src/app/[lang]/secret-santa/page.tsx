import type { Metadata } from "next";
import Santa from "./Santa";
import { toLocale } from "@/i18n/config";
export const metadata: Metadata = {
  title: "Secret Santa",
  description: "今年は、誰のサンタになる？",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
  alternates: { canonical: null, languages: {} },
  openGraph: {
    title: "Secret Santa",
    description: "今年は、誰のサンタになる？",
    images: [],
  },
  twitter: { card: "summary", title: "Secret Santa", images: [] },
};
export default async function Page({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  return <Santa en={toLocale((await params).lang) === "en"} />;
}
