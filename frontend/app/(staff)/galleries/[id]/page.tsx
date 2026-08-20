import Link from "next/link";

export default async function GalleryPage(props: PageProps<"/galleries/[id]">) {
  const { id } = await props.params;

  // const gallery = await serverFetch(`/api/galleries/${id}`);
  const gallery: any = {
    title: "",
    shotOn: new Date(),
    publishedAt: null,
    photos: [],
  };

  const photos = gallery.photos ?? [];

  return (
    <main className="min-h-screen bg-neutral-950">
      <div className="mx-auto max-w-7xl px-6 py-12">
        <Link
          href="/galleries"
          className="text-xs tracking-widest text-neutral-500 uppercase transition-colors hover:text-neutral-300"
        >
          ← Galleries
        </Link>

        <div className="mt-6 flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-8">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl tracking-tight text-white">
                {gallery.title}
              </h1>
              <span
                className={
                  gallery.publishedAt
                    ? "rounded-full bg-emerald-500/10 px-2 py-0.5 text-[11px] text-emerald-400"
                    : "rounded-full bg-white/5 px-2 py-0.5 text-[11px] text-neutral-400"
                }
              >
                {gallery.publishedAt ? "Published" : "Draft"}
              </span>
            </div>
            <p className="mt-1 text-sm text-neutral-500">
              {new Date(gallery.shotOn).toLocaleDateString("en-GB", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
              {" · "}
              {photos.length} photos
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              disabled={photos.length === 0}
              className="rounded-lg bg-white px-4 py-2 text-sm font-medium text-neutral-950 transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {gallery.publishedAt ? "Unpublish" : "Publish"}
            </button>
            <button className="rounded-lg border border-white/15 px-4 py-2 text-sm text-neutral-300 transition-colors hover:border-white/30 hover:text-white">
              Share
            </button>
            <button className="rounded-lg border border-red-500/20 px-4 py-2 text-sm text-red-400 transition-colors hover:border-red-500/40 hover:text-red-300">
              Delete
            </button>
          </div>
        </div>

        {/* upload — always visible, uploads happen in batches */}
        <div className="mt-8 rounded-xl border border-dashed border-white/10 bg-white/0.01 p-8 text-center transition-colors hover:border-white/20">
          <p className="text-sm text-neutral-400">Drop photos here</p>
          <p className="mt-1 text-xs text-neutral-600">
            JPEG or PNG · they stay private until you publish
          </p>
          <button className="mt-4 rounded-lg border border-white/15 px-4 py-2 text-sm text-neutral-300 transition-colors hover:border-white/30 hover:text-white">
            Choose files
          </button>
        </div>

        {photos.length === 0 ? (
          <p className="mt-16 text-center text-sm text-neutral-600">
            No photos in this gallery yet.
          </p>
        ) : (
          <ul className="mt-8 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
            {photos.map((p: any) => (
              <li
                key={p.id}
                className="group relative aspect-square overflow-hidden rounded-lg bg-white/0.03"
              >
                {/* <img src={p.thumbUrl} alt="" className="h-full w-full object-cover" /> */}
                <div className="absolute inset-0 bg-neutral-950/60 opacity-0 transition-opacity group-hover:opacity-100" />
                <button className="absolute top-2 right-2 rounded-md bg-neutral-950/80 px-2 py-1 text-[11px] text-neutral-300 opacity-0 transition-opacity group-hover:opacity-100">
                  Remove
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  );
}
