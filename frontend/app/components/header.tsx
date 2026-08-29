import Link from "next/link";

import { cookies } from "next/headers";
import LogoutButton from "./logout";
async function getCurrentUser() {
  const cookieHeader = (await cookies()).toString();
  const res = await fetch(`${process.env.API_URL}/api/auth/me`, {
    headers: { cookie: cookieHeader },
    cache: "no-store",
  });
  console.log("me status:", res.status);
  if (!res.ok) return null;
  const data = await res.json();
  console.log("me body:", data);
  return data.actor;
}

export default async function Header() {
  let user = await getCurrentUser();
  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-neutral-950/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        <a
          href="/"
          className="text-sm font-medium tracking-[0.2em] text-white uppercase"
        >
          Photoshare
        </a>

        <nav className="hidden items-center gap-8 md:flex">
          <a
            href="/galleries"
            className="text-sm text-neutral-400 transition-colors hover:text-white"
          >
            Galleries
          </a>
          <a
            href="/clients"
            className="text-sm text-neutral-400 transition-colors hover:text-white"
          >
            Clients
          </a>

          {user?.userType === "Admin" && (
            <Link
              href="/settings"
              className="text-sm text-neutral-400 transition-colors hover:text-white"
            >
              Settings
            </Link>
          )}
        </nav>
        {user ? (
          <div className="flex items-center gap-3">
            <span className="text-sm text-neutral-400">{user.email}</span>
            <LogoutButton />
          </div>
        ) : (
          <Link
            href="/login"
            className="rounded-full border border-white/15 px-4 py-1.5 text-sm text-neutral-300 transition-colors hover:border-white/30 hover:text-white"
          >
            Sign in
          </Link>
        )}
      </div>
    </header>
  );
}
