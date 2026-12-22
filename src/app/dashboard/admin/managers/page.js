"use client";
import { useState } from "react";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import { useFetch } from "@/hooks/useFetch";
import { Confirm, DataTable, ErrorBox, Modal, PageHeader, Spinner, StatusBadge, TableSkeleton } from "@/components/ui";
import { fmtDate, money } from "@/lib/constants";

export default function AdminManagers() {
  const { data, loading, error, reload } = useFetch("/admin/managers");
  const [email, setEmail] = useState("");
  const [adding, setAdding] = useState(false);
  const [toggle, setToggle] = useState(null);
  const [busy, setBusy] = useState(false);
  const [detail, setDetail] = useState(null);

  const add = async (e) => {
    e.preventDefault(); setAdding(true);
    try { const r = await api("/admin/managers", { method: "POST", body: { email } }); toast.success(r.message); setEmail(""); reload(); }
    catch (err) { toast.error(err.message); } finally { setAdding(false); }
  };
  const flip = async () => {
    setBusy(true);
    const status = toggle.status === "inactive" ? "active" : "inactive";
    try { await api(`/admin/users/${toggle._id}/status`, { method: "PATCH", body: { status } }); toast.success(`Manager ${status === "active" ? "activated" : "deactivated"}`); setToggle(null); reload(); }
    catch (err) { toast.error(err.message); } finally { setBusy(false); }
  };
  const open = async (m) => { try { setDetail(await api(`/admin/managers/${m._id}`)); } catch (e) { toast.error(e.message); } };

  return (
    <>
      <PageHeader title="Catering managers" subtitle="Users cannot make themselves managers. Authorise a registered user by email." />
      <form onSubmit={add} className="card mb-6 flex flex-col gap-3 p-4 sm:flex-row"><input type="email" required className="input" placeholder="Registered user's email" value={email} onChange={(e) => setEmail(e.target.value)} aria-label="Email" /><button className="btn-primary shrink-0" disabled={adding}>{adding && <Spinner className="h-4 w-4" />}Authorise manager</button></form>
      {loading ? <TableSkeleton /> : error ? <ErrorBox message={error} onRetry={reload} /> : (
        <DataTable empty="No managers yet" emptyText="Authorise a registered user above." rows={data} columns={[
          { key: "n", label: "Manager", render: (m) => <div><p className="font-medium">{m.businessName || m.name}</p><p className="text-xs text-ink/55">{m.name} · {m.email}</p></div> },
          { key: "p", label: "Packages", render: (m) => m.packages }, { key: "b", label: "Bookings", render: (m) => m.bookings },
          { key: "s", label: "Account", render: (m) => <StatusBadge status={m.status || "active"} /> },
          { key: "a", label: "Actions", render: (m) => <div className="flex gap-2"><button className="btn-outline btn-sm" onClick={() => open(m)}>Details</button>
            <button className={`btn-sm ${m.status === "inactive" ? "btn-primary" : "btn-danger"}`} onClick={() => setToggle(m)}>{m.status === "inactive" ? "Activate" : "Deactivate"}</button></div> },
        ]} />
      )}
      <Confirm open={!!toggle} danger={toggle?.status !== "inactive"} loading={busy} title={toggle?.status === "inactive" ? "Activate manager?" : "Deactivate manager?"} message={toggle?.status === "inactive" ? "Their packages become visible again." : "They will be blocked from the platform and their packages hidden from customers."} onConfirm={flip} onClose={() => setToggle(null)} />
      <Modal open={!!detail} onClose={() => setDetail(null)} title={detail?.user.businessName || detail?.user.name} wide>
        {detail && <div className="space-y-5 text-sm"><p>{detail.user.email} · {detail.user.phone || "no phone"} · {detail.user.address || "no address"}</p>
          <div><h3 className="mb-2 font-semibold">Packages ({detail.packages.length})</h3><ul className="space-y-1">{detail.packages.map((p) => <li key={p._id} className="flex justify-between border-b border-ink/10 py-1"><span>{p.name}</span><span>{money(p.pricePerPerson)}</span></li>)}</ul></div>
          <div><h3 className="mb-2 font-semibold">Recent bookings ({detail.bookings.length})</h3><ul className="space-y-1">{detail.bookings.map((b) => <li key={b._id} className="flex justify-between gap-2 border-b border-ink/10 py-1"><span>{b.customerName} · {fmtDate(b.eventDate)}</span><span>{money(b.totalAmount)} · <StatusBadge status={b.status} /></span></li>)}</ul></div></div>}
      </Modal>
    </>
  );
}