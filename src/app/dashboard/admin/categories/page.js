"use client";
import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import { useFetch } from "@/hooks/useFetch";
import { Confirm, DataTable, ErrorBox, Field, Modal, PageHeader, Spinner, TableSkeleton } from "@/components/ui";
import SafeImg from "@/components/SafeImg";

const blank = { name: "", description: "", image: "" };
export default function AdminCategories() {
  const { data, loading, error, reload } = useFetch("/categories", { auth: false });
  const [form, setForm] = useState(null);
  const [del, setDel] = useState(null);
  const [busy, setBusy] = useState(false);
  const save = async (e) => {
    e.preventDefault(); setBusy(true);
    try { await api(form._id ? `/admin/categories/${form._id}` : "/admin/categories", { method: form._id ? "PUT" : "POST", body: { name: form.name, description: form.description, image: form.image } }); toast.success(form._id ? "Category updated" : "Category created"); setForm(null); reload(); }
    catch (err) { toast.error(err.message); } finally { setBusy(false); }
  };
  const remove = async () => { setBusy(true); try { await api(`/admin/categories/${del._id}`, { method: "DELETE" }); toast.success("Category deleted"); setDel(null); reload(); } catch (e) { toast.error(e.message); } finally { setBusy(false); } };
  return (
    <>
      <PageHeader title="Catering categories" action={<button className="btn-primary" onClick={() => setForm(blank)}><Plus className="h-4 w-4" />Add category</button>} />
      {loading ? <TableSkeleton /> : error ? <ErrorBox message={error} onRetry={reload} /> : (
        <DataTable empty="No categories" rows={data} columns={[
          { key: "i", label: "Image", render: (c) => <SafeImg src={c.image} alt="" className="h-12 w-16 rounded-lg" /> },
          { key: "n", label: "Name", render: (c) => <span className="font-medium">{c.name}</span> }, { key: "d", label: "Description", render: (c) => <span className="line-clamp-2 max-w-sm">{c.description}</span> },
          { key: "a", label: "Actions", render: (c) => <div className="flex gap-1"><button aria-label="Edit" className="rounded-lg p-2 hover:bg-paper-100" onClick={() => setForm(c)}><Pencil className="h-4 w-4" /></button><button aria-label="Delete" className="rounded-lg p-2 text-red-700 hover:bg-red-50" onClick={() => setDel(c)}><Trash2 className="h-4 w-4" /></button></div> },
        ]} />
      )}
      <Modal open={!!form} onClose={() => setForm(null)} title={form?._id ? "Edit category" : "New category"}>
        {form && <form onSubmit={save} className="space-y-4"><Field label="Name"><input required minLength={2} className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
          <Field label="Description"><textarea required minLength={5} rows={3} className="input" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></Field>
          <Field label="Image URL"><input required type="url" className="input" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} /></Field>
          <button className="btn-primary" disabled={busy}>{busy && <Spinner className="h-4 w-4" />}Save category</button></form>}
      </Modal>
      <Confirm open={!!del} danger loading={busy} title="Delete category?" message={`"${del?.name}" will be deleted. Categories used by packages cannot be deleted.`} confirmText="Delete" onConfirm={remove} onClose={() => setDel(null)} />
    </>
  );
}