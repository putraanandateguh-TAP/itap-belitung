// Skeleton instan saat navigasi antar halaman — klik langsung terasa
// responsif walau data halaman tujuan masih dimuat server.
export default function Loading() {
  return (
    <div className="flex flex-col gap-12 py-8" aria-busy="true" aria-label="Memuat halaman">
      <section className="grid items-center gap-8 rounded-xl bg-surface-dark px-6 py-12 md:grid-cols-[1.2fr_1fr] md:px-12">
        <div>
          <div className="h-3 w-40 animate-pulse rounded bg-white/20" />
          <div className="mt-3 h-8 w-3/4 animate-pulse rounded bg-white/20" />
          <div className="mt-3 h-4 w-full max-w-xl animate-pulse rounded bg-white/10" />
          <div className="mt-3 h-4 w-2/3 animate-pulse rounded bg-white/10" />
          <div className="mt-6 flex gap-3">
            <div className="h-10 w-32 animate-pulse rounded-lg bg-white/20" />
            <div className="h-10 w-36 animate-pulse rounded-lg bg-white/10" />
          </div>
        </div>
        <div className="mx-auto aspect-[2/3] w-full max-w-sm animate-pulse rounded-lg bg-white/10" />
      </section>
      <div className="grid gap-4 md:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-48 animate-pulse rounded-xl bg-surface-alt" />
        ))}
      </div>
    </div>
  );
}
