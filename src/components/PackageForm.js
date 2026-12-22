"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import { useFetch } from "@/hooks/useFetch";
import { Field, PageHeader, Spinner } from "./ui";
import { MENU_CATEGORIES } from "@/lib/constants";

const blankItem = () => ({ name: "", category: "Main Course", description: "", image: "" });

export default function PackageForm({ initial, id }) {
  const router = useRouter();
  const { data: cats } = useFetch("/categories", { auth: false });
  const [f, setF] = useState(initial ? { ...initial, menu: initial.menu.map((m) => ({ ...blankItem(), ...m })) } : { name: "", shortDescription: "", description: "", category: "", image: "", pricePerPerson: "", minGuests: 20, additionalInfo: "", visibility: "published", menu: [blankItem()] });
  const [saving, setSaving] = useState(false);
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }));
  const setItem = (i, k, v) => setF((x) => ({ ...x, menu: x.menu.map((m, j) => (j === i ? { ...m, [k]: v } : m)) }));

  const submit = async (e) => {
    e.preventDefault();
    if (!f.menu.length) return toast.error("Add at least one menu item");
    setSaving(true);
    try {
      await api(id ? `/manager/packages/${id}` : "/manager/packages", { method: id ? "PUT" : "POST", body: { ...f, pricePerPerson: Number(f.pricePerPerson), minGuests: Number(f.minGuests) } });
      toast.success(id ? "Package updated" : "Package created");
      router.push("/dashboard/manager/packages");
    } catch (err) { toast.error(err.message); } finally { setSaving(false); }
  };

  return (
    <>
      <PageHeader title={id ? "Edit package" : "Create package"} subtitle="Menu items are saved inside the package." />
      <form onSubmit={submit} className="space-y-6">
        <div className="card grid gap-4 p-6 sm:grid-cols-2">
          <Field label="Package name"><input required minLength={3} className="input" value={f.name} onChange={set("name")} /></Field>
          <Field label="Catering category"><select required className="input" value={f.category} onChange={set("category")}><option value="">Select category</option>{(cats || []).map((c) => <option key={c._id}>{c.name}</option>)}</select></Field>
          <Field label="Price per person (BDT)"><input required type="number" min="1" className="input" value={f.pricePerPerson} onChange={set("pricePerPerson")} /></Field>
          <Field label="Minimum guest count"><input required type="number" min="1" className="input" value={f.minGuests} onChange={set("minGuests")} /></Field>
          <div className="sm:col-span-2"><Field label="Package image URL"><input required type="url" className="input" placeholder="https://…" value={f.image} onChange={set("image")} /></Field></div>
          <div className="sm:col-span-2"><Field label="Short description (card text)"><input required minLength={10} maxLength={160} className="input" value={f.shortDescription} onChange={set("shortDescription")} /></Field></div>
          <div className="sm:col-span-2"><Field label="Full description"><textarea required minLength={20} rows={4} className="input" value={f.description} onChange={set("description")} /></Field></div>
          <div className="sm:col-span-2"><Field label="Additional information"><textarea rows={2} className="input" value={f.additionalInfo} onChange={set("additionalInfo")} /></Field></div>
          <Field label="Availability"><select className="input" value={f.visibility} onChange={set("visibility")}><option value="published">Published (visible to customers)</option><option value="hidden">Hidden</option></select></Field>
        </div>

        <div className="card p-6">
          <div className="mb-4 flex items-center justify-between"><h2 className="text-lg font-semibold text-wine-900">Included menu items ({f.menu.length})</h2>
            <button type="button" className="btn-outline btn-sm" onClick={() => setF((x) => ({ ...x, menu: [...x.menu, blankItem()] }))}><Plus className="h-4 w-4" />Add item</button></div>
          <div className="space-y-4">
            {f.menu.map((m, i) => (
              <div key={i} className="grid gap-3 rounded-lg border border-ink/10 bg-paper-50 p-4 sm:grid-cols-2 lg:grid-cols-4">
                <Field label="Item name"><input required minLength={2} className="input" value={m.name} onChange={(e) => setItem(i, "name", e.target.value)} /></Field>
                <Field label="Food category"><select className="input" value={m.category} onChange={(e) => setItem(i, "category", e.target.value)}>{MENU_CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></Field>
                <Field label="Image URL (optional)"><input type="url" className="input" value={m.image} onChange={(e) => setItem(i, "image", e.target.value)} /></Field>
                <div className="flex items-end gap-2"><div className="flex-1"><Field label="Short description"><input className="input" value={m.description} onChange={(e) => setItem(i, "description", e.target.value)} /></Field></div>
                  <button type="button" aria-label="Remove item" disabled={f.menu.length === 1} className="mb-0.5 rounded-lg p-2.5 text-red-700 hover:bg-red-50 disabled:opacity-30" onClick={() => setF((x) => ({ ...x, menu: x.menu.filter((_, j) => j !== i) }))}><Trash2 className="h-4 w-4" /></button></div>
              </div>
            ))}
          </div>
        </div>
        <div className="flex gap-3"><button className="btn-primary" disabled={saving}>{saving && <Spinner className="h-4 w-4" />}{id ? "Save changes" : "Create package"}</button><button type="button" className="btn-outline" onClick={() => router.back()}>Cancel</button></div>
      </form>
    </>
  );
}