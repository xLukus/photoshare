"use client";

import { useState, useEffect } from "react";
import CommentThread from "@/app/components/commentThread";
type Photo = {
  id: string;
  filename: string;
  thumbUrl: string;
  previewUrl: string;
};

type State =
  | { status: "loading" }
  | { status: "password" }
  | { status: "unavailable"; studioName: string }
  | { status: "ready"; title: string; shotOn: string; photos: Photo[] };

export default function ClientGalleryPage(props: {
  params: Promise<{ token: string }>;
}) {
  const [canComment, setCanComment] = useState(true);
  const [token, setToken] = useState<string | null>(null);
  const [state, setState] = useState<State>({ status: "loading" });
  const [password, setPassword] = useState("");
  const [pwError, setPwError] = useState<string | null>(null);
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [submitting, setSubmitting] = useState(false);
  const [submittedAt, setSubmittedAt] = useState<string | null>(null);
  useEffect(() => {
    props.params.then((p) => setToken(p.token));
  }, [props.params]);

  useEffect(() => {
    if (token) enter();
  }, [token]);

  async function enter(pw?: string) {
    const res = await fetch("/api/client/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ token, ...(pw ? { password: pw } : {}) }),
    });

    if (res.status === 401) {
      if (pw) setPwError("That password isn't right");
      setState({ status: "password" });
      return;
    }

    if (!res.ok) {
      const data = await res.json().catch(() => null);
      setState({
        status: "unavailable",
        studioName: data?.studioName ?? "the studio",
      });
      return;
    }
    const session = await res.json();
    setCanComment(session.canComment);

    const galleryRes = await fetch("/api/client/gallery", {
      credentials: "include",
    });

    if (!galleryRes.ok) {
      setState({ status: "unavailable", studioName: "the studio" });
      return;
    }

    const { gallery, selectedIds } = await galleryRes.json();
    setState({
      status: "ready",
      title: gallery.title,
      shotOn: gallery.shotOn,
      photos: gallery.photos,
    });

    setSelected(new Set<string>(selectedIds ?? []));
  }
  function toggle(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
    setSubmittedAt(null);
  }
  async function submit() {
    setSubmitting(true);
    const res = await fetch("/api/client/selections", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ photoIds: [...selected] }),
    });
    setSubmitting(false);
    if (res.ok) setSubmittedAt(new Date().toISOString());
  }
  useEffect(() => {
    if (openIndex === null || state.status !== "ready") return;

    function onKey(e: KeyboardEvent) {
      if (state.status !== "ready") return;
      if (e.key === "Escape") setOpenIndex(null);
      if (e.key === "ArrowRight")
        setOpenIndex((i) =>
          i === null ? null : (i + 1) % state.photos.length,
        );
      if (e.key === "ArrowLeft")
        setOpenIndex((i) =>
          i === null
            ? null
            : (i - 1 + state.photos.length) % state.photos.length,
        );
    }

    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [openIndex, state]);

  if (state.status === "loading") {
    return (
      <main className="grid min-h-screen place-items-center bg-neutral-950">
        <p className="text-sm text-neutral-600">Opening gallery…</p>
      </main>
    );
  }

  if (state.status === "password") {
    return (
      <main className="grid min-h-screen place-items-center bg-neutral-950 px-6">
        <div className="w-full max-w-sm">
          <p className="text-sm font-medium tracking-[0.2em] text-white uppercase">
            Envision Studio
          </p>
          <h1 className="mt-8 text-xl tracking-tight text-white">
            This gallery is protected
          </h1>
          <p className="mt-2 text-sm text-neutral-500">
            Enter the password from your email.
          </p>

          <form
            className="mt-8"
            onSubmit={(e) => {
              e.preventDefault();
              setPwError(null);
              enter(password);
            }}
          >
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoFocus
              className="w-full rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2.5 text-sm text-white outline-none transition-colors focus:border-white/25"
            />
            {pwError && <p className="mt-2 text-sm text-red-400">{pwError}</p>}
            <button
              type="submit"
              className="mt-4 w-full rounded-lg bg-white px-4 py-2.5 text-sm font-medium text-neutral-950 transition-opacity hover:opacity-90"
            >
              Open gallery
            </button>
          </form>
        </div>
      </main>
    );
  }

  if (state.status === "unavailable") {
    return (
      <main className="grid min-h-screen place-items-center bg-neutral-950 px-6">
        <div className="max-w-sm text-center">
          <p className="text-sm font-medium tracking-[0.2em] text-white uppercase">
            {state.studioName}
          </p>
          <h1 className="mt-8 text-xl tracking-tight text-white">
            This gallery is no longer available
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-neutral-500">
            The link may have expired, or access may have been withdrawn. Get in
            touch with the studio and they&apos;ll send you a new one.
          </p>
          <a
            href="mailto:maja@envision.si"
            className="mt-6 inline-block rounded-lg border border-white/15 px-4 py-2 text-sm text-neutral-300 transition-colors hover:border-white/30 hover:text-white"
          >
            maja@envision.si
          </a>
        </div>
      </main>
    );
  }

  const current = openIndex === null ? null : state.photos[openIndex];

  return (
    <main className="min-h-screen bg-neutral-950">
      <div className="mx-auto max-w-7xl px-6 py-10">
        <p className="text-sm font-medium tracking-[0.2em] text-white uppercase">
          Envision Studio
        </p>

        <div className="mt-8 border-b border-white/10 pb-6">
          <h1 className="text-2xl tracking-tight text-white">{state.title}</h1>
          <p className="mt-1 text-sm text-neutral-500">
            {new Date(state.shotOn).toLocaleDateString("en-GB", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
            {" · "}
            {state.photos.length} photos
          </p>
        </div>

        <ul className="mt-8 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
          {state.photos.map((p, i) => (
            <li
              key={p.id}
              className="group relative aspect-square overflow-hidden rounded-lg bg-white/[0.03]"
            >
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  toggle(p.id);
                }}
                className={
                  selected.has(p.id)
                    ? "absolute top-2 right-2 rounded-full bg-neutral-950/70 p-1.5 text-base leading-none text-red-400"
                    : "absolute top-2 right-2 rounded-full bg-neutral-950/70 p-1.5 text-base leading-none text-white/50 opacity-0 transition-opacity group-hover:opacity-100"
                }
                aria-label={
                  selected.has(p.id)
                    ? "Remove from selection"
                    : "Add to selection"
                }
              >
                {selected.has(p.id) ? "♥" : "♡"}
              </button>
              <button
                type="button"
                onClick={() => setOpenIndex(i)}
                className="block h-full w-full cursor-zoom-in"
              >
                <img
                  src={p.thumbUrl}
                  alt=""
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </button>
            </li>
          ))}
        </ul>
      </div>

      {current && (
        <div
          className="fixed inset-0 z-50 flex flex-col bg-neutral-950/95 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) setOpenIndex(null);
          }}
        >
          <div className="flex shrink-0 items-center justify-between gap-4 px-6 py-4">
            <p className="text-xs text-neutral-600">
              {openIndex! + 1} of {state.photos.length}
            </p>

            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={() => toggle(current.id)}
                className={
                  selected.has(current.id)
                    ? "rounded-lg px-3 py-1.5 text-sm text-red-400"
                    : "rounded-lg px-3 py-1.5 text-sm text-neutral-400 transition-colors hover:text-white"
                }
              >
                {selected.has(current.id) ? "♥ Selected" : "♡ Select"}
              </button>

              <button
                type="button"
                onClick={() =>
                  setOpenIndex((i) =>
                    i === null
                      ? null
                      : (i - 1 + state.photos.length) % state.photos.length,
                  )
                }
                className="rounded-lg px-3 py-2 text-neutral-500 transition-colors hover:bg-white/5 hover:text-white"
                aria-label="Previous"
              >
                ‹
              </button>

              <button
                type="button"
                onClick={() =>
                  setOpenIndex((i) =>
                    i === null ? null : (i + 1) % state.photos.length,
                  )
                }
                className="rounded-lg px-3 py-2 text-neutral-500 transition-colors hover:bg-white/5 hover:text-white"
                aria-label="Next"
              >
                ›
              </button>

              <button
                type="button"
                onClick={() => setOpenIndex(null)}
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
                if (e.target === e.currentTarget) setOpenIndex(null);
              }}
            >
              <img
                src={current.previewUrl}
                alt=""
                className="max-h-full max-w-full object-contain"
              />
            </div>

            <aside className="min-h-0 w-full shrink-0 border-t border-white/[0.08] pt-4 lg:w-80 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6">
              <CommentThread photoId={current.id} canComment={canComment} />
            </aside>
          </div>
        </div>
      )}
      {selected.size > 0 && (
        <div className="sticky bottom-0 border-t border-white/10 bg-neutral-950/90 backdrop-blur-md">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-4">
            <div>
              <p className="text-sm text-white">
                {selected.size} {selected.size === 1 ? "photo" : "photos"}{" "}
                selected
              </p>
              {submittedAt && (
                <p className="mt-0.5 text-xs text-emerald-400">
                  Sent to the studio
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={submit}
              disabled={submitting || !!submittedAt}
              className="shrink-0 rounded-lg bg-white px-5 py-2.5 text-sm font-medium text-neutral-950 transition-opacity hover:opacity-90 disabled:opacity-40"
            >
              {submitting
                ? "Sending…"
                : submittedAt
                  ? "Sent"
                  : "Send selection"}
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
