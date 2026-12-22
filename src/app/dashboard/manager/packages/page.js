"use client";
import Link from "next/link";
import { useState } from "react";
import { Eye, Pencil, Plus, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import { useFetch } from "@/hooks/useFetch";
import { Confirm, DataTable, ErrorBox, Modal, PageHeader, StatusBadge, TableSkeleton } from "@/components/ui";
import SafeImg from "@/components/SafeImg";
import { money } from "@/lib/constants";

export default function ManagerPackages() {
  const { data, loading, error, reload } = useFetch("/manager/packages");
  const [view, setView] = useState(null);
  const [del, setDel] = useState(null);
  const [busy, setBusy] = useState(false);
  const remove = async () => {
    setBusy(true);
    try { const r = await api(`/manager/packages/${del._id}`, { method: "DELETE" }); toast.success(r.archived ? "Package hidden (it has booking history)" : "Package deleted"); setDel(null); reload(); }
    catch (e) { toast.error(e.message); } finally { setBusy(false); }
  };
  return (
    <>
      <PageHeader title="Catering packages" action={<Link href="/dashboard/manager/packages/new" className="btn-primary"><Plus className="h-4 w-4" />Create package</Link>} />
      {loading ? <TableSkeleton /> : error ? <ErrorBox message={error} onRetry={reload} /> : (
        <DataTable empty="No packages yet" emptyText="Create your first package with its menu." rows={data} columns={[
          { key: "n", label: "Package", render: (p) => <div className="flex items-center gap-3"><SafeImg src={p.image} alt="" className="h-12 w-12 rounded-lg" /><div><p className="font-medium">{p.name}</p><p className="text-xs text-ink/55">{p.category}</p></div></div> },
          { key: "p", label: "Price / person", render: (p) => money(p.pricePerPerson) },
          { key: "g", label: "Min guests", render: (p) => p.minGuests },
          { key: "m", label: "Menu items", render: (p) => p.menu.length },
          { key: "b", label: "Bookings", render: (p) => p.bookingCount },
          { key: "v", label: "Availability", render: (p) => <StatusBadge status={p.visibility} /> },
          { key: "a", label: "Actions", render: (p) => (
            <div className="flex gap-1">
              <button className="rounded-lg p-2 hover:bg-paper-100" aria-label="View menu" onClick={() => setView(p)}><Eye className="h-4 w-4" /></button>
              <Link className="rounded-lg p-2 hover:bg-paper-100" aria-label="Edit" href={`/dashboard/manager/packages/${p._id}/edit`}><Pencil className="h-4 w-4" /></Link>
              <button className="rounded-lg p-2 text-red-700 hover:bg-red-50" aria-label="Delete" onClick={() => setDel(p)}><Trash2 className="h-4 w-4" /></button>
            </div>) },
        ]} />
      )}
      <Modal open={!!view} onClose={() => setView(null)} title={view?.name} wide>
        <div className="grid gap-3 sm:grid-cols-2">{view?.menu.map((m) => (
          <div key={m.id || m.name} className="flex h-24 gap-3 overflow-hidden rounded-lg border border-ink/10"><SafeImg src={m.image} alt="" className="h-full w-24 shrink-0" /><div className="min-w-0 py-2 pr-2"><p className="truncate font-semibold">{m.name}</p><p className="text-xs text-wine-700">{m.category}</p><p className="line-clamp-2 text-xs text-ink/60">{m.description}</p></div></div>))}</div>
      </Modal>
      <Confirm open={!!del} danger loading={busy} title="Delete this package?" message={`"${del?.name}" will be removed. If customers have already booked it, it is hidden instead so their booking history stays intact.`} confirmText="Delete package" onConfirm={remove} onClose={() => setDel(null)} />
    </>
  );
}