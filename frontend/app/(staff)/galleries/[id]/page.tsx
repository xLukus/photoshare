import Link from "next/link";
import { cookies } from "next/headers";
import { Gallery } from "@/app/types/api";
import PhotoUploader from "@/app/components/photoUploader";
import GalleryActions from "@/app/components/galleryActions";
import PhotoGrid from "@/app/components/photoGrid";
export default async function GalleryPage(props: PageProps<"/galleries/[id]">) {
  const { id } = await props.params;
  const selRes = await fetch(
    `${process.env.API_URL}/api/galleries/${id}/selections`,
    { headers: { cookie: (await cookies()).toString() }, cache: "no-store" },
  );
  const { photos: selectedPhotos } = await selRes.json();
  // const gallery = await serverFetch(`/api/galleries/${id}`);
  const res = await fetch(`${process.env.API_URL}/api/galleries/${id}`, {
    headers: { cookie: (await cookies()).toString() },
    cache: "no-store",
  });
  if (!res.ok) {
    if (!res.ok) throw new Error("Failed to load gallery");
  }
  const { gallery } = (await res.json()) as { gallery: Gallery };
  const resPhotos = await fetch(
    `${process.env.API_URL}/api/galleries/${id}/photos`,
    {
      headers: { cookie: (await cookies()).toString() },
      cache: "no-store",
    },
  );
  if (!res.ok) {
    if (!res.ok) throw new Error("Failed to load photos");
  }
  const { photos } = await resPhotos.json();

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
          <GalleryActions
            galleryId={id}
            galleryTitle={gallery.title}
            publishedAt={gallery.publishedAt}
            photoCount={photos.length}
          />
        </div>

        {/* upload — always visible, uploads happen in batches */}
        <PhotoUploader id={gallery.id} />
        <PhotoGrid
          galleryId={gallery.id}
          photos={photos}
          selectedIds={selectedPhotos.map((p: any) => p.id)}
        />
      </div>
    </main>
  );
}
