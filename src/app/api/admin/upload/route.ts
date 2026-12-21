import { put } from "@vercel/blob";
import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { buildUploadMeta, saveUploadBuffer } from "@/lib/content-store";
import { isBlobConfigured, isServerlessRuntime } from "@/lib/db";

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

    // 1) Prefer Vercel Blob when BLOB_READ_WRITE_TOKEN is configured (works in prod & local).
    if (isBlobConfigured()) {
      const { blobPathname } = buildUploadMeta({ kind, itemId, originalName });
      const blob = await put(blobPathname, buffer, {
        access: "public",
        contentType: file.type || undefined,
        addRandomSuffix: true,
      });
      return NextResponse.json({
        ok: true,
        path: blob.url,
        persistedTo: "blob",
      });
    }

    // 2) Local development without Blob: save under public/uploads.
    if (!isServerlessRuntime()) {
      const saved = await saveUploadBuffer({
        kind,
        itemId,
        originalName,
        buffer,
      });
      return NextResponse.json({
        ok: true,
        path: saved.publicPath,
        persistedTo: "local",
      });
    }

    // 3) Serverless without BLOB_READ_WRITE_TOKEN:
    // Embed small images as data URLs so they can still be saved in Postgres until Blob is connected.
    if (!file.type?.startsWith("image/")) {
      return NextResponse.json(
        {
          error:
            "Stockage cloud non configuré (BLOB_READ_WRITE_TOKEN manquante). Ajoutez Vercel Blob pour importer des vidéos.",
        },
        { status: 503 }
      );
    }

    const mime = file.type || "image/png";
    const dataUrl = `data:${mime};base64,${buffer.toString("base64")}`;
    return NextResponse.json({
      ok: true,
      path: dataUrl,
      embedded: true,
      warning:
        "Vercel Blob (BLOB_READ_WRITE_TOKEN) non configuré : image optimisée intégrée dans la base.",
    });
  } catch (error) {
    console.error("[admin/upload]", error);
    return NextResponse.json(
      {
        error:
          "Échec de l'upload. Vérifiez BLOB_READ_WRITE_TOKEN (Vercel Blob) ou les permissions locales d'écriture.",
      },
      { status: 500 }
    );
  }
}
