import type { Metadata } from "next";

// Halaman ini client component — judul & robots diletakkan di layout
// segmen (pola masuk/layout.tsx). Login-gated/internal: noindex supaya
// tidak masuk indeks mesin pencari dengan judul default situs.
export const metadata: Metadata = {
  title: "Penawaranku",
  description: "Kelola penawaran jual beli milikmu di iTAP Belitung.",
  robots: { index: false, follow: false },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
