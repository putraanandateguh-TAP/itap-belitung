import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { errorToResponse, requireSession } from "@/lib/api";
import { getDb, isDbConfigured } from "@/lib/db";
import * as t from "@/lib/db/schema";
import { uuidSchema } from "@/lib/validation";

// GET /api/ai/itineraries/:id — detail rencana perjalanan milik sendiri.
// Id tidak valid / bukan milik pemanggil -> 404 yang sama (tidak membocorkan
// keberadaan rencana pengguna lain).
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const s = await requireSession();
  if ("error" in s) return s.error;
  const { id } = await params;
  if (!uuidSchema.safeParse(id).success) {
    return NextResponse.json({ error: "Rencana perjalanan tidak ditemukan." }, { status: 404 });
  }
  if (!isDbConfigured()) {
    return NextResponse.json(
      { error: "Penyimpanan rencana perjalanan belum tersedia — database belum dikonfigurasi." },
      { status: 503 },
    );
  }
  try {
    const db = getDb();
    const rows = await db
      .select()
      .from(t.itineraries)
      .where(and(eq(t.itineraries.id, id), eq(t.itineraries.userId, s.profile.id)))
      .limit(1);
    const row = rows[0];
    if (!row) {
      return NextResponse.json({ error: "Rencana perjalanan tidak ditemukan." }, { status: 404 });
    }
    return NextResponse.json({
      id: row.id,
      title: row.title ?? "Rencana perjalanan Belitung",
      days: Array.isArray(row.days) ? row.days : [],
      created_at: row.createdAt.toISOString(),
    });
  } catch (e) {
    return errorToResponse(e);
  }
}
