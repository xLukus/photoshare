import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import LogoutEverywhereButton from "@/app/components/LogoutEverywhereButton";

type AuditEntry = {
  id: string;
  actorType: string;
  actorId: string;
  actorLabel: string;
  action: string;
  targetType: string;
  targetId: string;
  targetLabel: string | null;
  createdAt: string;
};

const ACTION_LABELS: Record<string, string> = {
  "gallery.created": "created",
  "gallery.published": "published",
  "gallery.deleted": "deleted",
  "photo.deleted": "deleted a photo from",
  "photos.uploaded": "uploaded photos to",
  "access.created": "shared",
  "access.revoked": "revoked a client link on",
};

const DESTRUCTIVE = new Set([
  "gallery.deleted",
  "photo.deleted",
  "access.revoked",
]);

export default async function SettingsPage() {
  const cookie = (await cookies()).toString();

  const meRes = await fetch(`${process.env.API_URL}/api/auth/me`, {
    headers: { cookie },
    cache: "no-store",
  });
  if (!meRes.ok) notFound();

  const { actor } = await meRes.json();
  if (actor.userType !== "Admin") notFound();

  const logRes = await fetch(`${process.env.API_URL}/api/audit?limit=50`, {
    headers: { cookie },
    cache: "no-store",
  });
  if (!logRes.ok) throw new Error("Failed to load activity");

  const { entries } = (await logRes.json()) as { entries: AuditEntry[] };

  return (
    <main className="min-h-screen bg-neutral-950">
      <div className="mx-auto max-w-4xl px-6 py-12">
        <h1 className="text-2xl tracking-tight text-white">Settings</h1>
        <p className="mt-2 text-sm text-neutral-500">Visible to admins only.</p>

        <section className="mt-12">
          <h2 className="text-sm font-medium text-white">Your account</h2>

          <dl className="mt-4 divide-y divide-white/[0.06] rounded-xl border border-white/10">
            <div className="flex items-center justify-between px-4 py-3">
              <dt className="text-sm text-neutral-500">Email</dt>
              <dd className="text-sm text-neutral-300">{actor.email}</dd>
            </div>
            <div className="flex items-center justify-between px-4 py-3">
              <dt className="text-sm text-neutral-500">Role</dt>
              <dd className="text-sm text-neutral-300">{actor.userType}</dd>
            </div>
          </dl>
        </section>

        <section className="mt-10">
          <h2 className="text-sm font-medium text-white">Security</h2>

          <div className="mt-4 flex items-center justify-between rounded-xl border border-white/10 px-4 py-4">
            <div className="pr-6">
              <p className="text-sm text-neutral-300">Sign out everywhere</p>
              <p className="mt-1 text-xs leading-relaxed text-neutral-600">
                Ends every active session, including this one. Use this if a
                device is lost or stolen.
              </p>
            </div>
            <LogoutEverywhereButton />
          </div>
        </section>

        <section className="mt-10">
          <div className="flex items-baseline justify-between">
            <h2 className="text-sm font-medium text-white">Activity</h2>
            <p className="text-xs text-neutral-600">Last {entries.length}</p>
          </div>

          {entries.length === 0 ? (
            <p className="mt-4 rounded-xl border border-dashed border-white/10 py-12 text-center text-sm text-neutral-600">
              Nothing recorded yet.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-white/[0.06] rounded-xl border border-white/10">
              {entries.map((e) => (
                <li
                  key={e.id}
                  className="flex items-start justify-between gap-4 px-4 py-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm text-neutral-400">
                      <span className="text-neutral-200">{e.actorLabel}</span>{" "}
                      <span
                        className={
                          DESTRUCTIVE.has(e.action)
                            ? "text-red-400"
                            : "text-neutral-400"
                        }
                      >
                        {ACTION_LABELS[e.action] ?? e.action}
                      </span>
                      {e.targetLabel && (
                        <>
                          {" "}
                          <span className="text-neutral-200">
                            {e.targetLabel}
                          </span>
                        </>
                      )}
                    </p>

                    {!e.targetLabel && (
                      <p className="mt-0.5 truncate font-mono text-[11px] text-neutral-700">
                        {e.targetType} {e.targetId.slice(0, 8)}
                      </p>
                    )}
                  </div>

                  <p className="shrink-0 text-xs text-neutral-500">
                    {new Date(e.createdAt).toLocaleString("en-GB", {
                      day: "numeric",
                      month: "short",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
}
