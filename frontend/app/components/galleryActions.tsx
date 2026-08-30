"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import ShareModal from "./shareModal";
export default function GalleryActions({
  galleryId,
  galleryTitle,
  publishedAt,
  photoCount,
}: {
  galleryId: string;
  galleryTitle: string;
  publishedAt: string | null;
  photoCount: number;
}) {
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  const [sharing, setSharing] = useState(false);
  async function handlePublish() {
    setBusy(true);
    await fetch(`/api/galleries/${galleryId}/publish`, {
      method: "POST",
      credentials: "include",
    });
    setBusy(false);
    router.refresh();
  }

  async function handleDelete() {
    setBusy(true);
    await fetch(`/api/galleries/${galleryId}`, {
      method: "DELETE",
      credentials: "include",
    });
    router.push("/galleries");
    router.refresh();
  }

  return (
    <>
      <div className="flex items-center gap-2">
        <button
          onClick={handlePublish}
          disabled={photoCount === 0 || busy}
          className="rounded-lg bg-white px-4 py-2 text-sm font-medium text-neutral-950 transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {publishedAt ? "Unpublish" : "Publish"}
        </button>

        <button
          onClick={() => setSharing(true)}
          className="rounded-lg border border-white/15 px-4 py-2 text-sm text-neutral-300 transition-colors hover:border-white/30 hover:text-white"
        >
          Share
        </button>

        <button
          onClick={() => setConfirming(true)}
          className="rounded-lg border border-red-500/20 px-4 py-2 text-sm text-red-400 transition-colors hover:border-red-500/40 hover:text-red-300"
        >
          Delete
        </button>
      </div>

      {confirming && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-neutral-950/80 px-6 backdrop-blur-sm"
          onClick={() => setConfirming(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-xl border border-white/10 bg-neutral-900 p-6"
          >
            <h2 className="text-base font-medium text-white">Delete gallery</h2>
            <p className="mt-2 text-sm leading-relaxed text-neutral-400">
              <span className="text-neutral-200">{galleryTitle}</span> and all{" "}
              {photoCount} {photoCount === 1 ? "photo" : "photos"} will be
              permanently removed. Any client links will stop working.
            </p>
            <p className="mt-3 text-xs text-neutral-600">
              This can&apos;t be undone.
            </p>

            <div className="mt-6 flex justify-end gap-2">
              <button
                onClick={() => setConfirming(false)}
                disabled={busy}
                className="rounded-lg border border-white/15 px-4 py-2 text-sm text-neutral-300 transition-colors hover:border-white/30 hover:text-white disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={busy}
                className="rounded-lg bg-red-500/90 px-4 py-2 text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-50"
              >
                {busy ? "Deleting…" : "Delete gallery"}
              </button>
            </div>
          </div>
        </div>
      )}
      {sharing && (
        <ShareModal galleryId={galleryId} onClose={() => setSharing(false)} />
      )}
    </>
  );
}
