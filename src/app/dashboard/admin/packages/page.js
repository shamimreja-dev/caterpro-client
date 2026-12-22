"use client";
import { useEffect, useState } from "react";
import { Star, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import { useDebounce, useFetch } from "@/hooks/useFetch";
import { Confirm, DataTable, ErrorBox, Field, Modal, PageHeader, Pagination, Spinner, StatusBadge, TableSkeleton } from "@/components/ui";
import SafeImg from "@/components/SafeImg";
import { money } from "@/lib/constants";

export default function AdminPackages() {
  const [search, setSearch] = useState(""), [category, setCategory] = useState(""), [visibility, setVisibility] = useState(""), [page, setPage] = useState(1);
  const q = useDebounce(search);
  useEffect(() => setPage(1), [q, category, visibility]);
  const { data: cats } = useFetch("/categories", { auth: false });
  const { data, loading, error, reload } = useFetch(`/admin/packages?page=${page}&search=${encodeURIComponent(q)}&category=${encodeURIComponent(category)}&visibility=${visibility}`);
  const [view, setView] = useState(null), [edit, setEdit] = useState(null), [del, setDel] = useState(null), [busy, setBusy] = useState(false);

  const patch = async (p, body, msg) => { try { await api(`/admin/packages/${p._id}`, { method: "PATCH", body }); toast.success(msg); reload(); return true; } catch (e) { toast.error(e.message); } };
  const save = async (e) => { e.preventDefault(); setBusy(true); const ok = await patch(edit, { name: edit.name, shortDescription: edit.shortDescription }, "Package updated"); setBusy(false); if (ok) setEdit(null); };
  const remove = async () => { setBusy(true); try { await api(`/admin/packages/${del._id}`, { method: "DELETE" }); toast.success("Package removed"); setDel(null); reload(); } catch (e) { toast.error(e.message); } finally { setBusy(false); } };

  return (
    <>
      <PageHeader title="All catering packages" />
      <div className="mb-5 grid gap-3 sm:grid-cols-3"><input className="input" placeholder="Search by name" aria-label="Search" value={search} onChange={(e) => setSearch(e.target.value)} />
        <select className="input" aria-label="Category" value={category} onChange={(e) => setCategory(e.target.value)}><option value="">All categories</option>{(cats || []).map((c) => <option key={c._id}>{c.name}</option>)}</select>
        <select className="input" aria-label="Visibility" value={visibility} onChange={(e) => setVisibility(e.target.value)}><option value="">Any visibility</option><option value="published">Published</option><option value="hidden">Hidden</option></select></div>
      {loading ? <TableSkeleton /> : error ? <ErrorBox message={error} onRetry={reload} /> : (<>
        <DataTable empty="No packages found" rows={data.items} columns={[
          { key: "n", label: "Package", render: (p) => <div className="flex items-center gap-3"><SafeImg src={p.image} alt="" className="h-12 w-12 rounded-lg" /><div><p className="font-medium">{p.name}</p><p className="text-xs text-ink/55">{p.category} · {p.managerName}</p></div></div> },
          { key: "p", label: "Price", render: (p) => money(p.pricePerPerson) },
          { key: "v", label: "Visibility", render: (p) => <StatusBadge status={p.visibility} /> },
          { key: "f", label: "Featured", render: (p) => <button aria-label="Toggle featured" onClick={() => patch(p, { featured: !p.featured }, p.featured ? "Removed from featured" : "Marked as featured")}><Star className={`h-5 w-5 ${p.featured ? "fill-turmeric-500 text-turmeric-500" : "text-ink/30"}`} /></button> },
          { key: "a", label: "Actions", render: (p) => <div className="flex flex-wrap gap-2"><button className="btn-outline btn-sm" onClick={() => setView(p)}>View</button><button className="btn-outline btn-sm" onClick={() => setEdit({ ...p })}>Edit</button>
            <button className="btn-outline btn-sm" onClick={() => patch(p, { visibility: p.visibility === "published" ? "hidden" : "published" }, "Visibility updated")}>{p.visibility === "published" ? "Hide" : "Publish"}</button>
            <button aria-label="Remove" className="rounded-lg p-1.5 text-red-700 hover:bg-red-50" onClick={() => setDel(p)}><Trash2 className="h-4 w-4" /></button></div> },
        ]} />
        <Pagination page={data.page} pages={data.pages} onChange={setPage} /></>)}
      <Modal open={!!view} onClose={() => setView(null)} title={view?.name} wide>{view && <div className="space-y-3 text-sm"><p>{view.description}</p><p className="font-semibold">{money(view.pricePerPerson)} per person · min {view.minGuests} guests</p>
        <div className="grid gap-2 sm:grid-cols-2">{view.menu.map((m) => <p key={m.id || m.name} className="rounded-lg border border-ink/10 p-3"><strong>{m.name}</strong> <span className="text-wine-700">({m.category})</span><br /><span className="text-ink/60">{m.description}</span></p>)}</div></div>}</Modal>
      <Modal open={!!edit} onClose={() => setEdit(null)} title="Update package information">
        {edit && <form onSubmit={save} className="space-y-4"><Field label="Name"><input required minLength={3} className="input" value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} /></Field>
          <Field label="Short description"><input required minLength={10} maxLength={160} className="input" value={edit.shortDescription} onChange={(e) => setEdit({ ...edit, shortDescription: e.target.value })} /></Field>
          <button className="btn-primary" disabled={busy}>{busy && <Spinner className="h-4 w-4" />}Save</button></form>}
      </Modal>
      <Confirm open={!!del} danger loading={busy} title="Remove this package?" message="Misleading or inappropriate packages are removed. Packages with booking history are hidden instead." confirmText="Remove package" onConfirm={remove} onClose={() => setDel(null)} />
    </>
  );
}