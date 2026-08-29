"use client";

import { useRouter } from "next/navigation";
import { useState, useRef } from "react";

export default function PhotoUploader({ id }: { id: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [files, setFiles] = useState<File[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  function addFiles(list: FileList | null) {
    if (!list) return;
    setFiles((prev) => [...prev, ...Array.from(list)]);
  }

  async function upload() {
    console.log("UPLOAD CLICKED", files.length);
    if (!files.length) return;
    setError(null);
    setUploading(true);

    const fd = new FormData();
    for (const file of files) fd.append("photos", file);

    const res = await fetch(`/api/galleries/${id}/photos`, {
      method: "POST",
      credentials: "include",
      body: fd,
    });

    setUploading(false);

    if (!res.ok) {
      const data = await res.json().catch(() => null);
      setError(data?.error?.message ?? "Upload failed");
      return;
    }

    setFiles([]);
    setOpen(false);
    router.refresh();
  }

  const totalMb = (files.reduce((s, f) => s + f.size, 0) / 1048576).toFixed(1);

  return (
    <>
      <input
        type="file"
        multiple
        onChange={(e) => alert(`GOT ${e.target.files?.length} FILES`)}
      />

      <input
        ref={inputRef}
        type="file"
        multiple
        accept="image/*"
        style={{
          position: "absolute",
          width: 1,
          height: 1,
          opacity: 0,
          pointerEvents: "none",
        }}
        onChange={(e) => {
          addFiles(e.target.files);
          e.target.value = "";
        }}
      />

      <div className="mt-8 rounded-xl border border-dashed border-white/10 bg-white/[0.01] p-8 text-center transition-colors hover:border-white/20">
        <p className="text-sm text-neutral-400">Drop photos here</p>
        <p className="mt-1 text-xs text-neutral-600">
          JPEG or PNG · they stay private until you publish
        </p>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="mt-4 rounded-lg border border-white/15 px-4 py-2 text-sm text-neutral-300 transition-colors hover:border-white/30 hover:text-white"
        >
          Choose files
        </button>
      </div>

      {open && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-neutral-950/80 px-6 backdrop-blur-sm"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => e.preventDefault()}
          onClick={(e) => {
            if (e.target === e.currentTarget) setOpen(false);
          }}
        >
          <div className="w-full max-w-lg rounded-xl border border-white/10 bg-neutral-900 p-6">
            <div className="flex items-start justify-between">
              <div className="text-left">
                <h2 className="text-base font-medium text-white">Add photos</h2>
                <p className="mt-1 text-sm text-neutral-500">
                  They stay private until you publish the gallery.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="-mt-1 -mr-1 rounded-lg p-1.5 text-neutral-500 transition-colors hover:bg-white/5 hover:text-white"
                aria-label="Close"
              >
                ✕
              </button>
            </div>

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragging(false);
                addFiles(e.dataTransfer.files);
              }}
              className={
                dragging
                  ? "mt-5 rounded-xl border border-dashed border-white/40 bg-white/[0.04] px-6 py-12 text-center"
                  : "mt-5 rounded-xl border border-dashed border-white/10 bg-white/[0.01] px-6 py-12 text-center transition-colors hover:border-white/25"
              }
            >
              <p className="text-sm text-neutral-300">Drop photos here</p>
              <p className="mt-1 text-xs text-neutral-600">
                JPEG or PNG · up to 50MB each
              </p>
              <label className="mt-4 inline-block cursor-pointer rounded-lg border border-white/15 px-4 py-2 text-sm text-neutral-300 transition-colors hover:border-white/30 hover:text-white">
                Browse files
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  className="sr-only"
                  onChange={(e) => {
                    addFiles(e.target.files);
                    e.target.value = "";
                  }}
                />
              </label>
            </div>

            {files.length > 0 && (
              <ul className="mt-4 max-h-52 space-y-1.5 overflow-y-auto">
                {files.map((f, i) => (
                  <li
                    key={`${f.name}-${i}`}
                    className="flex items-center gap-3 rounded-lg border border-white/[0.06] bg-white/[0.02] px-3 py-2"
                  >
                    <div className="size-9 shrink-0 rounded bg-white/[0.06]" />
                    <div className="min-w-0 flex-1 text-left">
                      <p className="truncate text-xs text-neutral-300">
                        {f.name}
                      </p>
                      <p className="text-[11px] text-neutral-600">
                        {(f.size / 1048576).toFixed(1)} MB
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setFiles((prev) => prev.filter((_, idx) => idx !== i))
                      }
                      className="shrink-0 rounded p-1 text-neutral-600 transition-colors hover:text-red-400"
                      aria-label="Remove"
                    >
                      ✕
                    </button>
                  </li>
                ))}
              </ul>
            )}

            {uploading && (
              <div className="mt-4">
                <p className="text-xs text-neutral-500">
                  Uploading {files.length} photos…
                </p>
                <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/[0.06]">
                  <div className="h-full w-1/3 animate-pulse rounded-full bg-white" />
                </div>
              </div>
            )}

            {error && (
              <p className="mt-4 rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-sm text-red-400">
                {error}
              </p>
            )}

            <div className="mt-6 flex items-center justify-between">
              <p className="text-xs text-neutral-600">
                {files.length} {files.length === 1 ? "file" : "files"} ·{" "}
                {totalMb} MB
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="rounded-lg border border-white/15 px-4 py-2 text-sm text-neutral-300 transition-colors hover:border-white/30 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={upload}
                  disabled={!files.length || uploading}
                  className="rounded-lg bg-white px-4 py-2 text-sm font-medium text-neutral-950 transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {uploading ? "Uploading…" : `Upload ${files.length || ""}`}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
