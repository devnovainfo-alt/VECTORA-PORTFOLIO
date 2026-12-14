import type { Metadata, Viewport } from "next";
import { DM_Sans, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-heading",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const dmSans = DM_Sans({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["500", "700"],
});

export const metadata: Metadata = {
  title: "VECTORA DIGITAL — Agence Créative & Performance Digitale à Alger",
  description:
    "Production vidéo cinéma & Reels 9:16, UI/UX Figma, sites web Next.js/E-Commerce CIB/Edahabia, campagnes Meta & TikTok Ads (50K à 1M+ vues garanties) à Alger, Algérie.",
  keywords: [
    "agence digitale Alger",
    "production vidéo Reels Algérie",
    "création site web Alger",
    "e-commerce CIB Edahabia",
    "Meta Ads TikTok Ads Algérie",
    "Vectora Digital",
  ],
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#F5F7FF",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="fr"
      className={`${spaceGrotesk.variable} ${dmSans.variable} ${jetbrainsMono.variable} h-full scroll-smooth antialiased`}
    >
      <head>
        <meta name="color-scheme" content="light" />
      </head>
      <body className="min-h-full flex flex-col bg-[var(--bg-primary)] text-[var(--text-primary)] font-sans selection:bg-[#0075FF]/20 selection:text-[#080E23]">
        {children}
      </body>
    </html>
  );
}
