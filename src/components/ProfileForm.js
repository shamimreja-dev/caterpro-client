"use client";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import { useFetch } from "@/hooks/useFetch";
import { Field, FullSpinner, ErrorBox, PageHeader, Spinner } from "./ui";
import { Avatar } from "./Navbar";

export default function ProfileForm() {
  const { data, loading, error, reload } = useFetch("/me");
  const [f, setF] = useState(null);
  const [saving, setSaving] = useState(false);
  useEffect(() => { if (data) setF(data); }, [data]);
  if (loading || !f) return error ? <ErrorBox message={error} onRetry={reload} /> : <FullSpinner />;
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }));
  const mgr = f.role === "manager";
  const save = async (e) => {
    e.preventDefault(); setSaving(true);
    try { await api("/me", { method: "PATCH", body: { name: f.name, image: f.image, phone: f.phone, address: f.address, ...(mgr && { businessName: f.businessName, businessDescription: f.businessDescription, businessImage: f.businessImage }) } }); toast.success("Profile updated"); reload(); }
    catch (err) { toast.error(err.message); } finally { setSaving(false); }
  };
  return (
    <>
      <PageHeader title="Profile" subtitle="Keep your details up to date." />
      <form onSubmit={save} className="card max-w-3xl space-y-5 p-6">
        <div className="flex items-center gap-4"><Avatar user={f} size="h-16 w-16" /><div><p className="font-semibold">{f.name}</p><p className="text-sm text-ink/60">{f.email} · {f.role}</p></div></div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Full name"><input required minLength={2} className="input" value={f.name} onChange={set("name")} /></Field>
          <Field label="Contact number"><input className="input" value={f.phone} onChange={set("phone")} /></Field>
          <Field label="Profile image URL"><input type="url" className="input" value={f.image} onChange={set("image")} placeholder="https://…" /></Field>
          <Field label="Address"><input className="input" value={f.address} onChange={set("address")} /></Field>
        </div>
        {mgr && (
          <div className="space-y-4 border-t border-ink/10 pt-5">
            <h2 className="text-lg font-semibold text-wine-900">Business information</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Business name"><input className="input" value={f.businessName} onChange={set("businessName")} /></Field>
              <Field label="Business image URL"><input type="url" className="input" value={f.businessImage} onChange={set("businessImage")} /></Field>
            </div>
            <Field label="Business description"><textarea rows={3} className="input" value={f.businessDescription} onChange={set("businessDescription")} /></Field>
          </div>
        )}
        <button className="btn-primary" disabled={saving}>{saving && <Spinner className="h-4 w-4" />}Save changes</button>
      </form>
    </>
  );
}