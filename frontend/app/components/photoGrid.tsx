"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import DeletePhotoButton from "./deleteButton";
import CommentThread from "./commentThread";

type Photo = {
  id: string;
  filename: string;
  thumbUrl: string;
  previewUrl: string;
};

export default function PhotoGrid({
  galleryId,
  photos,
  selectedIds = [],
}: {
  galleryId: string;
  photos: Photo[];
  selectedIds?: string[];
}) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [filter, setFilter] = useState<"all" | "selected">("all");

  const selected = useMemo(() => new Set(selectedIds), [selectedIds]);

  const visible = useMemo(
    () =>
      filter === "all" ? photos : photos.filter((p) => selected.has(p.id)),
    [filter, photos, selected],
  );

  const close = useCallback(() => setOpenIndex(null), []);

  const next = useCallback(() => {
    setOpenIndex((i) => (i === null ? null : (i + 1) % visible.length));
  }, [visible.length]);

  const prev = useCallback(() => {
    setOpenIndex((i) =>
      i === null ? null : (i - 1 + visible.length) % visible.length,
    );
  }, [visible.length]);

  useEffect(() => {
    if (openIndex === null) return;

    function onKey(e: KeyboardEvent) {
      const el = document.activeElement;
      if (el instanceof HTMLTextAreaElement || el instanceof HTMLInputElement) {
        if (e.key === "Escape") (el as HTMLElement).blur();
        return;
      }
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

  const current = openIndex === null ? null : visible[openIndex];

  const tabClass = (active: boolean) =>
    active
      ? "rounded-lg border border-white/25 px-3 py-1.5 text-xs text-white"
      : "rounded-lg border border-white/10 px-3 py-1.5 text-xs text-neutral-400 transition-colors hover:border-white/25 hover:text-white";

  return (
    <>
      <div className="mt-8 flex gap-2">
        <button
          type="button"
          onClick={() => {
            setFilter("all");
            setOpenIndex(null);
          }}
          className={tabClass(filter === "all")}
        >
          All {photos.length}
        </button>
        <button
          type="button"
          onClick={() => {
            setFilter("selected");
            setOpenIndex(null);
          }}
          disabled={selectedIds.length === 0}
          className={`${tabClass(filter === "selected")} disabled:cursor-not-allowed disabled:opacity-40`}
        >
          Selected {selectedIds.length}
        </button>
      </div>

      {visible.length === 0 ? (
        <p className="mt-16 text-center text-sm text-neutral-600">
          The client hasn&apos;t chosen any photos yet.
        </p>
      ) : (
        <ul className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
          {visible.map((p, i) => (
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

              {selected.has(p.id) && (
                <span
                  className="pointer-events-none absolute top-2 left-2 rounded-full bg-neutral-950/80 px-1.5 py-0.5 text-[11px] leading-none text-red-400"
                  title="Chosen by the client"
                >
                  ♥
                </span>
              )}

              <div className="absolute top-2 right-2 opacity-0 transition-opacity group-hover:opacity-100">
                <DeletePhotoButton galleryId={galleryId} photoId={p.id} />
              </div>

              <span className="pointer-events-none absolute bottom-2 left-2 rounded bg-neutral-950/80 px-1.5 py-0.5 text-[10px] text-neutral-400 opacity-0 transition-opacity group-hover:opacity-100">
                {p.filename}
              </span>
            </li>
          ))}
        </ul>
      )}

      {current && (
        <div
          className="fixed inset-0 z-50 flex flex-col bg-neutral-950/95 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) close();
          }}
        >
          <div className="flex shrink-0 items-center justify-between gap-4 px-6 py-4">
            <div className="min-w-0">
              <p className="truncate text-sm text-neutral-300">
                {current.filename}
                {selected.has(current.id) && (
                  <span className="ml-2 text-red-400">♥</span>
                )}
              </p>
              <p className="text-xs text-neutral-600">
                {openIndex! + 1} of {visible.length}
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={prev}
                className="rounded-lg px-3 py-2 text-neutral-500 transition-colors hover:bg-white/5 hover:text-white"
                aria-label="Previous"
              >
                ‹
              </button>
              <button
                type="button"
                onClick={next}
                className="rounded-lg px-3 py-2 text-neutral-500 transition-colors hover:bg-white/5 hover:text-white"
                aria-label="Next"
              >
                ›
              </button>
              <button
                type="button"
                onClick={close}
                className="ml-2 rounded-lg p-2 text-neutral-500 transition-colors hover:bg-white/5 hover:text-white"
                aria-label="Close"
              >
                ✕
              </button>
            </div>
          </div>

          <div className="flex min-h-0 flex-1 flex-col gap-6 px-6 pb-6 lg:flex-row">
            <div
              className="flex min-h-0 flex-1 items-center justify-center"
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

            <aside className="min-h-0 w-full shrink-0 border-t border-white/[0.08] pt-4 lg:w-80 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6">
              <CommentThread photoId={current.id} />
            </aside>
          </div>
        </div>
      )}
    </>
  );
}
