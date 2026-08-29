"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LogoutEverywhereButton() {
  const [confirming, setConfirming] = useState(false);
  const router = useRouter();

  async function signOutAll() {
    await fetch("/api/auth/logout-all", {
      method: "POST",
      credentials: "include",
    });
    router.push("/login");
    router.refresh();
  }

  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className="shrink-0 rounded-lg border border-white/15 px-4 py-2 text-sm text-neutral-300 transition-colors hover:border-white/30 hover:text-white"
      >
        Sign out everywhere
      </button>
    );
  }

  return (
    <div className="flex shrink-0 gap-2">
      <button
        type="button"
        onClick={() => setConfirming(false)}
        className="rounded-lg border border-white/15 px-3 py-2 text-sm text-neutral-400 transition-colors hover:text-white"
      >
        Cancel
      </button>
      <button
        type="button"
        onClick={signOutAll}
        className="rounded-lg bg-red-500/90 px-3 py-2 text-sm font-medium text-white transition-opacity hover:opacity-90"
      >
        Confirm
      </button>
    </div>
  );
}
