// Alias mudah diingat untuk halaman Nomor Penting.
import { redirect } from "next/navigation";

export default function NomorPentingAlias() {
  redirect("/info-harian/darurat");
}
