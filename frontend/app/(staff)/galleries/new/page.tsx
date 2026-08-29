"use client";
import Link from "next/link";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function NewGalleryPage() {
  const [name, setName] = useState<string>("");
  const [shotOn, setShotOn] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const res = await fetch("/api/galleries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ name, shotOn }),
    });
    setLoading(false);
    if (!res.ok) {
      const data = await res.json().catch(() => null);
      setError(data?.error?.message ?? "Something went wrong");
      return;
    }
    const { gallery } = await res.json();
    router.push(`/galleries/${gallery.id}`);
    router.refresh();
  }
  return (
    <main className="min-h-screen bg-neutral-950">
      <div className="mx-auto max-w-lg px-6 py-12">
        <Link
          href="/galleries"
          className="text-xs tracking-widest text-neutral-500 uppercase transition-colors hover:text-neutral-300"
        >
          ← Galleries
        </Link>

        <h1 className="mt-6 text-2xl tracking-tight text-white">New gallery</h1>
        <p className="mt-2 text-sm text-neutral-500">
          It stays private until you publish it.
        </p>

        {/* add "use client", state, and onSubmit here */}
        <form className="mt-10 space-y-5" onSubmit={handleSubmit}>
          <div>
            <label className="block text-xs tracking-widest text-neutral-500 uppercase">
              Title
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={200}
              placeholder="Novak wedding"
              className="mt-2 w-full rounded-lg border border-white/10 bg-white/0.03 px-3 py-2.5 text-sm text-white outline-none transition-colors placeholder:text-neutral-600 focus:border-white/25"
            />
            {/* per-field error */}
          </div>

          <div>
            <label className="block text-xs tracking-widest text-neutral-500 uppercase">
              Shoot date
            </label>
            <input
              type="date"
              value={shotOn}
              onChange={(e) => setShotOn(e.target.value)}
              required
              className="mt-2 w-full rounded-lg border border-white/10 bg-white/0.03 px-3 py-2.5 text-sm text-white outline-none transition-colors  focus:border-white/25"
            />
            {/* per-field error */}
          </div>

          {/* form-level error — conditionally render this block */}
          {error && (
            <p className="rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-sm text-red-400">
              Something went wrong
            </p>
          )}

          {/* label becomes "Creating…" and disabled while loading */}
          <div className="flex items-center gap-3 pt-2">
            <button
              type="submit"
              className="rounded-lg bg-white px-4 py-2.5 text-sm font-medium text-neutral-950 transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Create gallery
            </button>
            <Link
              href="/galleries"
              className="text-sm text-neutral-500 transition-colors hover:text-neutral-300"
            >
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </main>
  );
}
