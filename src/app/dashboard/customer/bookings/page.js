"use client";
import Link from "next/link";
import { useState } from "react";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import { useFetch } from "@/hooks/useFetch";
import { Confirm, DataTable, ErrorBox, PageHeader, StatusBadge, TableSkeleton } from "@/components/ui";
import { fmtDate, isAwaiting, money } from "@/lib/constants";
import { payNow } from "@/lib/pay";

const FILTERS = ["", "pending", "confirmed", "preparation", "in_progress", "completed", "rejected", "cancelled"];

export default function MyBookings() {
  const [status, setStatus] = useState("");
  const { data, loading, error, reload } = useFetch(`/bookings/mine${status ? `?status=${status}` : ""}`);
  const [cancel, setCancel] = useState(null);
  const [busy, setBusy] = useState(false);
  const [paying, setPaying] = useState("");

  const doCancel = async () => {
    setBusy(true);
    try { await api(`/bookings/${cancel._id}/cancel`, { method: "PATCH" }); toast.success("Booking cancelled"); setCancel(null); reload(); }
    catch (e) { toast.error(e.message); } finally { setBusy(false); }
  };
  return (
    <>
      <PageHeader title="My bookings" action={<select className="input w-44" aria-label="Filter by status" value={status} onChange={(e) => setStatus(e.target.value)}>{FILTERS.map((s) => <option key={s} value={s}>{s ? s.replace("_", " ") : "All statuses"}</option>)}</select>} />
      {loading ? <TableSkeleton /> : error ? <ErrorBox message={error} onRetry={reload} /> : (
        <DataTable empty="No bookings found" emptyText="Booked events will appear here." rows={data} columns={[
          { key: "p", label: "Package", render: (b) => <span className="font-medium">{b.packageSnapshot.name}</span> },
          { key: "d", label: "Event date", render: (b) => fmtDate(b.eventDate) },
          { key: "g", label: "Guests", render: (b) => b.guests },
          { key: "t", label: "Total", render: (b) => money(b.totalAmount) },
          { key: "ps", label: "Payment", render: (b) => (isAwaiting(b) ? <StatusBadge status="awaiting" /> : <StatusBadge status={b.paymentStatus} />) },
          { key: "s", label: "Status", render: (b) => <StatusBadge status={b.status} /> },
          { key: "a", label: "Actions", render: (b) => (
            <div className="flex flex-wrap gap-2">
              <Link href={`/dashboard/customer/bookings/${b._id}`} className="btn-outline btn-sm">View</Link>
              {b.status === "pending" && <button className="btn-danger btn-sm" onClick={() => setCancel(b)}>Cancel</button>}
              {isAwaiting(b) && <button className="btn-accent btn-sm" disabled={paying === b._id} onClick={() => payNow(b._id, setPaying)}>{paying === b._id ? "Redirecting…" : "Pay now"}</button>}
            </div>) },
        ]} />
      )}
      <Confirm open={!!cancel} danger loading={busy} title="Cancel this booking request?" message={`Your pending request for ${cancel?.packageSnapshot.name} will be cancelled. This cannot be undone.`} confirmText="Cancel booking" onConfirm={doCancel} onClose={() => setCancel(null)} />
    </>
  );
}