import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { absolute: "WaterLeaf Dashboard" },
  robots: { index: false, follow: false },
};

export default function AdminRoot({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen bg-[#f3f6fb]">{children}</div>;
}
