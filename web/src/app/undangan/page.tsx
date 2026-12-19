// /undangan — pengganti halaman Undangan Digital dari situs statis lama
// (audit 23 Nov 2026) + pembuat undangan lokal gratis (feature recovery
// v2.1). Layanan penuh lama (tautan tamu/RSVP/amplop) TIDAK dihidupkan:
// butuh database + pembayaran + keputusan pemilik (roadmap §3.5). Yang
// tersedia sekarang jujur: builder lokal tanpa server + pemesanan via WA.
import type { Metadata } from "next";
import { ButtonLink, EmptyState } from "@/components/ui";
import { WA_NUMBER } from "@/lib/seed-data";
import { OfficialIcon } from "@/components/official-links";
import { UndanganBuilder } from "./undangan-builder";

export const metadata: Metadata = {
  title: "Undangan Digital",
  description:
    "Buat undangan sederhana gratis langsung di perangkatmu, atau pesan undangan digital lengkap iTAP lewat WhatsApp.",
  robots: { index: false, follow: true },
};

export default function UndanganPage() {
  const wa = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent("Halo iTAP, saya mau tanya soal undangan digital.")}`;
  return (
    <div className="py-10">
      <EmptyState
        titleAs="h1"
        title="Undangan Digital iTAP"
        desc="Layanan undangan lengkap versi lama (tautan tamu, RSVP, ucapan) sedang diperbarui dan tautan lama sudah tidak aktif — kalau kamu tamu yang membuka tautan undangan, silakan minta tautan terbaru ke pengirimnya. Mau pesan undangan lengkap? Hubungi iTAP lewat WhatsApp. Atau buat undangan sederhana gratis di bawah ini."
        action={
          <div className="flex flex-wrap justify-center gap-3">
            <ButtonLink href={wa}><OfficialIcon href="https://www.whatsapp.com" label="WhatsApp" size={24} /> Tanya lewat WhatsApp</ButtonLink>
            <ButtonLink href="/" variant="secondary">Ke beranda</ButtonLink>
          </div>
        }
      />
      <UndanganBuilder />
    </div>
  );
}
