"use client";
import { useState } from "react";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import { useFetch } from "@/hooks/useFetch";
import BookingView from "@/components/BookingView";
import { Confirm, DataTable, ErrorBox, Modal, PageHeader, StatusBadge, TableSkeleton } from "@/components/ui";
import { fmtDate, money } from "@/lib/constants";

export default function ManagerBookings() {
  const [status, setStatus] = useState("");
  const { data, loading, error, reload } = useFetch(`/manager/bookings${status ? `?status=${status}` : ""}`);
  const [view, setView] = useState(null);
  const [act, setAct] = useState(null); // {b, decision}
  const [busy, setBusy] = useState(false);

  const decide = async () => {
    setBusy(true);
    try { await api(`/manager/bookings/${act.b._id}/decision`, { method: "PATCH", body: { decision: act.decision } }); toast.success(act.decision === "accept" ? "Booking confirmed" : "Booking rejected"); setAct(null); reload(); }
    catch (e) { toast.error(e.message); } finally { setBusy(false); }
  };
  return (
    <>
      <PageHeader title="Booking requests" subtitle="Accept or reject requests based on your availability. Prices are fixed by the package." action={
        <select className="input w-44" aria-label="Filter" value={status} onChange={(e) => setStatus(e.target.value)}><option value="">All statuses</option>{["pending", "confirmed", "rejected", "cancelled", "completed"].map((s) => <option key={s}>{s}</option>)}</select>} />
      {loading ? <TableSkeleton /> : error ? <ErrorBox message={error} onRetry={reload} /> : (
        <DataTable empty="No booking requests" rows={data} columns={[
          { key: "c", label: "Customer", render: (b) => <div><p className="font-medium">{b.customerName}</p><p className="text-xs text-ink/55">{b.contactPhone}</p></div> },
          { key: "e", label: "Event", render: (b) => <div><p>{b.eventType}</p><p className="max-w-[180px] truncate text-xs text-ink/55">{b.location}</p></div> },
          { key: "d", label: "Date", render: (b) => fmtDate(b.eventDate) },
          { key: "p", label: "Package", render: (b) => b.packageSnapshot.name },
          { key: "g", label: "Guests", render: (b) => b.guests },
          { key: "t", label: "Total", render: (b) => money(b.totalAmount) },
          { key: "s", label: "Status", render: (b) => <StatusBadge status={b.status} /> },
          { key: "a", label: "Actions", render: (b) => (
            <div className="flex flex-wrap gap-2">
              <button className="btn-outline btn-sm" onClick={() => setView(b)}>Details</button>
              {b.status === "pending" && <><button className="btn-primary btn-sm" onClick={() => setAct({ b, decision: "accept" })}>Accept</button><button className="btn-danger btn-sm" onClick={() => setAct({ b, decision: "reject" })}>Reject</button></>}
            </div>) },
        ]} />
      )}
      <Modal open={!!view} onClose={() => setView(null)} title="Booking details" wide>{view && <BookingView b={view} showCustomer />}</Modal>
      <Confirm open={!!act} danger={act?.decision === "reject"} loading={busy} title={act?.decision === "accept" ? "Accept this booking?" : "Reject this booking?"}
        message={act?.decision === "accept" ? `${act?.b.customerName}'s event on ${fmtDate(act?.b.eventDate)} will be confirmed. No payment is needed now.` : "The customer will be notified that you cannot serve this event."}
        confirmText={act?.decision === "accept" ? "Accept booking" : "Reject booking"} onConfirm={decide} onClose={() => setAct(null)} />
    </>
  );
}