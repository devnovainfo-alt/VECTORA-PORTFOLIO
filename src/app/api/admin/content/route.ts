import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import {
  readEditableContent,
  writeEditableContent,
  type EditableContent,
} from "@/lib/content-store";

export const runtime = "nodejs";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }

  try {
    const content = await readEditableContent();
    return NextResponse.json(content);
  } catch (error) {
    console.error("[admin/content GET]", error);
    return NextResponse.json(
      { error: "Impossible de lire le contenu" },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }

  let body: EditableContent;
  try {
    body = (await request.json()) as EditableContent;
  } catch {
    return NextResponse.json({ error: "JSON invalide" }, { status: 400 });
  }

  if (!Array.isArray(body?.portfolioItems) || !Array.isArray(body?.reelItems)) {
    return NextResponse.json(
      { error: "Structure attendue : portfolioItems + reelItems" },
      { status: 400 }
    );
  }

  try {
    await writeEditableContent({
      portfolioItems: body.portfolioItems,
      reelItems: body.reelItems,
    });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[admin/content PUT]", error);
    return NextResponse.json(
      {
        error:
          "Écriture impossible. L’admin doit tourner en local (écriture disque).",
      },
      { status: 500 }
    );
  }
}
