import { AgencyPageClient } from "@/components/AgencyPageClient";
import { readEditableContent } from "@/lib/content-store";

export const dynamic = "force-dynamic";
export const revalidate = 0;
export const maxDuration = 60;

export default async function HomePage() {
  const content = await readEditableContent();

  return (
    <AgencyPageClient
      initialPortfolioItems={content.portfolioItems}
      initialReelItems={content.reelItems}
      initialPricingPacks={content.pricingPacks}
      initialPricingPacksFootnote={content.pricingPacksFootnote}
    />
  );
}
