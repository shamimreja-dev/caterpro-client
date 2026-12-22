"use client";
import { Check, MapPin, Phone, CalendarDays, Users } from "lucide-react";
import SafeImg from "./SafeImg";
import { StatusBadge } from "./ui";
import { fmtDate, fmtDateTime, isAwaiting, money } from "@/lib/constants";

const STEPS = [["pending", "Requested"], ["confirmed", "Confirmed"], ["preparation", "Preparation"], ["in_progress", "In Progress"], ["completed", "Completed"], ["paid", "Paid"]];

export function Tracker({ b }) {
  if (["rejected", "cancelled"].includes(b.status)) return <div className="rounded-lg bg-paper-100 p-4 text-sm">This booking was <StatusBadge status={b.status} />.</div>;
  const cur = b.paymentStatus === "paid" ? 5 : STEPS.findIndex(([s]) => s === b.status);
  return (
    <ol className="grid grid-cols-3 gap-3 sm:grid-cols-6" aria-label="Booking progress">
      {STEPS.map(([s, l], i) => (
        <li key={s} className="flex flex-col items-center gap-1.5 text-center">
          <span className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ${i <= cur ? "bg-wine-800 text-white" : "bg-paper-200 text-ink/50"}`}>{i <= cur ? <Check className="h-4 w-4" /> : i + 1}</span>
          <span className={`text-xs ${i <= cur ? "font-semibold text-wine-900" : "text-ink/50"}`}>{l}</span>
        </li>
      ))}
    </ol>
  );
}

const Row = ({ k, v }) => <div className="flex justify-between gap-4 py-2 text-sm"><dt className="text-ink/60">{k}</dt><dd className="text-right font-medium">{v}</dd></div>;

export default function BookingView({ b, showCustomer }) {
  const pkg = b.packageSnapshot;
  const groups = (pkg.menu || []).reduce((a, m) => ((a[m.category] ||= []).push(m), a), {});
  return (
    <div className="space-y-6">
      <div className="card p-5"><div className="mb-4 flex flex-wrap items-center gap-2"><StatusBadge status={b.status} />{isAwaiting(b) ? <StatusBadge status="awaiting" /> : <StatusBadge status={b.paymentStatus} label={`Payment: ${b.paymentStatus}`} />}{b.flagged && <StatusBadge status="failed" label="Flagged" />}</div><Tracker b={b} /></div>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card overflow-hidden">
          <SafeImg src={pkg.image} alt={pkg.name} className="h-44 w-full" />
          <div className="p-5"><p className="text-xs font-semibold text-wine-700">{pkg.category}</p><h3 className="text-lg font-semibold text-wine-900">{pkg.name}</h3><p className="mt-1 text-sm text-ink/65">{pkg.shortDescription}</p></div>
        </div>
        <dl className="card divide-y divide-ink/10 px-5 py-2">
          {showCustomer && <Row k="Customer" v={`${b.customerName} · ${b.customerEmail}`} />}
          <Row k="Event type" v={b.eventType} />
          <Row k={<span className="flex items-center gap-1"><CalendarDays className="h-4 w-4" />Event date</span>} v={fmtDate(b.eventDate)} />
          <Row k={<span className="flex items-center gap-1"><MapPin className="h-4 w-4" />Location</span>} v={b.location} />
          <Row k={<span className="flex items-center gap-1"><Users className="h-4 w-4" />Guests</span>} v={b.guests} />
          <Row k={<span className="flex items-center gap-1"><Phone className="h-4 w-4" />Contact</span>} v={b.contactPhone} />
          <Row k="Price per person" v={money(b.pricePerPerson)} />
          <Row k="Total amount" v={<span className="text-lg font-bold text-wine-800">{money(b.totalAmount)}</span>} />
          {b.tranId && <Row k="Transaction ID" v={b.tranId} />}
          {b.paidAt && <Row k="Paid on" v={fmtDateTime(b.paidAt)} />}
        </dl>
      </div>
      {b.specialRequests && <div className="card p-5 text-sm"><h3 className="mb-1 font-semibold text-wine-900">Special instructions</h3><p className="whitespace-pre-line text-ink/75">{b.specialRequests}</p></div>}
      {b.issueNote && <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm"><strong>Reported issue: </strong>{b.issueNote}</div>}
      <div className="card p-5">
        <h3 className="mb-3 font-semibold text-wine-900">Included menu items</h3>
        {Object.entries(groups).map(([cat, items]) => (
          <div key={cat} className="mb-3"><p className="text-sm font-semibold text-wine-700">{cat}</p><p className="text-sm text-ink/75">{items.map((i) => i.name).join(", ")}</p></div>
        ))}
      </div>
    </div>
  );
}