import { Suspense } from "react";
import PackagesExplorer from "@/components/PackagesExplorer";
import { FullSpinner } from "@/components/ui";

export const metadata = { title: "Catering Packages" };
export default function PackagesPage() {
  return (
    <div className="container-x py-12">
      <h1 className="text-3xl font-semibold text-wine-900 sm:text-4xl">Catering packages</h1>
      <p className="mb-8 mt-2 max-w-2xl text-ink/65">Every package shows its fixed per-person price and the exact dishes included.</p>
      <Suspense fallback={<FullSpinner />}><PackagesExplorer /></Suspense>
    </div>
  );
}