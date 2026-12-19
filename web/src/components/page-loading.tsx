// Skeleton loading per segmen (V7 audit visual): navigasi ke halaman
// daftar/form tidak lagi menampilkan skeleton beranda. Server component
// murni (tanpa JS klien) memakai class .skeleton dari globals.css.
export function PageLoading({ label, variant = "cards" }: { label: string; variant?: "cards" | "list" | "form" }) {
  return (
    <div aria-busy="true" className="flex flex-col gap-6 py-8">
      <p role="status" className="sr-only">{label}</p>
      <div aria-hidden="true" className="flex flex-col gap-6">
        <div>
          <div className="skeleton h-8 w-56 max-w-full" />
          <div className="skeleton mt-2 h-4 w-80 max-w-full" />
        </div>
        {variant === "cards" && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="overflow-hidden rounded-lg border border-line bg-canvas">
                <div className="skeleton aspect-video w-full rounded-none" />
                <div className="p-4">
                  <div className="skeleton h-5 w-3/4" />
                  <div className="skeleton mt-2 h-4 w-1/2" />
                </div>
              </div>
            ))}
          </div>
        )}
        {variant === "list" && (
          <div className="flex flex-col gap-3">
            {[0, 1, 2, 3, 4].map((i) => (
              <div key={i} className="rounded-lg border border-line bg-canvas p-4">
                <div className="skeleton h-5 w-2/3" />
                <div className="skeleton mt-2 h-4 w-1/3" />
              </div>
            ))}
          </div>
        )}
        {variant === "form" && (
          <div className="flex max-w-xl flex-col gap-4">
            {[0, 1, 2].map((i) => (
              <div key={i}>
                <div className="skeleton h-4 w-32" />
                <div className="skeleton mt-1 h-11 w-full" />
              </div>
            ))}
            <div className="skeleton h-11 w-40" />
          </div>
        )}
      </div>
    </div>
  );
}
