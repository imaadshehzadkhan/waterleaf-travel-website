export default function Logo({ className = "", light = true }: { className?: string; light?: boolean }) {
  return (
    <span className={`flex items-center gap-2.5 ${className}`}>
      <span className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-full bg-white shadow-[0_4px_18px_rgba(42,143,216,.45)] ring-2 ring-white/70">
        <img src="/images/logo-mark.png" alt="" className="h-[92%] w-[92%] object-contain" />
      </span>
      <span className="leading-none">
        <span className={`block font-display text-xl font-bold tracking-tight uppercase ${light ? "text-white" : "text-forest"}`}>
          Water<span className="text-leaf">Leaf</span>
        </span>
        <span className={`block text-[9px] uppercase tracking-[0.32em] ${light ? "text-white/60" : "text-stone"}`}>Travel Company</span>
      </span>
    </span>
  );
}
