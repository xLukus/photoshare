"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function RegisterPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const inputClass =
    "mt-2 w-full rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2.5 text-sm text-white outline-none transition-colors placeholder:text-neutral-600 focus:border-white/25";
  const labelClass = "block text-xs tracking-widest text-neutral-500 uppercase";

  return (
    <main className="grid min-h-screen place-items-center bg-neutral-950 px-6">
      <div className="w-full max-w-sm">
        <p className="text-sm font-medium tracking-[0.2em] text-white uppercase">
          Photoshare
        </p>
        <h1 className="mt-8 text-2xl tracking-tight text-white">
          Create account
        </h1>
        <p className="mt-2 text-sm text-neutral-500">
          For photographers and their studio staff.
        </p>

        <form
          onSubmit={async (e) => {
            e.preventDefault();
            setError(null);

            if (password !== confirm) {
              setError("Passwords don't match");
              return;
            }

            setLoading(true);
            const res = await fetch("/api/auth/register", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              credentials: "include",
              body: JSON.stringify({ email, password }),
            });
            setLoading(false);

            if (!res.ok) {
              const data = await res.json().catch(() => null);
              setError(data?.error?.message ?? "Something went wrong");
              return;
            }

            router.push("/galleries");
            router.refresh();
          }}
          className="mt-10 space-y-4"
        >
          <div>
            <label className={labelClass}>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
              className={inputClass}
              placeholder="maja@studio.si"
            />
          </div>

          <div>
            <label className={labelClass}>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={8}
              autoComplete="new-password"
              className={inputClass}
              placeholder="At least 8 characters"
            />
          </div>

          <div>
            <label className={labelClass}>Confirm password</label>
            <input
              type="password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              required
              autoComplete="new-password"
              className={inputClass}
              placeholder="••••••••"
            />
          </div>

          {error && (
            <p className="rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-sm text-red-400">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-white px-4 py-2.5 text-sm font-medium text-neutral-950 transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {loading ? "Creating account…" : "Create account"}
          </button>
        </form>

        <p className="mt-6 text-sm text-neutral-500">
          Already have an account?{" "}
          <Link href="/login" className="text-neutral-300 hover:text-white">
            Sign in
          </Link>
        </p>
      </div>
    </main>
  );
}
