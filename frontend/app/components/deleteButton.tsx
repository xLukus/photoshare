"use client";

import { useRouter } from "next/navigation";

export default function DeletePhotoButton({
  galleryId,
  photoId,
}: {
  galleryId: string;
  photoId: string;
}) {
  const router = useRouter();

  async function handleDelete() {
    const res = await fetch(`/api/galleries/${galleryId}/photos`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ photoIds: [photoId] }),
    });
    if (!res.ok) return;
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={handleDelete}
      className="absolute top-2 right-2 rounded-md bg-neutral-950/80 px-2 py-1 text-[11px] text-neutral-300 opacity-0 transition-opacity group-hover:opacity-100"
    >
      Remove
    </button>
  );
}
