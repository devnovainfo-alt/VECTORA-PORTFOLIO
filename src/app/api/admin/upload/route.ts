import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { saveUploadBuffer } from "@/lib/content-store";

export const runtime = "nodejs";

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
    try {
      const saved = await saveUploadBuffer({
        kind,
        itemId,
        originalName: file.name || `${kind}.png`,
        buffer,
      });
      return NextResponse.json({
        ok: true,
        path: saved.publicPath,
      });
    } catch (diskError) {
      // Serverless/read-only environments can't write to public/uploads.
      // Fall back to embedding images as data URLs so local import still works.
      if (!file.type?.startsWith("image/")) {
        throw diskError;
      }
      const mime = file.type || "image/png";
      const dataUrl = `data:${mime};base64,${buffer.toString("base64")}`;
      return NextResponse.json({
        ok: true,
        path: dataUrl,
        embedded: true,
      });
    }
  } catch (error) {
    console.error("[admin/upload]", error);
    return NextResponse.json(
      {
        error:
          "Échec de l'upload. En local, vérifiez les permissions d'écriture. En hébergement, seuls les images sont importables (mode intégré).",
      },
      { status: 500 }
    );
  }
}
