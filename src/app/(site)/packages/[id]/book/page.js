"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { useFetch } from "@/hooks/useFetch";
import { useSession } from "@/lib/auth-client";
import { api } from "@/lib/api";
import { ErrorBox, Field, FullSpinner, Spinner } from "@/components/ui";
import SafeImg from "@/components/SafeImg";
import { EVENT_TYPES, money } from "@/lib/constants";

export default function BookPackagePage() {
  const { id } = useParams();
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const { data: p, loading, error } = useFetch(`/packages/${id}`, { auth: false });
  const [f, setF] = useState({ eventType: EVENT_TYPES[0], eventDate: "", location: "", guests: "", contactPhone: "", specialRequests: "" });
  const [saving, setSaving] = useState(false);

  useEffect(() => { if (!isPending && !session) router.replace(`/login?next=${encodeURIComponent(`/packages/${id}/book`)}`); }, [isPending, session, id, router]);
  useEffect(() => { if (p && !f.guests) setF((x) => ({ ...x, guests: p.minGuests, contactPhone: session?.user?.phone || "" })); }, [p, session]); // eslint-disable-line

  if (isPending || loading || !session) return <FullSpinner />;
  if (error) return <div className="container-x py-12"><ErrorBox message={error} /></div>;
  if (session.user.role !== "customer") return <div className="container-x py-16 text-center"><p>Only customer accounts can submit booking requests.</p><Link href="/packages" className="btn-outline mt-4">Back</Link></div>;

  const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }));
  const total = p.pricePerPerson * (Number(f.guests) || 0);

  const submit = async (e) => {
    e.preventDefault();
    if (Number(f.guests) < p.minGuests) return toast.error(`Minimum ${p.minGuests} guests required`);
    if (f.eventDate < tomorrow) return toast.error("Choose a date from tomorrow onwards");
    setSaving(true);
    try {
      const r = await api("/bookings", { method: "POST", body: { packageId: p._id, ...f, guests: Number(f.guests) } });
      toast.success("Booking request sent to the caterer");
      router.push(`/dashboard/customer/bookings/${r._id}`);
    } catch (err) { toast.error(err.message); } finally { setSaving(false); }
  };

  return (
    <div className="container-x grid gap-8 py-10 lg:grid-cols-3">
      <form onSubmit={submit} className="card space-y-5 p-6 lg:col-span-2">
        <h1 className="text-2xl font-semibold text-wine-900">Tell us about your event</h1>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Event type"><select className="input" value={f.eventType} onChange={set("eventType")}>{EVENT_TYPES.map((t) => <option key={t}>{t}</option>)}</select></Field>
          <Field label="Event date"><input type="date" required min={tomorrow} className="input" value={f.eventDate} onChange={set("eventDate")} /></Field>
          <Field label={`Number of guests (min ${p.minGuests})`}><input type="number" required min={p.minGuests} max="100000" className="input" value={f.guests} onChange={set("guests")} /></Field>
          <Field label="Contact phone"><input required minLength={6} className="input" placeholder="01XXXXXXXXX" value={f.contactPhone} onChange={set("contactPhone")} /></Field>
        </div>
        <Field label="Event location"><input required minLength={5} className="input" placeholder="Venue name and full address" value={f.location} onChange={set("location")} /></Field>
        <Field label="Special requirements" hint="Allergies, dietary needs, serving time, setup notes."><textarea rows={4} maxLength={1000} className="input" value={f.specialRequests} onChange={set("specialRequests")} /></Field>
        <button className="btn-primary w-full py-3" disabled={saving}>{saving && <Spinner className="h-4 w-4" />}Send booking request</button>
      </form>
      <aside className="card h-fit overflow-hidden">
        <SafeImg src={p.image} alt={p.name} className="h-40 w-full" />
        <div className="space-y-2 p-5 text-sm">
          <h2 className="text-lg font-semibold text-wine-900">{p.name}</h2>
          <p className="flex justify-between"><span className="text-ink/60">Price per person</span><span>{money(p.pricePerPerson)}</span></p>
          <p className="flex justify-between"><span className="text-ink/60">Guests</span><span>{f.guests || 0}</span></p>
          <p className="flex justify-between border-t border-ink/10 pt-3 text-base font-semibold"><span>Estimated total</span><span className="text-wine-800">{money(total)}</span></p>
          <p className="text-xs text-ink/55">The final amount is calculated by our server from the package price. You pay only after the event is completed.</p>
        </div>
      </aside>
    </div>
  );
}