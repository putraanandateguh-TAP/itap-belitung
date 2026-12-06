// Middleware — refresh token Supabase Auth di setiap request agar cookie
// http-only tetap valid. Bila Supabase belum dikonfigurasi (P1), lewati
// begitu saja (situs tetap jalan dengan fallback seed).
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function middleware(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const response = NextResponse.next({ request });
  if (!url || !anon) return response;
  // Lewati refresh sesi bila pengunjung tidak membawa cookie auth Supabase
  // (anonim — mayoritas traffic): getUser() adalah 1 round trip jaringan
  // ke Supabase Auth di setiap request sebelum halaman mulai dimuat.
  // Cookie auth @supabase/ssr selalu berawalan "sb-" — tanpa itu tidak ada
  // sesi yang bisa di-refresh, jadi lewati dengan aman. Pengguna yang
  // login tetap melewati jalur normal di bawah.
  const hasAuthCookie = request.cookies.getAll().some((c) => c.name.startsWith("sb-"));
  if (!hasAuthCookie) return response;
  const supabase = createServerClient(url, anon, {
    cookies: {
      getAll() { return request.cookies.getAll(); },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });
  await supabase.auth.getUser();
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
