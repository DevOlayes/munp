export function WhatsappCTA() {
  return (
    <section className="border-t border-zinc-900 py-24">
      <div className="mx-auto max-w-7xl px-6">
        <div className="flex flex-col items-start justify-between gap-10 rounded-3xl bg-zinc-900 p-8 outline outline-1 -outline-offset-1 outline-white/5 md:flex-row md:items-center md:p-12">
          <div className="max-w-[44ch]">
            <p className="mb-3 text-xs font-mono uppercase tracking-widest text-accent">Private network</p>
            <h2 className="mb-4 text-3xl font-semibold tracking-tight text-zinc-100 md:text-4xl">
              Join the Inner Circle
            </h2>
            <p className="mb-8 text-zinc-400 text-pretty">
              Real-time insights from 1,200+ operators building digital businesses across Nigeria and Africa.
              Drops, deals, and direct access to authors.
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <a
                href="https://chat.whatsapp.com/your-community-link"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500"
              >
                <span>Join WhatsApp</span>
                <span aria-hidden>→</span>
              </a>
              <span className="text-xs font-medium text-zinc-500">1,240 active members</span>
            </div>
          </div>

          <div className="grid w-full grid-cols-4 gap-3 md:w-auto md:grid-cols-2">
            {["AO", "TI", "EM", "SK"].map((init, i) => (
              <div
                key={init}
                className="flex aspect-square items-center justify-center rounded-2xl bg-zinc-800 text-xs font-bold text-zinc-400 outline outline-1 -outline-offset-1 outline-white/5"
                style={{ minWidth: 64 }}
              >
                {init}
                <span className="sr-only">Member {i + 1}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
