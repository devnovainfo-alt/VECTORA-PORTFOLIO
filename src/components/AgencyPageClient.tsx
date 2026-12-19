"use client";

import { useState } from "react";
import { ContactSection } from "./ContactSection";
import { Footer } from "./Footer";
import { HeroSection } from "./HeroSection";
import { Navbar } from "./Navbar";
import { PortfolioShowcase } from "./PortfolioShowcase";
import { PricingPacks } from "./PricingPacks";
import { ReelsShowcase } from "./ReelsShowcase";
import { ServicesSection } from "./ServicesSection";
import type { PortfolioItem, ReelItem } from "@/data/portfolio";

interface AgencyPageClientProps {
  portfolioItems: PortfolioItem[];
  reelItems: ReelItem[];
}

export function AgencyPageClient({
  portfolioItems,
  reelItems,
}: AgencyPageClientProps) {
  const [selectedOfferSummary, setSelectedOfferSummary] = useState("");
  const [contactMessage, setContactMessage] = useState("");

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
