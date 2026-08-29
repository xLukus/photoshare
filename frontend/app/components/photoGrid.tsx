"use client";

import { useState, useEffect, useCallback } from "react";
import DeletePhotoButton from "./deleteButton";

type Photo = {
  id: string;
  filename: string;
  thumbUrl: string;
  previewUrl: string;
};

export default function PhotoGrid({
  galleryId,
  photos,
}: {
  galleryId: string;
  photos: Photo[];
}) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const close = useCallback(() => setOpenIndex(null), []);

  const next = useCallback(() => {
    setOpenIndex((i) => (i === null ? null : (i + 1) % photos.length));
  }, [photos.length]);

  const prev = useCallback(() => {
    setOpenIndex((i) =>
      i === null ? null : (i - 1 + photos.length) % photos.length,
    );
  }, [photos.length]);

  useEffect(() => {
    if (openIndex === null) return;

    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") prev();
    }

    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";

    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [openIndex, close, next, prev]);

  if (photos.length === 0) {
    return (
      <p className="mt-16 text-center text-sm text-neutral-600">
        No photos in this gallery yet.
      </p>
    );
  }

  const current = openIndex === null ? null : photos[openIndex];

  return (
    <>
      <ul className="mt-8 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
        {photos.map((p, i) => (
          <li
            key={p.id}
            className="group relative aspect-square overflow-hidden rounded-lg bg-white/[0.03]"
          >
            <button
              type="button"
              onClick={() => setOpenIndex(i)}
              className="block h-full w-full cursor-zoom-in"
            >
              <img
                src={p.thumbUrl}
                alt={p.filename}
                loading="lazy"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-neutral-950/50 opacity-0 transition-opacity group-hover:opacity-100" />
            </button>

            <div className="absolute top-2 right-2 opacity-0 transition-opacity group-hover:opacity-100">
              <DeletePhotoButton galleryId={galleryId} photoId={p.id} />
            </div>

            <span className="pointer-events-none absolute bottom-2 left-2 rounded bg-neutral-950/80 px-1.5 py-0.5 text-[10px] text-neutral-400 opacity-0 transition-opacity group-hover:opacity-100">
              {i + 1}
            </span>
          </li>
        ))}
      </ul>

      {current && (
        <div
          className="fixed inset-0 z-50 flex flex-col bg-neutral-950/95 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) close();
          }}
        >
          <div className="flex shrink-0 items-center justify-between px-6 py-4">
            <div className="min-w-0">
              <p className="truncate text-sm text-neutral-300">
                {current.filename}
              </p>
              <p className="text-xs text-neutral-600">
                {openIndex! + 1} of {photos.length}
              </p>
            </div>
            <button
              type="button"
              onClick={close}
              className="rounded-lg p-2 text-neutral-500 transition-colors hover:bg-white/5 hover:text-white"
              aria-label="Close"
            >
              ✕
            </button>
          </div>

          <div
            className="flex min-h-0 flex-1 items-center justify-center px-6 pb-6"
            onClick={(e) => {
              if (e.target === e.currentTarget) close();
            }}
          >
            <img
              src={current.previewUrl}
              alt={current.filename}
              className="max-h-full max-w-full object-contain"
            />
          </div>

          <button
            type="button"
            onClick={prev}
            className="absolute top-1/2 left-4 -translate-y-1/2 rounded-full border border-white/10 bg-neutral-950/70 p-3 text-neutral-400 transition-colors hover:border-white/25 hover:text-white"
            aria-label="Previous"
          >
            ‹
          </button>

          <button
            type="button"
            onClick={next}
            className="absolute top-1/2 right-4 -translate-y-1/2 rounded-full border border-white/10 bg-neutral-950/70 p-3 text-neutral-400 transition-colors hover:border-white/25 hover:text-white"
            aria-label="Next"
          >
            ›
          </button>
        </div>
      )}
    </>
  );
}
