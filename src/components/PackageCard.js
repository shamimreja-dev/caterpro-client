import Link from "next/link";
import { Users } from "lucide-react";
import SafeImg from "./SafeImg";
import { money } from "@/lib/constants";

export default function PackageCard({ p, href }) {
  return (
    <article className="card group flex h-full flex-col overflow-hidden transition hover:-translate-y-1 hover:shadow-lg">
      <div className="relative h-48 overflow-hidden">
        <SafeImg src={p.image} alt={p.name} className="h-full w-full transition duration-500 group-hover:scale-105" />
        <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-wine-800">{p.category}</span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="line-clamp-1 text-lg font-semibold text-wine-900">{p.name}</h3>
        <p className="mt-1 line-clamp-2 min-h-[2.5rem] text-sm text-ink/65">{p.shortDescription}</p>
        <div className="mt-4 flex items-end justify-between">
          <p className="font-display text-xl font-semibold text-wine-800">{money(p.pricePerPerson)}<span className="text-sm font-normal text-ink/55"> / person</span></p>
          <p className="flex items-center gap-1 text-sm text-ink/60"><Users className="h-4 w-4" />Min {p.minGuests}</p>
        </div>
        <Link href={href || `/packages/${p._id}`} className="btn-primary mt-5 w-full">View Details</Link>
      </div>
    </article>
  );
}