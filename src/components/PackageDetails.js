"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Building2, MapPin, Phone, Star, Users } from "lucide-react";
import { useFetch } from "@/hooks/useFetch";
import { useSession } from "@/lib/auth-client";
import SafeImg from "./SafeImg";
import { ErrorBox, FullSpinner } from "./ui";
import { money } from "@/lib/constants";

export default function PackageDetails() {
  const { id } = useParams();
  const { data: p, loading, error, reload } = useFetch(`/packages/${id}`, { auth: false });
  const { data: reviews } = useFetch(`/reviews/package/${id}`, { auth: false });
  const { data: session } = useSession();
  if (loading) return <FullSpinner label="Loading package…" />;
  if (error) return <div className="container-x py-12"><ErrorBox message={error} onRetry={reload} /><div className="mt-4 text-center"><Link href="/packages" className="btn-outline">Back to packages</Link></div></div>;

  const role = session?.user?.role;
  const book = !session ? `/login?next=${encodeURIComponent(`/packages/${p._id}/book`)}` : `/packages/${p._id}/book`;
  const groups = p.menu.reduce((a, m) => ((a[m.category] ||= []).push(m), a), {});
  const m = p.manager;

  return (
    <div className="container-x py-10">
      <Link href="/packages" className="text-sm text-wine-800 hover:underline">← All packages</Link>
      <div className="mt-4 grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <SafeImg src={p.image} alt={p.name} className="h-72 w-full rounded-xl sm:h-96" />
          <span className="mt-6 inline-block rounded-full bg-wine-100 px-3 py-1 text-xs font-semibold text-wine-800">{p.category}</span>
          <h1 className="mt-2 text-3xl font-semibold text-wine-900 sm:text-4xl">{p.name}</h1>
          <p className="mt-4 whitespace-pre-line text-ink/75">{p.description}</p>
          {p.additionalInfo && <div className="mt-6 rounded-xl border-l-4 border-turmeric-500 bg-turmeric-300/20 p-4 text-sm"><strong>Good to know: </strong>{p.additionalInfo}</div>}

          <h2 className="mt-10 text-2xl font-semibold text-wine-900">What's on the menu</h2>
          <p className="text-sm text-ink/60">{p.menu.length} items included in the package price.</p>
          {Object.entries(groups).map(([cat, items]) => (
            <div key={cat} className="mt-6">
              <h3 className="mb-3 text-lg font-semibold text-wine-800">{cat}</h3>
              <div className="grid gap-4 sm:grid-cols-2">
                {items.map((it) => (
                  <div key={it.id || it.name} className="card flex h-28 gap-3 overflow-hidden">
                    <SafeImg src={it.image} alt={it.name} className="h-full w-28 shrink-0" />
                    <div className="min-w-0 py-3 pr-3"><p className="truncate font-semibold">{it.name}</p><p className="line-clamp-2 text-sm text-ink/60">{it.description || "Freshly prepared on the day."}</p></div>
                  </div>
                ))}
              </div>
            </div>
          ))}

          <h2 className="mt-12 text-2xl font-semibold text-wine-900">Customer reviews</h2>
          {!reviews?.length ? <p className="mt-2 text-sm text-ink/60">No reviews yet for this package.</p> : (
            <div className="mt-4 space-y-3">{reviews.map((r) => (
              <div key={r._id} className="card p-4"><div className="flex items-center gap-1">{Array.from({ length: r.rating }).map((_, i) => <Star key={i} className="h-4 w-4 fill-turmeric-500 text-turmeric-500" />)}</div><p className="mt-1 text-sm">{r.comment}</p><p className="mt-1 text-xs text-ink/55">{r.customerName}</p></div>
            ))}</div>
          )}
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="card p-6">
            <p className="font-display text-4xl font-bold text-wine-800">{money(p.pricePerPerson)}<span className="text-base font-normal text-ink/55"> / person</span></p>
            <p className="mt-2 flex items-center gap-2 text-sm text-ink/70"><Users className="h-4 w-4" />Minimum {p.minGuests} guests</p>
            <p className="mt-1 text-sm text-ink/60">Example: {p.minGuests} guests = {money(p.pricePerPerson * p.minGuests)}</p>
            {role && role !== "customer" ? (
              <p className="mt-5 rounded-lg bg-paper-100 p-3 text-sm text-ink/70">Only customer accounts can book packages.</p>
            ) : <Link href={book} className="btn-accent mt-5 w-full py-3">Book This Package</Link>}
            <p className="mt-3 text-center text-xs text-ink/55">No payment now. You pay after the event is completed.</p>
          </div>
          <div className="card mt-5 p-6">
            <h3 className="font-semibold text-wine-900">Catering partner</h3>
            <div className="mt-3 flex items-center gap-3"><SafeImg src={m?.businessImage || m?.image} alt="" className="h-12 w-12 rounded-full" /><div><p className="font-semibold">{m?.businessName || m?.name || p.managerName}</p></div></div>
            {m?.businessDescription && <p className="mt-3 text-sm text-ink/65">{m.businessDescription}</p>}
            <ul className="mt-3 space-y-1.5 text-sm text-ink/70">
              {m?.address && <li className="flex gap-2"><MapPin className="h-4 w-4 shrink-0" />{m.address}</li>}
              {m?.phone && <li className="flex gap-2"><Phone className="h-4 w-4 shrink-0" />{m.phone}</li>}
              <li className="flex gap-2"><Building2 className="h-4 w-4 shrink-0" />Verified by CaterPro</li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}