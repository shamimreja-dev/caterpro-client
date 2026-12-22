"use client";
import Link from "next/link";
import { CalendarCheck, CheckCircle2, Clock, PartyPopper, Wallet } from "lucide-react";
import { useFetch } from "@/hooks/useFetch";
import { DataTable, ErrorBox, PageHeader, StatCard, StatusBadge, TableSkeleton } from "@/components/ui";
import { StatusChart } from "@/components/Charts";
import { fmtDate, isAwaiting, money } from "@/lib/constants";

export default function CustomerOverview() {
  const { data: d, loading, error, reload } = useFetch("/analytics/customer");
  if (error) return <ErrorBox message={error} onRetry={reload} />;
  return (
    <>
      <PageHeader title="Overview" subtitle="Your bookings at a glance." action={<Link href="/dashboard/customer/packages" className="btn-primary">Find a package</Link>} />
      {loading ? <TableSkeleton /> : (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
            <StatCard icon={CalendarCheck} label="Total bookings" value={d.total} />
            <StatCard icon={Clock} label="Pending requests" value={d.pending} tone="bg-amber-100 text-amber-800" />
            <StatCard icon={CheckCircle2} label="Confirmed bookings" value={d.confirmed} tone="bg-sky-100 text-sky-800" />
            <StatCard icon={PartyPopper} label="Completed events" value={d.completed} tone="bg-pistachio-100 text-pistachio-700" />
            <StatCard icon={Wallet} label="Total amount paid" value={money(d.totalPaid)} tone="bg-turmeric-300/60 text-ink" />
          </div>
          {d.awaitingCount > 0 && <div className="rounded-xl border border-turmeric-500 bg-turmeric-300/30 p-4 text-sm">You have <strong>{d.awaitingCount}</strong> completed event(s) awaiting payment ({money(d.awaitingAmount)}). <Link href="/dashboard/customer/bookings" className="font-semibold text-wine-800 underline">Pay now</Link></div>}
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <h2 className="mb-3 text-lg font-semibold text-wine-900">Recent bookings</h2>
              <DataTable empty="No bookings yet" emptyText="Explore packages and send your first request." columns={[
                { key: "p", label: "Package", render: (b) => <Link className="font-medium hover:underline" href={`/dashboard/customer/bookings/${b._id}`}>{b.packageSnapshot.name}</Link> },
                { key: "d", label: "Event date", render: (b) => fmtDate(b.eventDate) },
                { key: "t", label: "Total", render: (b) => money(b.totalAmount) },
                { key: "s", label: "Status", render: (b) => (isAwaiting(b) ? <StatusBadge status="awaiting" /> : <StatusBadge status={b.status} />) },
              ]} rows={d.recent} />
            </div>
            <StatusChart data={d.statusDistribution} />
          </div>
        </div>
      )}
    </>
  );
}