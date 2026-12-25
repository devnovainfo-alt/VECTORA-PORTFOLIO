import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { saveUploadedMedia } from "@/lib/media-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BYTES = 12 * 1024 * 1024;
const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/svg+xml",
  "video/mp4",
]);

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ error: "FormData invalide" }, { status: 400 });
  }

  const file = form.get("file");
  const itemId = String(form.get("itemId") || "misc");
  const kindRaw = String(form.get("kind") || "misc");
  const kind =
    kindRaw === "cover" || kindRaw === "slide" || kindRaw === "misc"
      ? kindRaw
      : "misc";

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Fichier manquant" }, { status: 400 });
  }

  if (file.size > MAX_BYTES) {
    return NextResponse.json(
      { error: "Fichier trop volumineux (max 12 Mo)" },
      { status: 400 }
    );
  }

  if (file.type && !ALLOWED_TYPES.has(file.type)) {
    return NextResponse.json(
      { error: `Type non supporté : ${file.type}` },
      { status: 400 }
    );
  }

  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    const originalName = file.name || `${kind}.png`;
    const saved = await saveUploadedMedia({
      kind,
      itemId,
      originalName,
      mime: file.type || "application/octet-stream",
      buffer,
    });

    return NextResponse.json({
      ok: true,
      path: saved.publicPath,
      persistedTo: saved.persistedTo,
    });
  } catch (error) {
    console.error("[admin/upload]", error);
    const message =
      error instanceof Error && error.message
        ? error.message
        : "Échec de l'upload. Vérifiez DATABASE_URL (Neon Postgres), BLOB_READ_WRITE_TOKEN (Vercel Blob) ou les permissions locales d'écriture.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
