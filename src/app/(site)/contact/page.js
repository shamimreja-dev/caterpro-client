"use client";
import { useState } from "react";
import { Mail, MapPin, Phone } from "lucide-react";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import { Field, Spinner } from "@/components/ui";

export default function ContactPage() {
  const [f, setF] = useState({ name: "", email: "", subject: "", message: "" });
  const [loading, setLoading] = useState(false);
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }));
  const submit = async (e) => {
    e.preventDefault(); setLoading(true);
    try { await api("/contact", { method: "POST", auth: false, body: f }); toast.success("Message sent. We'll reply within one business day."); setF({ name: "", email: "", subject: "", message: "" }); }
    catch (err) { toast.error(err.message); } finally { setLoading(false); }
  };
  return (
    <div className="container-x grid gap-10 py-14 lg:grid-cols-5">
      <div className="lg:col-span-2">
        <h1 className="text-4xl font-bold text-wine-900">Talk to us</h1>
        <p className="mt-3 text-ink/70">Questions about a booking, payment or becoming a catering partner? Send a message.</p>
        <ul className="mt-8 space-y-4 text-sm">
          <li className="flex gap-3"><MapPin className="h-5 w-5 text-wine-700" />House 12, Road 5, Dhanmondi, Dhaka 1209</li>
          <li className="flex gap-3"><Phone className="h-5 w-5 text-wine-700" />+880 1700-000000</li>
          <li className="flex gap-3"><Mail className="h-5 w-5 text-wine-700" />hello@caterpro.com</li>
        </ul>
      </div>
      <form onSubmit={submit} className="card space-y-4 p-6 lg:col-span-3">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Your name"><input required minLength={2} className="input" value={f.name} onChange={set("name")} /></Field>
          <Field label="Email"><input type="email" required className="input" value={f.email} onChange={set("email")} /></Field>
        </div>
        <Field label="Subject"><input required minLength={3} className="input" value={f.subject} onChange={set("subject")} /></Field>
        <Field label="Message"><textarea required minLength={10} rows={5} className="input" value={f.message} onChange={set("message")} /></Field>
        <button className="btn-primary" disabled={loading}>{loading && <Spinner className="h-4 w-4" />}Send message</button>
      </form>
    </div>
  );
}