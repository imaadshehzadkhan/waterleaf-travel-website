import type { Metadata } from "next";
import { Suspense } from "react";
import PackageDetail from "./PackageDetail";

export const metadata: Metadata = {
  title: { absolute: "Tour Package Details | WaterLeaf Travel Company" },
  description: "Itinerary, highlights, inclusions and price for this Kashmir tour package. Enquire instantly on WhatsApp.",
};

export default function Page() {
  return (
    <Suspense fallback={<div className="h-screen bg-ink" />}>
      <PackageDetail />
    </Suspense>
  );
}
