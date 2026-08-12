import Link from "next/link";
let fakeUser = {
  username: "xLukus",
};
// const user = await getCurrentUser();
export default function Header() {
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
          <a
            href="/settings"
            className="text-sm text-neutral-400 transition-colors hover:text-white"
          >
            Settings
          </a>
        </nav>
        {true && (
          <div className="flex items-center gap-3">
            <button className="rounded-full border border-white/15 px-4 py-1.5 text-sm text-neutral-300 transition-colors hover:border-white/30 hover:text-white">
              {fakeUser.username}
            </button>
            <div className="grid size-8 place-items-center rounded-full bg-white/10 text-xs font-medium text-white">
              <Link href={`/logout`}>Logout</Link>
            </div>
          </div>
        )}
        {false && (
          <div className="flex items-center gap-3">
            <div className="grid size-8 place-items-center rounded-full bg-white/10 text-xs font-medium text-white">
              <Link href={"/login"}>Log In</Link>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
