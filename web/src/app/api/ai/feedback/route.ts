import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { checkRateLimit, errorToResponse, requireSession } from "@/lib/api";
import { getDb, isDbConfigured } from "@/lib/db";
import * as t from "@/lib/db/schema";
import { parseJsonBody, uuidSchema } from "@/lib/validation";

// POST /api/ai/feedback — vote per jawaban AI (F12).
// Tabel `ai_feedback` sudah ada sejak migrasi 0001 (vote -1/1, unik per
// user+conversation). Wajib login; percakapan harus milik pemanggil.
// CATATAN JUJUR: skema tidak punya kolom alasan bebas (`reason` dari
// client diterima+divalidasi panjangnya, tetapi TIDAK tersimpan —
// menambah kolom = migrasi DB, keputusan pemilik). Vote-nya tersimpan.
const feedbackSchema = z.object({
  conversation_id: uuidSchema,
  vote: z.union([z.enum(["up", "down"]), z.literal(1), z.literal(-1)]),
  reason: z.string().trim().max(1000).optional(),
});

export async function POST(req: Request) {
  const limited = checkRateLimit(req, "ai-feedback", 30);
  if (limited) return limited;
  const s = await requireSession();
  if ("error" in s) return s.error;
  const parsed = await parseJsonBody(req, feedbackSchema);
  if ("error" in parsed) return parsed.error;
  if (!isDbConfigured()) {
    return NextResponse.json(
      { error: "Penyimpanan umpan balik belum tersedia — database belum dikonfigurasi." },
      { status: 503 },
    );
  }
  const vote = parsed.data.vote === "up" || parsed.data.vote === 1 ? 1 : -1;
  try {
    const db = getDb();
    // Kepemilikan: feedback hanya untuk percakapan sendiri.
    const conv = await db
      .select({ id: t.aiConversations.id })
      .from(t.aiConversations)
      .where(
        and(
          eq(t.aiConversations.id, parsed.data.conversation_id),
          eq(t.aiConversations.userId, s.profile.id),
        ),
      )
      .limit(1);
    if (!conv[0]) {
      return NextResponse.json({ error: "Percakapan tidak ditemukan." }, { status: 404 });
    }
    const rows = await db
      .insert(t.aiFeedback)
      .values({ userId: s.profile.id, conversationId: parsed.data.conversation_id, vote })
      .onConflictDoUpdate({
        target: [t.aiFeedback.userId, t.aiFeedback.conversationId],
        set: { vote },
      })
      .returning({ id: t.aiFeedback.id, vote: t.aiFeedback.vote });
    return NextResponse.json({ ok: true, id: rows[0].id, vote: rows[0].vote });
  } catch (e) {
    return errorToResponse(e);
  }
}
