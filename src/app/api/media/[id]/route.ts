import { NextResponse } from "next/server";
import { isMediaId, readStoredMedia } from "@/lib/media-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  if (!isMediaId(id)) {
    return NextResponse.json({ error: "Média introuvable" }, { status: 404 });
  }

  try {
    const media = await readStoredMedia(id);
    if (!media) {
      return NextResponse.json({ error: "Média introuvable" }, { status: 404 });
    }

    return new NextResponse(new Uint8Array(media.buffer), {
      status: 200,
      headers: {
        "Content-Type": media.mime,
        "Content-Length": String(media.buffer.length),
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch (error) {
    console.error("[api/media GET]", error);
    return NextResponse.json(
      { error: "Impossible de lire le média" },
      { status: 500 }
    );
  }
}
