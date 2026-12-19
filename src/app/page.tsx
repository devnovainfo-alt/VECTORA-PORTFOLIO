import { AgencyPageClient } from "@/components/AgencyPageClient";
import { readEditableContent } from "@/lib/content-store";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function HomePage() {
  const content = await readEditableContent();

  return (
    <AgencyPageClient
      portfolioItems={content.portfolioItems}
      reelItems={content.reelItems}
    />
  );
}