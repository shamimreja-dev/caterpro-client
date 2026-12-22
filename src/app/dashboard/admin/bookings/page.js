"use client";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import { useDebounce, useFetch } from "@/hooks/useFetch";
import BookingView from "@/components/BookingView";
import { Confirm, DataTable, ErrorBox, Modal, PageHeader, Pagination, StatusBadge, TableSkeleton } from "@/components/ui";
import { fmtDate, isAwaiting, money } from "@/lib/constants";

const EMPTY = { search: "", managerId: "", status: "", paymentStatus: "", from: "", to: "", flagged: "" };
export default function AdminBookings() {
  const [f, setF] = useState(EMPTY);
  const [page, setPage] = useState(1);
  const search = useDebounce(f.search);
  useEffect(() => setPage(1), [search, f.managerId, f.status, f.paymentStatus, f.from, f.to, f.flagged]);
  const qs = new URLSearchParams({ page, ...Object.fromEntries(Object.entries({ ...f, search }).filter(([, v]) => v)) });
  const { data, loading, error, reload } = useFetch(`/admin/bookings?${qs}`);
  const { data: mgrs } = useFetch("/admin/managers");
  const [view, setView] = useState(null), [act, setAct] = useState(null), [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }));

  const run = async () => {
    setBusy(true);
    try { await api(`/admin/bookings/${act.b._id}/flag`, { method: "PATCH", body: act.body }); toast.success("Booking updated"); setAct(null); reload(); }
    catch (e) { toast.error(e.message); } finally { setBusy(false); }
  };
  return (
    <>
      <PageHeader title="All bookings" subtitle="Monitor payment states, reported issues and suspicious activity." />
      <div className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <input className="input" placeholder="Search customer name" aria-label="Search" value={f.search} onChange={set("search")} />
        <select className="input" aria-label="Manager" value={f.managerId} onChange={set("managerId")}><option value="">All managers</option>{(mgrs || []).map((m) => <option key={m._id} value={m._id}>{m.businessName || m.name}</option>)}</select>
        <select className="input" aria-label="Booking status" value={f.status} onChange={set("status")}><option value="">Any booking status</option>{["pending", "confirmed", "preparation", "in_progress", "completed", "rejected", "cancelled"].map((s) => <option key={s} value={s}>{s.replace("_", " ")}</option>)}</select>
        <select className="input" aria-label="Payment status" value={f.paymentStatus} onChange={set("paymentStatus")}><option value="">Any payment status</option>{[["awaiting", "Awaiting payment"], ["unpaid", "Unpaid"], ["pending", "Pending"], ["paid", "Paid"], ["refunded", "Refunded"]].map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
        <input type="date" className="input" aria-label="Event from" value={f.from} onChange={set("from")} /><input type="date" className="input" aria-label="Event to" value={f.to} onChange={set("to")} />
        <select className="input" aria-label="Issues" value={f.flagged} onChange={set("flagged")}><option value="">All bookings</option><option value="true">Reported / flagged only</option></select>
        <button className="btn-outline" onClick={() => setF(EMPTY)}>Clear filters</button>
      </div>
      {loading ? <TableSkeleton /> : error ? <ErrorBox message={error} onRetry={reload} /> : (<>
        <DataTable empty="No bookings match" rows={data.items} columns={[
          { key: "c", label: "Customer", render: (b) => <div><p className="font-medium">{b.customerName}</p><p className="text-xs text-ink/55">{b.packageSnapshot.name}</p></div> },
          { key: "d", label: "Event date", render: (b) => fmtDate(b.eventDate) }, { key: "t", label: "Total", render: (b) => money(b.totalAmount) },
          { key: "s", label: "Status", render: (b) => <StatusBadge status={b.status} /> },
          { key: "p", label: "Payment", render: (b) => (isAwaiting(b) ? <StatusBadge status="awaiting" /> : <StatusBadge status={b.paymentStatus} />) },
          { key: "i", label: "Issue", render: (b) => (b.flagged || b.reported ? <StatusBadge status="failed" label={b.flagged ? "Flagged" : "Reported"} /> : "—") },
          { key: "a", label: "Actions", render: (b) => <div className="flex flex-wrap gap-2"><button className="btn-outline btn-sm" onClick={() => setView(b)}>Details</button>
            {b.flagged || b.reported ? <button className="btn-primary btn-sm" onClick={() => setAct({ b, body: { flagged: false, issueNote: "" }, title: "Resolve issue?", text: "The flag and issue note will be cleared." })}>Resolve</button>
              : <button className="btn-danger btn-sm" onClick={() => setAct({ b, body: { flagged: true, issueNote: "Flagged by admin as suspicious" }, title: "Flag as suspicious?", text: "The booking will be marked for review." })}>Flag</button>}
            {["pending", "confirmed"].includes(b.status) && <button className="btn-outline btn-sm" onClick={() => setAct({ b, body: { flagged: true, cancel: true, issueNote: "Cancelled by admin (fraud/violation)" }, title: "Cancel this booking?", text: "Customer and manager will be notified. This cannot be undone." })}>Cancel</button>}</div> },
        ]} />
        <Pagination page={data.page} pages={data.pages} onChange={setPage} /></>)}
      <Modal open={!!view} onClose={() => setView(null)} title="Booking details" wide>{view && <BookingView b={view} showCustomer />}</Modal>
      <Confirm open={!!act} danger loading={busy} title={act?.title} message={act?.text} onConfirm={run} onClose={() => setAct(null)} />
    </>
  );
}