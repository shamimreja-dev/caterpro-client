"use client";
import Link from "next/link";
import { CalendarCheck, CheckCircle2, ClipboardList, Hourglass, Package, Wallet } from "lucide-react";
import { useFetch } from "@/hooks/useFetch";
import { ErrorBox, PageHeader, StatCard, TableSkeleton } from "@/components/ui";
import { BarList, RevenueChart, StatusChart } from "@/components/Charts";
import { money } from "@/lib/constants";

export default function ManagerOverview() {
  const { data: d, loading, error, reload } = useFetch("/analytics/manager");
  if (error) return <ErrorBox message={error} onRetry={reload} />;
  return (
    <>
      <PageHeader title="Overview" subtitle="Your catering business at a glance." action={<Link href="/dashboard/manager/packages/new" className="btn-primary">New package</Link>} />
      {loading ? <TableSkeleton /> : (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <StatCard icon={Package} label="Total catering packages" value={d.packages} />
            <StatCard icon={ClipboardList} label="Total booking requests" value={d.total} hint={`${d.pending} pending`} tone="bg-amber-100 text-amber-800" />
            <StatCard icon={CalendarCheck} label="Confirmed bookings" value={d.confirmed} tone="bg-sky-100 text-sky-800" />
            <StatCard icon={CheckCircle2} label="Completed events" value={d.completed} tone="bg-pistachio-100 text-pistachio-700" />
            <StatCard icon={Wallet} label="Total revenue received" value={money(d.revenue)} hint={`${d.successful} successful transactions`} tone="bg-turmeric-300/60 text-ink" />
            <StatCard icon={Hourglass} label="Completed, awaiting payment" value={d.awaitingCount} hint={money(d.awaitingAmount)} tone="bg-orange-100 text-orange-800" />
          </div>
          <div className="grid gap-6 lg:grid-cols-2"><RevenueChart data={d.monthlyRevenue} /><StatusChart data={d.statusDistribution} /></div>
          <BarList title="Most popular packages" data={d.popular} />
        </div>
      )}
    </>
  );
}