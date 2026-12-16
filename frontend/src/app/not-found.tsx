import Link from "next/link";

export default function NotFound() {
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-ink px-6 text-center text-white">
      <img src="/images/snow-range.jpg" alt="" className="absolute inset-0 h-full w-full object-cover opacity-25" />
      <div className="relative">
        <p className="font-display text-[9rem] leading-none text-gold md:text-[14rem]">404</p>
        <h1 className="font-display text-4xl">Lost in the mountains?</h1>
        <p className="mt-4 text-white/70">This trail doesn&apos;t exist — but plenty of beautiful ones do.</p>
        <Link href="/" className="mt-10 inline-block rounded-full bg-gold px-8 py-4 font-semibold text-ink">
          Back to WaterLeaf
        </Link>
      </div>
    </main>
  );
}
