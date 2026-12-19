import type { Metadata } from "next";

// Halaman ini client component — judul & robots diletakkan di layout
// segmen (pola masuk/layout.tsx). Login-gated/internal: noindex supaya
// tidak masuk indeks mesin pencari dengan judul default situs.
export const metadata: Metadata = {
  title: "Tersimpan & disukai",
  description: "Penawaran jual beli yang kamu simpan dan sukai di iTAP Belitung.",
  robots: { index: false, follow: false },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
