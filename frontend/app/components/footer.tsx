export default function Footer() {
  return (
    <footer className="border-t border-white/10 bg-neutral-950">
      <div className="mx-auto max-w-7xl px-6 py-14">
        <div className="flex flex-col gap-10 md:flex-row md:justify-between">
          <div className="max-w-xs">
            <p className="text-sm font-medium tracking-[0.2em] text-white uppercase">
              Photoshare
            </p>
            <p className="mt-3 text-sm leading-relaxed text-neutral-500">
              Client proofing galleries for photographers who'd rather be
              shooting.
            </p>
          </div>

          <div className="flex gap-16">
            <div>
              <p className="text-xs tracking-widest text-neutral-600 uppercase">
                Product
              </p>
              <ul className="mt-4 space-y-2.5">
                {["Galleries", "Sharing", "Downloads"].map((s) => (
                  <li key={s}>
                    <a
                      href="#"
                      className="text-sm text-neutral-400 transition-colors hover:text-white"
                    >
                      {s}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="text-xs tracking-widest text-neutral-600 uppercase">
                Support
              </p>
              <ul className="mt-4 space-y-2.5">
                {["Help", "Contact", "Privacy"].map((s) => (
                  <li key={s}>
                    <a
                      href="#"
                      className="text-sm text-neutral-400 transition-colors hover:text-white"
                    >
                      {s}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-white/6 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-neutral-600">© 2026 Photoshare</p>
          <p className="text-xs text-neutral-600">Ljubljana, Slovenia</p>
        </div>
      </div>
    </footer>
  );
}
