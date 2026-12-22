"use client";
import { useFetch } from "@/hooks/useFetch";
import { DataTable, ErrorBox, PageHeader, StatusBadge, TableSkeleton } from "@/components/ui";
import { fmtDateTime, money } from "@/lib/constants";

export default function CustomerPayments() {
  const { data, loading, error, reload } = useFetch("/payments/mine");
  return (
    <>
      <PageHeader title="Payment history" subtitle="Payments are made only after an event is completed." />
      {loading ? <TableSkeleton /> : error ? <ErrorBox message={error} onRetry={reload} /> : (
        <DataTable empty="No payments yet" rows={data} columns={[
          { key: "t", label: "Transaction ID", render: (t) => <span className="font-mono text-xs">{t.tranId}</span> },
          { key: "p", label: "Package", render: (t) => t.packageName },
          { key: "a", label: "Amount", render: (t) => money(t.amount) },
          { key: "m", label: "Method", render: (t) => t.method },
          { key: "d", label: "Date", render: (t) => fmtDateTime(t.paidAt || t.createdAt) },
          { key: "s", label: "Status", render: (t) => <StatusBadge status={t.status} /> },
        ]} />
      )}
    </>
  );
}