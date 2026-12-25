import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import {
  getStorageStatus,
  isPricingPacksPayload,
  parsePricingPacks,
  readEditableContent,
  writeEditableContent,
  writePricingPacks,
  type EditableContent,
} from "@/lib/content-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;
export const maxDuration = 60;

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
  Pragma: "no-cache",
  Expires: "0",
};

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }

  try {
    const content = await readEditableContent();
    return NextResponse.json(
      { ...content, storage: getStorageStatus() },
      { headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    console.error("[admin/content GET]", error);
    const message =
      error instanceof Error && error.message
        ? error.message
        : "Impossible de lire le contenu";
    return NextResponse.json(
      { error: message, storage: getStorageStatus() },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function PUT(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }

  let body: Partial<EditableContent> & Record<string, unknown>;
  try {
    body = (await request.json()) as Partial<EditableContent> &
      Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "JSON invalide" }, { status: 400 });
  }

  const hasPortfolioPayload =
    Array.isArray(body?.portfolioItems) && Array.isArray(body?.reelItems);
  const hasPacksPayload = isPricingPacksPayload(body);

  if (!hasPortfolioPayload && !hasPacksPayload) {
    return NextResponse.json(
      {
        error:
          "Structure attendue : portfolioItems + reelItems, ou pricingPacks",
      },
      { status: 400 }
    );
  }

  try {
    let result;
    if (hasPortfolioPayload) {
      const current = hasPacksPayload ? null : await readEditableContent();
      const packs = hasPacksPayload
        ? parsePricingPacks(body.pricingPacks)
        : current!.pricingPacks;
      if (!packs) {
        return NextResponse.json(
          {
            error:
              "Packs invalides : chaque pack doit avoir un nom, un prix et un nombre de vues.",
          },
          { status: 400 }
        );
      }
      result = await writeEditableContent({
        portfolioItems: body.portfolioItems as EditableContent["portfolioItems"],
        reelItems: body.reelItems as EditableContent["reelItems"],
        pricingPacks: packs,
        pricingPacksFootnote:
          typeof body.pricingPacksFootnote === "string"
            ? body.pricingPacksFootnote
            : current?.pricingPacksFootnote ??
              (await readEditableContent()).pricingPacksFootnote,
      });
    } else {
      result = await writePricingPacks({
        pricingPacks: body.pricingPacks,
        pricingPacksFootnote: body.pricingPacksFootnote,
      });
    }

    // Ensure home page and admin reflect updates immediately.
    try {
      revalidatePath("/");
      revalidatePath("/admin");
    } catch (revalidateError) {
      console.warn("[admin/content PUT] revalidatePath failed", revalidateError);
    }

    return NextResponse.json(
      {
        ok: true,
        persistedTo: result.persistedTo,
        updatedAt: result.updatedAt,
        storage: getStorageStatus(),
      },
      { headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    console.error("[admin/content PUT]", error);
    const storage = getStorageStatus();
    const message =
      error instanceof Error && error.message
        ? error.message
        : "Écriture impossible. Vérifiez DATABASE_URL (Neon Postgres) ou les permissions du serveur.";
    const status = storage.contentStorage === "unconfigured" ? 503 : 500;
    return NextResponse.json(
      { error: message, storage },
      { status, headers: NO_STORE_HEADERS }
    );
  }
}
