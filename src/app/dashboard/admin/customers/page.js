"use client";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import { useDebounce, useFetch } from "@/hooks/useFetch";
import { Confirm, DataTable, ErrorBox, Modal, PageHeader, Pagination, StatusBadge, TableSkeleton } from "@/components/ui";
import { fmtDate, money } from "@/lib/constants";

export default function AdminCustomers() {
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("customer");
  const [page, setPage] = useState(1);
  const q = useDebounce(search);
  useEffect(() => setPage(1), [q, role]);
  const { data, loading, error, reload } = useFetch(`/admin/customers?page=${page}&role=${role}&search=${encodeURIComponent(q)}`);
  const [change, setChange] = useState(null);
  const [busy, setBusy] = useState(false);
  const [detail, setDetail] = useState(null);

  const doChange = async () => {
    setBusy(true);
    try { const r = await api(`/admin/users/${change.u._id}/role`, { method: "PATCH", body: { role: change.role } }); toast.success(r.message); setChange(null); reload(); }
    catch (e) { toast.error(e.message); } finally { setBusy(false); }
  };
  return (
    <>
      <PageHeader title="Customers" subtitle="Search users and change their role." />
      <div className="mb-5 grid gap-3 sm:grid-cols-3"><input className="input sm:col-span-2" placeholder="Search by name or email" aria-label="Search" value={search} onChange={(e) => setSearch(e.target.value)} />
        <select className="input" aria-label="Role" value={role} onChange={(e) => setRole(e.target.value)}><option value="customer">Customers</option><option value="manager">Managers</option><option value="admin">Admins</option></select></div>
      {loading ? <TableSkeleton /> : error ? <ErrorBox message={error} onRetry={reload} /> : (<>
        <DataTable empty="No users found" rows={data.items} columns={[
          { key: "n", label: "Name", render: (u) => <div><p className="font-medium">{u.name}</p><p className="text-xs text-ink/55">{u.email}</p></div> },
          { key: "r", label: "Role", render: (u) => <StatusBadge status={u.role === "admin" ? "failed" : u.role === "manager" ? "confirmed" : "published"} label={u.role} /> },
          { key: "j", label: "Joined", render: (u) => fmtDate(u.createdAt) },
          { key: "a", label: "Actions", render: (u) => <div className="flex flex-wrap gap-2">
            <button className="btn-outline btn-sm" onClick={async () => { try { setDetail(await api(`/admin/customers/${u._id}`)); } catch (e) { toast.error(e.message); } }}>View</button>
            <select aria-label={`Change role of ${u.name}`} className="rounded-lg border border-ink/20 px-2 py-1 text-xs" value="" onChange={(e) => e.target.value && setChange({ u, role: e.target.value })}><option value="">Change role…</option>{["customer", "manager", "admin"].filter((r) => r !== u.role).map((r) => <option key={r} value={r}>Make {r}</option>)}</select></div> },
        ]} />
        <Pagination page={data.page} pages={data.pages} onChange={setPage} /></>)}
      <Confirm open={!!change} danger={change?.role === "admin"} loading={busy} title="Change role?" message={`${change?.u.name} will become ${change?.role}. They must log in again to see the new dashboard.`} onConfirm={doChange} onClose={() => setChange(null)} />
      <Modal open={!!detail} onClose={() => setDetail(null)} title={detail?.user.name}>
        {detail && <div className="space-y-3 text-sm"><p>{detail.user.email}<br />{detail.user.phone || "No phone"} · {detail.user.address || "No address"}</p>
          <h3 className="font-semibold">Bookings ({detail.bookings.length})</h3>{detail.bookings.map((b) => <p key={b._id} className="flex justify-between border-b border-ink/10 py-1"><span>{fmtDate(b.eventDate)} · {b.guests} guests</span><span>{money(b.totalAmount)}</span></p>)}</div>}
      </Modal>
    </>
  );
}