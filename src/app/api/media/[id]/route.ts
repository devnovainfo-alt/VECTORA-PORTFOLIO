import { NextResponse } from "next/server";
import { isMediaId, readStoredMedia } from "@/lib/media-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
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

    const size = media.buffer.length;
    const headers = {
      "Content-Type": media.mime,
      "Cache-Control": "public, max-age=31536000, immutable",
      "Accept-Ranges": "bytes",
    };

    // Allow browsers to read video metadata and seek without downloading the
    // entire stored video.
    const range = request.headers.get("range");
    if (media.mime.startsWith("video/") && range && !request.headers.has("if-range")) {
      const match = /^bytes=(\d*)-(\d*)$/.exec(range.trim());
      if (match && (match[1] || match[2])) {
        let start: number;
        let end: number;
        if (!match[1]) {
          const suffix = Number(match[2]);
          start = Math.max(0, size - suffix);
          end = size - 1;
        } else {
          start = Number(match[1]);
          end = match[2] ? Math.min(Number(match[2]), size - 1) : size - 1;
        }

        if (start >= size || start > end || (!match[1] && Number(match[2]) === 0)) {
          return new NextResponse(null, {
            status: 416,
            headers: { ...headers, "Content-Range": `bytes */${size}` },
          });
        }

        return new NextResponse(new Uint8Array(media.buffer.subarray(start, end + 1)), {
          status: 206,
          headers: {
            ...headers,
            "Content-Length": String(end - start + 1),
            "Content-Range": `bytes ${start}-${end}/${size}`,
          },
        });
      }
    }

    return new NextResponse(new Uint8Array(media.buffer), {
      status: 200,
      headers: {
        ...headers,
        "Content-Length": String(size),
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
