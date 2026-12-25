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
import {
  PRICING_PACKS,
  PRICING_PACKS_FOOTNOTE,
  type PortfolioItem,
  type PricingPack,
  type ReelItem,
} from "@/data/portfolio";

interface EditableContentResponse {
  portfolioItems: PortfolioItem[];
  reelItems: ReelItem[];
  pricingPacks?: PricingPack[];
  pricingPacksFootnote?: string;
}

interface AgencyPageClientProps {
  initialPortfolioItems?: PortfolioItem[];
  initialReelItems?: ReelItem[];
  initialPricingPacks?: PricingPack[];
  initialPricingPacksFootnote?: string;
}

export function AgencyPageClient({
  initialPortfolioItems = [],
  initialReelItems = [],
  initialPricingPacks = PRICING_PACKS,
  initialPricingPacksFootnote = PRICING_PACKS_FOOTNOTE,
}: AgencyPageClientProps) {
  const [portfolioItems, setPortfolioItems] =
    useState<PortfolioItem[]>(initialPortfolioItems);
  const [reelItems, setReelItems] = useState<ReelItem[]>(initialReelItems);
  const [pricingPacks, setPricingPacks] =
    useState<PricingPack[]>(initialPricingPacks);
  const [pricingPacksFootnote, setPricingPacksFootnote] = useState(
    initialPricingPacksFootnote
  );
  const [selectedOfferSummary, setSelectedOfferSummary] = useState("");
  const [contactMessage, setContactMessage] = useState("");

  const loadContent = useCallback(async () => {
    try {
      const res = await fetch(`/api/content?ts=${Date.now()}`, {
        cache: "no-store",
        headers: { "Cache-Control": "no-cache" },
      });
      if (!res.ok) return;
      const data = (await res.json()) as EditableContentResponse;
      if (Array.isArray(data.portfolioItems)) setPortfolioItems(data.portfolioItems);
      if (Array.isArray(data.reelItems)) setReelItems(data.reelItems);
      if (Array.isArray(data.pricingPacks) && data.pricingPacks.length > 0) {
        setPricingPacks(data.pricingPacks);
      }
      if (typeof data.pricingPacksFootnote === "string") {
        setPricingPacksFootnote(data.pricingPacksFootnote);
      }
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
    const onStorage = (event: StorageEvent) => {
      if (event.key === "vectora_content_updated_at") {
        void loadContent();
      }
    };

    let channel: BroadcastChannel | null = null;
    try {
      if (typeof BroadcastChannel !== "undefined") {
        channel = new BroadcastChannel("vectora_content_sync");
        channel.onmessage = (event) => {
          if (event.data?.type === "CONTENT_UPDATED") {
            void loadContent();
          }
        };
      }
    } catch {
      // ignore BroadcastChannel errors
    }

    window.addEventListener("focus", onFocus);
    window.addEventListener("storage", onStorage);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("focus", onFocus);
      window.removeEventListener("storage", onStorage);
      document.removeEventListener("visibilitychange", onVisibility);
      channel?.close();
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
        <PricingPacks
          packs={pricingPacks}
          footnote={pricingPacksFootnote}
          onSelectPack={forwardToContact}
        />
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
