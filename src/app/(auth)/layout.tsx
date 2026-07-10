export default function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <main className="grid min-h-screen bg-[#f7f6f2] lg:grid-cols-[1fr_520px]">
      <section className="hidden flex-col justify-between bg-[#171717] p-10 text-white lg:flex">
        <div className="inline-flex items-center gap-3">
          <span className="grid size-9 place-items-center rounded-lg bg-white text-sm font-semibold text-[#171717]">
            SF
          </span>
          <span className="text-lg font-semibold tracking-tight">ScopeForge</span>
        </div>
        <div className="max-w-md space-y-5">
          <p className="text-sm font-medium uppercase tracking-[0.2em] text-white/50">
            Estimate system
          </p>
          <h1 className="text-4xl font-semibold tracking-tight">
            Price client work with reusable agency logic.
          </h1>
          <p className="leading-7 text-white/65">
            Sign in to manage saved estimates, workspace settings, proposal exports,
            and team billing as the product grows phase by phase.
          </p>
        </div>
      </section>
      <section className="flex items-center justify-center px-4 py-10">{children}</section>
    </main>
  );
}
