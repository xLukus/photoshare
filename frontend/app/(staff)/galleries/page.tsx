import { Gallery } from "@/app/types/api";
import Link from "next/link";
import { cookies } from "next/headers";
export default async function GalleriesPage() {
  // const galleries = await serverFetch("/api/galleries");
  const res = await fetch(`${process.env.API_URL}/api/galleries`, {
    headers: { cookie: (await cookies()).toString() },
    cache: "no-store",
  });
  if (!res.ok) throw new Error("Failed to load galleries");
  const { galleries } = (await res.json()) as { galleries: Gallery[] };
  return (
    <main className="min-h-screen bg-neutral-950">
      <div className="mx-auto max-w-7xl px-6 py-12">
        <div className="flex items-end justify-between">
          <div>
            <h1 className="text-2xl tracking-tight text-white">Galleries</h1>
            <p className="mt-1 text-sm text-neutral-500">
              {galleries.length} {galleries.length === 1 ? "shoot" : "shoots"}
            </p>
          </div>

          <Link
            href="/galleries/new"
            className="rounded-lg bg-white px-4 py-2 text-sm font-medium text-neutral-950 transition-opacity hover:opacity-90"
          >
            New gallery
          </Link>
        </div>

        {galleries.length === 0 ? (
          <div className="mt-16 rounded-xl border border-dashed border-white/10 py-20 text-center">
            <p className="text-sm text-neutral-400">No galleries yet</p>
            <p className="mt-1 text-sm text-neutral-600">
              Create one to start uploading a shoot.
            </p>
            <Link
              href="/galleries/new"
              className="mt-6 inline-block rounded-lg border border-white/15 px-4 py-2 text-sm text-neutral-300 transition-colors hover:border-white/30 hover:text-white"
            >
              New gallery
            </Link>
          </div>
        ) : (
          <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {galleries.map((g) => (
              <li key={g.id}>
                <Link
                  href={`/galleries/${g.id}`}
                  className="group block overflow-hidden rounded-xl border border-white/10 bg-white/0.02 transition-colors hover:border-white/20"
                >
                  <div className="aspect-4/3 bg-white/3" />

                  <div className="p-4">
                    <div className="flex items-start justify-between gap-3">
                      <h2 className="text-sm font-medium text-white">
                        {g.title}
                      </h2>
                      <span
                        className={
                          g.publishedAt
                            ? "shrink-0 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[11px] text-emerald-400"
                            : "shrink-0 rounded-full bg-white/5 px-2 py-0.5 text-[11px] text-neutral-400"
                        }
                      >
                        {g.publishedAt ? "Published" : "Draft"}
                      </span>
                    </div>

                    <p className="mt-1 text-xs text-neutral-500">
                      {new Date(g.shotOn).toLocaleDateString("en-GB", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </p>

                    <p className="mt-3 text-xs text-neutral-600">
                      {g._count?.photos ?? 0} photos ·{" "}
                      {g._count?.galleryLink ?? 0} shared
                    </p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  );
}
