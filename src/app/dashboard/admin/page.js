"use client";
import { CalendarCheck, CheckCircle2, Package, UserCog, Users, Wallet } from "lucide-react";
import { useFetch } from "@/hooks/useFetch";
import { DataTable, ErrorBox, PageHeader, StatCard, TableSkeleton } from "@/components/ui";
import { BarList, RevenueChart, StatusChart } from "@/components/Charts";
import { fmtDate, money } from "@/lib/constants";

export default function AdminOverview() {
  const { data: d, loading, error, reload } = useFetch("/analytics/admin");
  if (error) return <ErrorBox message={error} onRetry={reload} />;
  return (
    <>
      <PageHeader title="Platform overview" subtitle="All figures are calculated with MongoDB aggregation pipelines." />
      {loading ? <TableSkeleton /> : (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <StatCard icon={Users} label="Registered customers" value={d.customers} />
            <StatCard icon={UserCog} label="Catering managers" value={d.managers} tone="bg-sky-100 text-sky-800" />
            <StatCard icon={Package} label="Catering packages" value={d.packages} tone="bg-turmeric-300/60 text-ink" />
            <StatCard icon={CalendarCheck} label="Total bookings" value={d.total} tone="bg-amber-100 text-amber-800" />
            <StatCard icon={CheckCircle2} label="Completed events" value={d.completed} tone="bg-pistachio-100 text-pistachio-700" />
            <StatCard icon={Wallet} label="Total revenue received" value={money(d.revenue)} hint={`${d.awaitingCount} bookings awaiting payment (${money(d.awaitingAmount)})`} />
          </div>
          <div className="grid gap-6 lg:grid-cols-2"><RevenueChart data={d.monthlyRevenue} /><StatusChart data={d.statusDistribution} /></div>
          <div className="grid gap-6 lg:grid-cols-2"><BarList title="Bookings per catering manager" data={d.perManager} /><BarList title="Most popular packages" data={d.popular} color="#6b1a35" /></div>
          <section><h2 className="mb-3 text-lg font-semibold text-wine-900">Completed bookings awaiting payment</h2>
            <DataTable empty="No pending payments" rows={d.awaiting} columns={[
              { key: "c", label: "Customer", render: (b) => b.customerName }, { key: "p", label: "Package", render: (b) => b.packageSnapshot?.name },
              { key: "d", label: "Completed", render: (b) => fmtDate(b.completedAt) }, { key: "a", label: "Amount", render: (b) => money(b.totalAmount) }]} /></section>
        </div>
      )}
    </>
  );
}