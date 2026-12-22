"use client";
import { useState } from "react";
import { CheckCircle2, Hourglass, Wallet } from "lucide-react";
import { useFetch } from "@/hooks/useFetch";
import { DataTable, ErrorBox, Modal, PageHeader, StatCard, StatusBadge, TableSkeleton } from "@/components/ui";
import { fmtDate, fmtDateTime, money } from "@/lib/constants";

export default function ManagerPayments() {
  const { data, loading, error, reload } = useFetch("/payments/manager");
  const [tx, setTx] = useState(null);
  if (error) return <ErrorBox message={error} onRetry={reload} />;
  return (
    <>
      <PageHeader title="Payments & revenue" subtitle="Payments are marked Paid only after the server verifies them with the payment gateway." />
      {loading ? <TableSkeleton /> : (
        <div className="space-y-8">
          <div className="grid gap-4 sm:grid-cols-3">
            <StatCard icon={Wallet} label="Total revenue received" value={money(data.summary.received)} tone="bg-pistachio-100 text-pistachio-700" />
            <StatCard icon={CheckCircle2} label="Successful transactions" value={data.summary.successful} tone="bg-sky-100 text-sky-800" />
            <StatCard icon={Hourglass} label="Pending payments" value={money(data.summary.pending)} hint={`${data.summary.awaitingCount} completed bookings`} tone="bg-orange-100 text-orange-800" />
          </div>
          <section><h2 className="mb-3 text-lg font-semibold text-wine-900">Completed bookings awaiting customer payment</h2>
            <DataTable empty="Nothing awaiting payment" rows={data.awaiting} columns={[
              { key: "c", label: "Customer", render: (b) => b.customerName }, { key: "p", label: "Package", render: (b) => b.packageSnapshot?.name },
              { key: "d", label: "Completed", render: (b) => fmtDate(b.completedAt) }, { key: "t", label: "Amount", render: (b) => money(b.totalAmount) },
              { key: "s", label: "Status", render: () => <StatusBadge status="awaiting" /> }]} /></section>
          <section><h2 className="mb-3 text-lg font-semibold text-wine-900">Payment records</h2>
            <DataTable empty="No transactions yet" rows={data.items} columns={[
              { key: "c", label: "Customer", render: (t) => t.customerName }, { key: "a", label: "Amount", render: (t) => money(t.amount) },
              { key: "m", label: "Method", render: (t) => t.method }, { key: "s", label: "Status", render: (t) => <StatusBadge status={t.status} /> },
              { key: "v", label: "", render: (t) => <button className="btn-outline btn-sm" onClick={() => setTx(t)}>Details</button> }]} /></section>
        </div>
      )}
      <Modal open={!!tx} onClose={() => setTx(null)} title="Transaction details">
        {tx && <dl className="divide-y divide-ink/10 text-sm">{[["Transaction ID", tx.tranId], ["Customer", `${tx.customerName} (${tx.customerEmail})`], ["Package", tx.packageName], ["Amount", `${money(tx.amount)} ${tx.currency}`], ["Method", tx.method], ["Status", tx.status], ["Created", fmtDateTime(tx.createdAt)], ["Paid at", fmtDateTime(tx.paidAt)]].map(([k, v]) => <div key={k} className="flex justify-between gap-4 py-2"><dt className="text-ink/60">{k}</dt><dd className="text-right font-medium">{v}</dd></div>)}</dl>}
      </Modal>
    </>
  );
}