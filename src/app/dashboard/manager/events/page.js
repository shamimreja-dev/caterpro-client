"use client";
import { useState } from "react";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import { useFetch } from "@/hooks/useFetch";
import BookingView from "@/components/BookingView";
import { Confirm, DataTable, ErrorBox, Modal, PageHeader, StatusBadge, TableSkeleton } from "@/components/ui";
import { fmtDate, isAwaiting, money } from "@/lib/constants";

const NEXT = { confirmed: ["preparation", "Start preparation"], preparation: ["in_progress", "Start service"], in_progress: ["completed", "Mark as completed"] };
const TABS = [["upcoming", "Upcoming"], ["ongoing", "Ongoing"], ["completed", "Completed"]];
const bucket = (b) => (b.status === "completed" ? "completed" : b.status === "confirmed" ? "upcoming" : "ongoing");

export default function ManagerEvents() {
  const { data, loading, error, reload } = useFetch("/manager/events");
  const [tab, setTab] = useState("upcoming");
  const [act, setAct] = useState(null);
  const [view, setView] = useState(null);
  const [busy, setBusy] = useState(false);
  const rows = (data || []).filter((b) => bucket(b) === tab);

  const advance = async () => {
    setBusy(true);
    try { await api(`/manager/bookings/${act._id}/progress`, { method: "PATCH" }); toast.success("Event progress updated"); setAct(null); reload(); }
    catch (e) { toast.error(e.message); } finally { setBusy(false); }
  };
  return (
    <>
      <PageHeader title="Confirmed events" subtitle="Move each event through Preparation, In Progress and Completed. Completing an event lets the customer pay." />
      <div className="mb-5 flex gap-2" role="tablist">{TABS.map(([k, l]) => <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={`rounded-lg px-4 py-2 text-sm font-semibold ${tab === k ? "bg-wine-800 text-white" : "bg-white hover:bg-wine-100"}`}>{l} ({(data || []).filter((b) => bucket(b) === k).length})</button>)}</div>
      {loading ? <TableSkeleton /> : error ? <ErrorBox message={error} onRetry={reload} /> : (
        <DataTable empty={`No ${tab} events`} rows={rows} columns={[
          { key: "c", label: "Customer", render: (b) => <div><p className="font-medium">{b.customerName}</p><p className="text-xs text-ink/55">{b.contactPhone}</p></div> },
          { key: "d", label: "Date", render: (b) => fmtDate(b.eventDate) },
          { key: "l", label: "Location", render: (b) => <span className="block max-w-[200px] truncate">{b.location}</span> },
          { key: "g", label: "Guests", render: (b) => b.guests },
          { key: "p", label: "Package", render: (b) => b.packageSnapshot.name },
          { key: "t", label: "Total", render: (b) => money(b.totalAmount) },
          { key: "s", label: "Status", render: (b) => <div className="flex flex-col items-start gap-1"><StatusBadge status={b.status} />{isAwaiting(b) ? <StatusBadge status="awaiting" /> : b.status === "completed" && <StatusBadge status="paid" />}</div> },
          { key: "a", label: "Actions", render: (b) => (
            <div className="flex flex-wrap gap-2"><button className="btn-outline btn-sm" onClick={() => setView(b)}>Details</button>
              {NEXT[b.status] && <button className="btn-primary btn-sm" onClick={() => setAct(b)}>{NEXT[b.status][1]}</button>}</div>) },
        ]} />
      )}
      <Modal open={!!view} onClose={() => setView(null)} title="Event details" wide>{view && <BookingView b={view} showCustomer />}</Modal>
      <Confirm open={!!act} loading={busy} title={act ? NEXT[act.status][1] + "?" : ""} message={act?.status === "in_progress" ? "Once completed, the customer can pay the full amount. This cannot be undone. You cannot mark payments yourself." : "The customer will be notified of this update."} confirmText="Yes, update" onConfirm={advance} onClose={() => setAct(null)} />
    </>
  );
}