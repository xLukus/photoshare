"use client";

import { useState, useEffect } from "react";

type Link = {
  id: string;
  clientEmail: string;
  expiresAt: string;
  revokedAt: string | null;
  typeOfLink: "Visible" | "Downloadable";
  canComment: boolean;
  lastSeenAt: string | null;
};

export default function ShareModal({
  galleryId,
  onClose,
}: {
  galleryId: string;
  onClose: () => void;
}) {
  const [links, setLinks] = useState<Link[]>([]);
  const [loading, setLoading] = useState(true);

  const [email, setEmail] = useState("");
  const [days, setDays] = useState(30);
  const [canDownload, setCanDownload] = useState(false);
  const [canComment, setCanComment] = useState(true);
  const [password, setPassword] = useState("");

  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [newUrl, setNewUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  async function loadLinks() {
    const res = await fetch(`/api/galleries/${galleryId}/access`, {
      credentials: "include",
    });
    if (res.ok) {
      const data = await res.json();
      setLinks(data.links);
    }
    setLoading(false);
  }

  useEffect(() => {
    loadLinks();
  }, []);

  async function create() {
    setError(null);
    setCreating(true);

    const res = await fetch(`/api/galleries/${galleryId}/access`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({
        clientEmail: email,
        expiresInDays: days,
        typeOfLink: canDownload ? "Downloadable" : "Visible",
        canComment,
        ...(password ? { password } : {}),
      }),
    });

    setCreating(false);

    if (!res.ok) {
      const data = await res.json().catch(() => null);
      setError(data?.error?.message ?? "Couldn't create the link");
      return;
    }

    const { link } = await res.json();
    setNewUrl(link.linkUrl);
    setEmail("");
    setPassword("");
    loadLinks();
  }

  async function revoke(id: string) {
    await fetch(`/api/access/${id}`, {
      method: "DELETE",
      credentials: "include",
    });
    loadLinks();
  }

  const inputClass =
    "mt-2 w-full rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2.5 text-sm text-white outline-none transition-colors placeholder:text-neutral-600 focus:border-white/25";
  const labelClass = "block text-xs tracking-widest text-neutral-500 uppercase";

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-neutral-950/80 px-6 py-10 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-lg rounded-xl border border-white/10 bg-neutral-900 p-6">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-base font-medium text-white">Share gallery</h2>
            <p className="mt-1 text-sm text-neutral-500">
              Each client gets their own link. You can revoke them separately.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="-mt-1 -mr-1 rounded-lg p-1.5 text-neutral-500 transition-colors hover:bg-white/5 hover:text-white"
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        {newUrl ? (
          <div className="mt-6 rounded-xl border border-emerald-500/20 bg-emerald-500/[0.06] p-4">
            <p className="text-sm text-emerald-400">Link created</p>
            <p className="mt-1 text-xs text-neutral-500">
              Copy it now — it won&apos;t be shown again.
            </p>
            <div className="mt-3 flex gap-2">
              <input
                readOnly
                value={newUrl}
                onFocus={(e) => e.currentTarget.select()}
                className="min-w-0 flex-1 rounded-lg border border-white/10 bg-neutral-950 px-3 py-2 font-mono text-xs text-neutral-300"
              />
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(newUrl);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1500);
                }}
                className="shrink-0 rounded-lg bg-white px-3 py-2 text-sm font-medium text-neutral-950 transition-opacity hover:opacity-90"
              >
                {copied ? "Copied" : "Copy"}
              </button>
            </div>
            <button
              type="button"
              onClick={() => setNewUrl(null)}
              className="mt-3 text-xs text-neutral-500 transition-colors hover:text-neutral-300"
            >
              Create another
            </button>
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            <div>
              <label className={labelClass}>Client email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ana.novak@gmail.com"
                className={inputClass}
              />
              <p className="mt-1.5 text-xs text-neutral-600">
                For your records — they don&apos;t need an account.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelClass}>Expires in</label>
                <select
                  value={days}
                  onChange={(e) => setDays(Number(e.target.value))}
                  className={`${inputClass} [color-scheme:dark]`}
                >
                  <option value={7}>7 days</option>
                  <option value={30}>30 days</option>
                  <option value={90}>90 days</option>
                  <option value={365}>1 year</option>
                </select>
              </div>

              <div>
                <label className={labelClass}>Password</label>
                <input
                  type="text"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Optional"
                  className={inputClass}
                />
              </div>
            </div>

            <div className="space-y-2 rounded-lg border border-white/[0.06] p-3">
              <label className="flex cursor-pointer items-center justify-between">
                <span className="text-sm text-neutral-300">
                  Allow downloads
                  <span className="mt-0.5 block text-xs text-neutral-600">
                    Full-resolution originals
                  </span>
                </span>
                <input
                  type="checkbox"
                  checked={canDownload}
                  onChange={(e) => setCanDownload(e.target.checked)}
                  className="size-4 accent-white"
                />
              </label>

              <label className="flex cursor-pointer items-center justify-between border-t border-white/[0.06] pt-2">
                <span className="text-sm text-neutral-300">Allow comments</span>
                <input
                  type="checkbox"
                  checked={canComment}
                  onChange={(e) => setCanComment(e.target.checked)}
                  className="size-4 accent-white"
                />
              </label>
            </div>

            {error && (
              <p className="rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-sm text-red-400">
                {error}
              </p>
            )}

            <button
              type="button"
              onClick={create}
              disabled={!email || creating}
              className="w-full rounded-lg bg-white px-4 py-2.5 text-sm font-medium text-neutral-950 transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {creating ? "Creating…" : "Create link"}
            </button>
          </div>
        )}

        <div className="mt-8 border-t border-white/[0.06] pt-6">
          <h3 className="text-xs tracking-widest text-neutral-500 uppercase">
            Shared with
          </h3>

          {loading ? (
            <p className="mt-3 text-sm text-neutral-600">Loading…</p>
          ) : links.length === 0 ? (
            <p className="mt-3 text-sm text-neutral-600">
              Not shared with anyone yet.
            </p>
          ) : (
            <ul className="mt-3 space-y-2">
              {links.map((l) => {
                const expired = new Date(l.expiresAt) < new Date();
                const dead = l.revokedAt || expired;

                return (
                  <li
                    key={l.id}
                    className="flex items-center justify-between gap-3 rounded-lg border border-white/[0.06] bg-white/[0.02] px-3 py-2.5"
                  >
                    <div className="min-w-0">
                      <p
                        className={
                          dead
                            ? "truncate text-sm text-neutral-600 line-through"
                            : "truncate text-sm text-neutral-300"
                        }
                      >
                        {l.clientEmail}
                      </p>
                      <p className="mt-0.5 text-[11px] text-neutral-600">
                        {l.revokedAt
                          ? "Revoked"
                          : expired
                            ? "Expired"
                            : `Expires ${new Date(l.expiresAt).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}`}
                        {" · "}
                        {l.typeOfLink === "Downloadable"
                          ? "Can download"
                          : "View only"}
                        {l.lastSeenAt &&
                          ` · Last opened ${new Date(l.lastSeenAt).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}`}
                        {!l.lastSeenAt && !dead && " · Never opened"}
                      </p>
                    </div>

                    {!dead && (
                      <button
                        type="button"
                        onClick={() => revoke(l.id)}
                        className="shrink-0 rounded-lg border border-red-500/20 px-3 py-1.5 text-xs text-red-400 transition-colors hover:border-red-500/40 hover:text-red-300"
                      >
                        Revoke
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
