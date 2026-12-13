import type { Metadata, Viewport } from "next";
import Game from "./GameScreen";
type Props = { params: Promise<{ lang: string }> };
export const viewport: Viewport = {
  themeColor: "#0b0718",
  viewportFit: "cover",
};
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const en = (await params).lang === "en";
  const title = "LAST CALL · Midnight Arcade";
  const description = en
    ? "One bartender. Ten minutes until closing."
    : "閉店まであと10分。店長ひとりで酔っ払いの大群を迎え撃つ。";
  const images = ["/arcade/last-call.webp"];
  return {
    title,
    description,
    alternates: {
      canonical: en ? "/en/arcade" : "/arcade",
      languages: { ja: "/arcade", en: "/en/arcade" },
    },
    openGraph: { title, description, images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}
export default async function Arcade({ params }: Props) {
  return <Game en={(await params).lang === "en"} />;
}
