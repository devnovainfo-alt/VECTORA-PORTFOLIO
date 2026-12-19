"use client";

import { useCallback, useEffect, useState } from "react";
import { ContactSection } from "./ContactSection";
import { Footer } from "./Footer";
import { HeroSection } from "./HeroSection";
import { Navbar } from "./Navbar";
import { PortfolioShowcase } from "./PortfolioShowcase";
import { PricingPacks } from "./PricingPacks";
import { ReelsShowcase } from "./ReelsShowcase";
import { ServicesSection } from "./ServicesSection";
import type { PortfolioItem, ReelItem } from "@/data/portfolio";

interface EditableContentResponse {
  portfolioItems: PortfolioItem[];
  reelItems: ReelItem[];
}

interface AgencyPageClientProps {
  initialPortfolioItems?: PortfolioItem[];
  initialReelItems?: ReelItem[];
}

export function AgencyPageClient({
  initialPortfolioItems = [],
  initialReelItems = [],
}: AgencyPageClientProps) {
  const [portfolioItems, setPortfolioItems] =
    useState<PortfolioItem[]>(initialPortfolioItems);
  const [reelItems, setReelItems] = useState<ReelItem[]>(initialReelItems);
  const [selectedOfferSummary, setSelectedOfferSummary] = useState("");
  const [contactMessage, setContactMessage] = useState("");

  const loadContent = useCallback(async () => {
    // Immediate local preview (same browser) in case serverless persistence is ephemeral.
    try {
      const raw = localStorage.getItem("vectora_content_override");
      if (raw) {
        const parsed = JSON.parse(raw) as { content?: EditableContentResponse };
        const c = parsed?.content;
        if (c && Array.isArray(c.portfolioItems) && Array.isArray(c.reelItems)) {
          setPortfolioItems(c.portfolioItems);
          setReelItems(c.reelItems);
        }
      }
    } catch {
      // ignore local override errors
    }

    try {
      const res = await fetch(`/api/content?ts=${Date.now()}`, { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as EditableContentResponse;
      if (Array.isArray(data.portfolioItems)) setPortfolioItems(data.portfolioItems);
      if (Array.isArray(data.reelItems)) setReelItems(data.reelItems);
    } catch {
      // Keep last rendered content on transient errors.
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadContent();
    }, 0);

    const onFocus = () => void loadContent();
    const onVisibility = () => {
      if (document.visibilityState === "visible") void loadContent();
    };

    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [loadContent]);

  const forwardToContact = (summary: string) => {
    setSelectedOfferSummary(summary);
    setContactMessage(
      `Bonjour Vectora Digital,\n\nJe suis intéressé(e) par :\n${summary}\n\nMerci de me proposer un créneau de rendez-vous.`
    );
    const target = document.getElementById("contact");
    target?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <>
      <Navbar />
      <main className="flex-1">
        <HeroSection />
        <PortfolioShowcase
          items={portfolioItems}
          onRequestSimilarProject={forwardToContact}
        />
        <ReelsShowcase items={reelItems} onRequestSimilarVideo={forwardToContact} />
        <ServicesSection />
        <PricingPacks onSelectPack={forwardToContact} />
        <ContactSection
          key={selectedOfferSummary || "default"}
          prefilledSelection={selectedOfferSummary}
          message={contactMessage}
          onMessageChange={setContactMessage}
          onClearSelection={() => {
            setSelectedOfferSummary("");
            setContactMessage("");
          }}
        />
      </main>
      <Footer />
    </>
  );
}
