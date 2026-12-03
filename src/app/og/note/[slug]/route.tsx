import { ImageResponse } from "next/og";
import { formatDate, getNote, KIND_LABEL } from "@/lib/notes";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** 1200×630 share card, rendered on request so a Vercel build does not generate one image per note. */
export async function GET(_req: Request, ctx: { params: Promise<{ slug: string }> }) {
  const note = getNote((await ctx.params).slug);
  if (!note) return new Response("Not found", { status: 404 });

  const kicker = [note.series || KIND_LABEL[note.kind], formatDate(note.date)].filter(Boolean).join(" · ");
  const fontSize = note.title.length > 80 ? 52 : note.title.length > 48 ? 60 : 68;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#fbfbfa",
          color: "#1b2230",
          padding: "72px 80px",
          fontFamily: "Georgia, 'Times New Roman', serif",
        }}
      >
        <div style={{ display: "flex", fontSize: 24, letterSpacing: "0.08em", textTransform: "uppercase", color: "#5c6573" }}>
          Manraj Sidhu · Notes
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div style={{ display: "flex", fontSize, lineHeight: 1.15, letterSpacing: "-0.03em" }}>{note.title}</div>
          <div style={{ display: "flex", fontSize: 26, color: "#5c6573" }}>{kicker}</div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      headers: { "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=604800" },
    },
  );
}
