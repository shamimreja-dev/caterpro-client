"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { signUp, useSession } from "@/lib/auth-client";
import { clearToken } from "@/lib/api";
import { Field, Spinner } from "@/components/ui";
import { GoogleButton } from "@/components/GoogleButton";

const passRules = (p) => (p.length < 8 ? "Password must be at least 8 characters" : !/[a-z]/.test(p) || !/[A-Z]/.test(p) ? "Use both uppercase and lowercase letters" : !/\d/.test(p) ? "Include at least one number" : "");

export default function RegisterPage() {
  const router = useRouter();
  const { data: session } = useSession();
  const [f, setF] = useState({ name: "", email: "", phone: "", image: "", password: "", confirm: "" });
  const [loading, setLoading] = useState(false);
  useEffect(() => { if (session) router.replace("/dashboard"); }, [session, router]);
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    const bad = passRules(f.password) || (f.password !== f.confirm ? "Passwords do not match" : "") || (f.phone && !/^[0-9+\-\s]{6,20}$/.test(f.phone) ? "Enter a valid phone number" : "");
    if (bad) return toast.error(bad);
    setLoading(true);
    clearToken();
    const { error } = await signUp.email({ name: f.name.trim(), email: f.email.trim(), password: f.password, image: f.image || undefined, phone: f.phone || undefined });
    setLoading(false);
    if (error) return toast.error(/exist|already/i.test(error.message || "") ? "An account with this email already exists" : error.message || "Registration failed");
    toast.success("Account created. Welcome to CaterPro!");
    router.push("/dashboard");
    router.refresh();
  };

  return (
    <div className="container-x flex min-h-[75vh] items-center justify-center py-12">
      <div className="card w-full max-w-lg p-8">
        <h1 className="text-3xl font-semibold text-wine-900">Create your account</h1>
        <p className="mt-1 text-sm text-ink/60">Customers book catering. Caterers are authorised by our admin after registering.</p>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Full name"><input required minLength={2} className="input" value={f.name} onChange={set("name")} autoComplete="name" /></Field>
            <Field label="Phone"><input className="input" placeholder="01XXXXXXXXX" value={f.phone} onChange={set("phone")} autoComplete="tel" /></Field>
          </div>
          <Field label="Email"><input type="email" required className="input" value={f.email} onChange={set("email")} autoComplete="email" /></Field>
          <Field label="Profile image URL (optional)"><input type="url" className="input" placeholder="https://…" value={f.image} onChange={set("image")} /></Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Password" hint="8+ characters, upper & lower case, a number"><input type="password" required className="input" value={f.password} onChange={set("password")} autoComplete="new-password" /></Field>
            <Field label="Confirm password"><input type="password" required className="input" value={f.confirm} onChange={set("confirm")} autoComplete="new-password" /></Field>
          </div>
          <button className="btn-primary w-full py-3" disabled={loading}>{loading && <Spinner className="h-4 w-4" />}Create account</button>
        </form>
        <div className="my-5 flex items-center gap-3 text-xs text-ink/45"><span className="h-px flex-1 bg-ink/10" />or<span className="h-px flex-1 bg-ink/10" /></div>
        <GoogleButton label="Sign up with Google" />
        <p className="mt-6 text-center text-sm text-ink/65">Already registered? <Link href="/login" className="font-semibold text-wine-800 hover:underline">Log in</Link></p>
      </div>
    </div>
  );
}