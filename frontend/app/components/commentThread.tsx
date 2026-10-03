"use client";

import { useState, useEffect, useMemo } from "react";

type Comment = {
  id: string;
  message: string;
  createdAt: string;
  parentId: string | null;
  authorType: "staff" | "client";
  authorLabel: string;
};

function timeAgo(iso: string) {
  const s = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  if (s < 604800) return `${Math.floor(s / 86400)}d ago`;
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
  });
}

export default function CommentThread({
  photoId,
  canComment = true,
}: {
  photoId: string;
  canComment?: boolean;
}) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [replyTo, setReplyTo] = useState<Comment | null>(null);
  const [posting, setPosting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    setLoading(true);
    setComments([]);
    setReplyTo(null);
    setMessage("");
    setError(null);

    fetch(`/api/photos/${photoId}/comments`, { credentials: "include" })
      .then((r) => (r.ok ? r.json() : { comments: [] }))
      .then((d) => {
        if (!cancelled) {
          setComments(d.comments ?? []);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [photoId]);

  const threads = useMemo(() => {
    const roots = comments.filter((c) => !c.parentId);
    const byParent = new Map<string, Comment[]>();

    for (const c of comments) {
      if (!c.parentId) continue;
      const list = byParent.get(c.parentId) ?? [];
      list.push(c);
      byParent.set(c.parentId, list);
    }

    return roots.map((r) => ({ root: r, replies: byParent.get(r.id) ?? [] }));
  }, [comments]);

  async function post() {
    const text = message.trim();
    if (!text) return;

    setPosting(true);
    setError(null);

    const res = await fetch(`/api/photos/${photoId}/comments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({
        message: text,
        ...(replyTo ? { parentId: replyTo.id } : {}),
      }),
    });

    setPosting(false);

    if (!res.ok) {
      const data = await res.json().catch(() => null);
      setError(data?.error?.message ?? "Couldn't post that");
      return;
    }

    const { comment } = await res.json();
    setComments((prev) => [...prev, comment]);
    setMessage("");
    setReplyTo(null);
  }

  async function remove(id: string) {
    const res = await fetch(`/api/comments/${id}`, {
      method: "DELETE",
      credentials: "include",
    });
    if (res.ok) {
      setComments((prev) =>
        prev.filter((c) => c.id !== id && c.parentId !== id),
      );
    }
  }

  function Row({ c, isReply }: { c: Comment; isReply: boolean }) {
    return (
      <li className={isReply ? "ml-5 border-l border-white/[0.08] pl-3" : ""}>
        <div className="group">
          <div className="flex items-baseline gap-2">
            <span
              className={
                c.authorType === "staff"
                  ? "text-xs font-medium text-emerald-400"
                  : "text-xs font-medium text-neutral-300"
              }
            >
              {c.authorLabel}
            </span>
            <span className="text-[11px] text-neutral-600">
              {timeAgo(c.createdAt)}
            </span>

            <div className="ml-auto flex gap-2 opacity-0 transition-opacity group-hover:opacity-100">
              {!isReply && canComment && (
                <button
                  type="button"
                  onClick={() => setReplyTo(c)}
                  className="text-[11px] text-neutral-500 hover:text-white"
                >
                  Reply
                </button>
              )}
              <button
                type="button"
                onClick={() => remove(c.id)}
                className="text-[11px] text-neutral-600 hover:text-red-400"
              >
                Delete
              </button>
            </div>
          </div>

          <p className="mt-1 text-sm leading-relaxed whitespace-pre-wrap text-neutral-400">
            {c.message}
          </p>
        </div>
      </li>
    );
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <p className="text-sm text-neutral-600">Loading...</p>
        ) : comments.length === 0 ? (
          <p className="text-sm text-neutral-600">
            No comments on this photo yet.
          </p>
        ) : (
          <ul className="space-y-4">
            {threads.map(({ root, replies }) => (
              <li key={root.id}>
                <ul className="space-y-3">
                  <Row c={root} isReply={false} />
                  {replies.map((r) => (
                    <Row key={r.id} c={r} isReply />
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        )}
      </div>

      {canComment && (
        <div className="mt-4 shrink-0 border-t border-white/[0.08] pt-4">
          {replyTo && (
            <div className="mb-2 flex items-center justify-between rounded-lg bg-white/[0.03] px-3 py-1.5">
              <p className="truncate text-[11px] text-neutral-500">
                Replying to {replyTo.authorLabel}
              </p>
              <button
                type="button"
                onClick={() => setReplyTo(null)}
                className="shrink-0 text-[11px] text-neutral-600 hover:text-white"
              >
                Cancel
              </button>
            </div>
          )}

          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) post();
            }}
            rows={3}
            maxLength={2000}
            placeholder="Add a note about this photo..."
            className="w-full resize-none rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-sm text-white outline-none transition-colors placeholder:text-neutral-600 focus:border-white/25"
          />

          {error && <p className="mt-1.5 text-xs text-red-400">{error}</p>}

          <div className="mt-2 flex items-center justify-between">
            <p className="text-[11px] text-neutral-700">⌘↵ to send</p>
            <button
              type="button"
              onClick={post}
              disabled={!message.trim() || posting}
              className="rounded-lg bg-white px-3 py-1.5 text-xs font-medium text-neutral-950 transition-opacity hover:opacity-90 disabled:opacity-40"
            >
              {posting ? "Sending..." : "Send"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
