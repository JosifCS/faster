export function Hero() {
  return (
    <section className="relative flex min-h-screen items-center justify-center overflow-hidden">
      {/* Radial glow overlay */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(200,30,30,0.08)_0%,_transparent_70%)]" />

      <div className="relative z-10 flex flex-col items-center gap-6 px-4 text-center">
        <h1 className="text-8xl font-bold tracking-tight sm:text-9xl md:text-[10rem] lg:text-[12rem]">
          <span className="text-[#f0f0f0]">fast</span>
          <span className="ml-2 text-[#e23636] sm:ml-3">r</span>
        </h1>
        <p className="max-w-md text-base text-[#808080] sm:text-lg">
          Rychlost, se kterou to jeste nikdo nezkusil.
        </p>
      </div>

      {/* Bottom fade */}
      <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[#0a0a0a]/60 to-transparent" />
    </section>
  );
}
