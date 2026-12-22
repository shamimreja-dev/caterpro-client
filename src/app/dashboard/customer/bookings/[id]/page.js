"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { Star } from "lucide-react";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import { useFetch } from "@/hooks/useFetch";
import BookingView from "@/components/BookingView";
import { Confirm, ErrorBox, FullSpinner, Modal, PageHeader, Spinner } from "@/components/ui";
import { isAwaiting, money } from "@/lib/constants";
import { payNow } from "@/lib/pay";

export default function BookingDetailsPage() {
  const { id } = useParams();
  const { data: b, loading, error, reload } = useFetch(`/bookings/${id}`);
  const [cancel, setCancel] = useState(false);
  const [report, setReport] = useState(false);
  const [note, setNote] = useState("");
  const [rev, setRev] = useState({ rating: 5, comment: "" });
  const [busy, setBusy] = useState("");

  if (loading) return <FullSpinner />;
  if (error) return <ErrorBox message={error} onRetry={reload} />;

  const run = async (key, fn, ok) => { setBusy(key); try { await fn(); toast.success(ok); await reload(); return true; } catch (e) { toast.error(e.message); } finally { setBusy(""); } };

  return (
    <>
      <PageHeader title="Booking details" subtitle={`Requested on ${new Date(b.createdAt).toLocaleDateString()}`} action={<Link href="/dashboard/customer/bookings" className="btn-outline">All bookings</Link>} />
      <div className="mb-6 flex flex-wrap gap-3">
        {b.status === "pending" && <button className="btn-danger" onClick={() => setCancel(true)}>Cancel request</button>}
        {isAwaiting(b) && <button className="btn-accent px-6" disabled={busy === "pay"} onClick={() => payNow(b._id, (v) => setBusy(v ? "pay" : ""))}>{busy === "pay" ? <><Spinner className="h-4 w-4" />Redirecting to secure payment…</> : `Pay ${money(b.totalAmount)}`}</button>}
        {["confirmed", "preparation", "in_progress", "completed"].includes(b.status) && !b.reported && <button className="btn-outline" onClick={() => setReport(true)}>Report an issue</button>}
      </div>
      <BookingView b={b} />
      {b.status === "completed" && !b.reviewed && (
        <form className="card mt-6 space-y-3 p-5" onSubmit={(e) => { e.preventDefault(); run("rev", () => api("/reviews", { method: "POST", body: { bookingId: b._id, ...rev } }), "Thanks for your review"); }}>
          <h2 className="text-lg font-semibold text-wine-900">Rate this catering service</h2>
          <div className="flex gap-1" role="radiogroup" aria-label="Rating">{[1, 2, 3, 4, 5].map((n) => <button type="button" key={n} onClick={() => setRev({ ...rev, rating: n })} aria-label={`${n} stars`}><Star className={`h-7 w-7 ${n <= rev.rating ? "fill-turmeric-500 text-turmeric-500" : "text-ink/25"}`} /></button>)}</div>
          <textarea required minLength={5} rows={3} className="input" placeholder="How was the food and service?" value={rev.comment} onChange={(e) => setRev({ ...rev, comment: e.target.value })} />
          <button className="btn-primary" disabled={busy === "rev"}>{busy === "rev" && <Spinner className="h-4 w-4" />}Submit review</button>
        </form>
      )}
      {b.reviewed && <p className="mt-6 text-sm text-ink/60">You reviewed this event. Thank you!</p>}
      <Confirm open={cancel} danger loading={busy === "cancel"} title="Cancel this booking request?" message="The caterer will no longer see this request." confirmText="Cancel request"
        onConfirm={async () => { if (await run("cancel", () => api(`/bookings/${b._id}/cancel`, { method: "PATCH" }), "Booking cancelled")) setCancel(false); }} onClose={() => setCancel(false)} />
      <Modal open={report} onClose={() => setReport(false)} title="Report an issue">
        <p className="mb-3 text-sm text-ink/65">Tell the CaterPro admin team what went wrong. We'll review it.</p>
        <textarea rows={4} className="input" minLength={10} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Describe the issue (at least 10 characters)" />
        <div className="mt-4 flex justify-end gap-3"><button className="btn-outline" onClick={() => setReport(false)}>Close</button>
          <button className="btn-primary" disabled={note.trim().length < 10 || busy === "rep"} onClick={async () => { if (await run("rep", () => api(`/bookings/${b._id}/report`, { method: "POST", body: { note } }), "Issue reported")) setReport(false); }}>Send report</button></div>
      </Modal>
    </>
  );
}