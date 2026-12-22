"use client";
import { useEffect, useState } from "react";
import { CheckCircle2, Clock, RotateCcw, Wallet, XCircle } from "lucide-react";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import { useFetch } from "@/hooks/useFetch";
import { Confirm, DataTable, ErrorBox, Modal, PageHeader, Pagination, StatCard, StatusBadge, TableSkeleton } from "@/components/ui";
import { fmtDateTime, money } from "@/lib/constants";

export default function AdminTransactions() {
  const [status, setStatus] = useState(""), [page, setPage] = useState(1);
  useEffect(() => setPage(1), [status]);
  const { data, loading, error, reload } = useFetch(`/admin/transactions?page=${page}&status=${status}`);
  const [tx, setTx] = useState(null), [ref, setRef] = useState(null), [busy, setBusy] = useState(false);
  const s = data?.summary || {};
  const refund = async () => { setBusy(true); try { await api(`/admin/transactions/${ref._id}/refund`, { method: "PATCH" }); toast.success("Transaction refunded"); setRef(null); reload(); } catch (e) { toast.error(e.message); } finally { setBusy(false); } };
  return (
    <>
      <PageHeader title="Transactions" subtitle="Payments are verified server-side before they are marked Paid." action={<select className="input w-44" aria-label="Status" value={status} onChange={(e) => setStatus(e.target.value)}><option value="">All statuses</option>{["paid", "pending", "failed", "refunded"].map((x) => <option key={x}>{x}</option>)}</select>} />
      {loading ? <TableSkeleton /> : error ? <ErrorBox message={error} onRetry={reload} /> : (<>
        <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard icon={Wallet} label="Platform revenue" value={money(s.paid?.amount)} tone="bg-pistachio-100 text-pistachio-700" />
          <StatCard icon={CheckCircle2} label="Successful" value={s.paid?.count || 0} tone="bg-sky-100 text-sky-800" />
          <StatCard icon={Clock} label="Pending" value={s.pending?.count || 0} tone="bg-amber-100 text-amber-800" />
          <StatCard icon={XCircle} label="Failed" value={s.failed?.count || 0} tone="bg-red-100 text-red-800" hint={`${s.refunded?.count || 0} refunded`} />
        </div>
        <DataTable empty="No transactions" rows={data.items} columns={[
          { key: "t", label: "Transaction", render: (t) => <span className="font-mono text-xs">{t.tranId}</span> },
          { key: "c", label: "Customer", render: (t) => t.customerName }, { key: "m", label: "Manager", render: (t) => t.managerName },
          { key: "a", label: "Amount", render: (t) => money(t.amount) }, { key: "me", label: "Method", render: (t) => t.method },
          { key: "s", label: "Status", render: (t) => <StatusBadge status={t.status} /> },
          { key: "x", label: "Actions", render: (t) => <div className="flex gap-2"><button className="btn-outline btn-sm" onClick={() => setTx(t)}>Details</button>{t.status === "paid" && <button className="btn-danger btn-sm" onClick={() => setRef(t)}><RotateCcw className="h-3 w-3" />Refund</button>}</div> },
        ]} />
        <Pagination page={data.page} pages={data.pages} onChange={setPage} /></>)}
      <Modal open={!!tx} onClose={() => setTx(null)} title="Transaction details">
        {tx && <dl className="divide-y divide-ink/10 text-sm">{[["Transaction ID", tx.tranId], ["Customer", `${tx.customerName} (${tx.customerEmail})`], ["Manager", tx.managerName], ["Package", tx.packageName], ["Amount", `${money(tx.amount)} ${tx.currency}`], ["Method", tx.method], ["Status", tx.status], ["Created", fmtDateTime(tx.createdAt)], ["Paid", fmtDateTime(tx.paidAt)]].map(([k, v]) => <div key={k} className="flex justify-between gap-4 py-2"><dt className="text-ink/60">{k}</dt><dd className="text-right font-medium">{v}</dd></div>)}</dl>}
      </Modal>
      <Confirm open={!!ref} danger loading={busy} title="Refund this payment?" message={`${money(ref?.amount)} will be returned to ${ref?.customerName} through Stripe.`} confirmText="Refund payment" onConfirm={refund} onClose={() => setRef(null)} />
    </>
  );
}