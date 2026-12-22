"use client";
import { useEffect, useState } from "react";
import { Search, X } from "lucide-react";
import { useDebounce, useFetch } from "@/hooks/useFetch";
import PackageCard from "./PackageCard";
import { CardSkeletons, Empty, ErrorBox, Pagination } from "./ui";

export default function PackagesExplorer({ basePath = "/packages" }) {
  const [f, setF] = useState({ search: "", category: "", minPrice: "", maxPrice: "", sort: "" });
  const [page, setPage] = useState(1);
  const search = useDebounce(f.search);
  const minPrice = useDebounce(f.minPrice, 500), maxPrice = useDebounce(f.maxPrice, 500);
  const { data: cats } = useFetch("/categories", { auth: false });

  useEffect(() => {
    const c = new URLSearchParams(window.location.search).get("category");
    if (c) setF((p) => ({ ...p, category: c }));
  }, []);
  useEffect(() => { setPage(1); }, [search, f.category, minPrice, maxPrice, f.sort]);

  const qs = new URLSearchParams({ page, limit: 9, ...(search && { search }), ...(f.category && { category: f.category }), ...(minPrice && { minPrice }), ...(maxPrice && { maxPrice }), ...(f.sort && { sort: f.sort }) });
  const { data, loading, error, reload } = useFetch(`/packages?${qs}`, { auth: false });
  const set = (k) => (e) => setF((p) => ({ ...p, [k]: e.target.value }));
  const dirty = Object.values(f).some(Boolean);

  return (
    <div>
      <div className="card mb-8 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-6">
        <div className="relative sm:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/40" />
          <input className="input pl-9" placeholder="Search by package name" aria-label="Search packages" value={f.search} onChange={set("search")} />
        </div>
        <select className="input" aria-label="Category" value={f.category} onChange={set("category")}>
          <option value="">All categories</option>
          {(cats || []).map((c) => <option key={c._id} value={c.name}>{c.name}</option>)}
        </select>
        <input className="input" type="number" min="0" placeholder="Min ৳ / person" aria-label="Minimum price" value={f.minPrice} onChange={set("minPrice")} />
        <input className="input" type="number" min="0" placeholder="Max ৳ / person" aria-label="Maximum price" value={f.maxPrice} onChange={set("maxPrice")} />
        <select className="input" aria-label="Sort" value={f.sort} onChange={set("sort")}>
          <option value="">Newest first</option><option value="price_asc">Price: Low to High</option><option value="price_desc">Price: High to Low</option>
        </select>
      </div>
      <div className="mb-5 flex items-center justify-between">
        <p className="text-sm text-ink/65">{loading ? "Loading packages…" : <><strong className="text-ink">{data?.total ?? 0}</strong> packages available</>}</p>
        {dirty && <button className="btn-outline btn-sm" onClick={() => setF({ search: "", category: "", minPrice: "", maxPrice: "", sort: "" })}><X className="h-3.5 w-3.5" />Clear filters</button>}
      </div>
      {loading ? <CardSkeletons /> : error ? <ErrorBox message={error} onRetry={reload} /> : !data.items.length ? (
        <Empty title="No packages match your search" text="Try a different name, widen the price range or clear the filters." />
      ) : (
        <>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{data.items.map((p) => <PackageCard key={p._id} p={p} href={`${basePath}/${p._id}`} />)}</div>
          <Pagination page={data.page} pages={data.pages} onChange={(n) => { setPage(n); window.scrollTo({ top: 0, behavior: "smooth" }); }} />
        </>
      )}
    </div>
  );
}