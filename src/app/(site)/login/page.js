"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { signIn, useSession } from "@/lib/auth-client";
import { clearToken } from "@/lib/api";
import { Field, Spinner } from "@/components/ui";
import SafeImg from "@/components/SafeImg";
import { GoogleButton } from "@/components/GoogleButton";

export default function LoginPage() {
  const router = useRouter();
  const { data: session } = useSession();
  const [f, setF] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const next = () => new URLSearchParams(window.location.search).get("next") || "/dashboard";
  useEffect(() => { if (session) router.replace(next()); }, [session, router]);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    clearToken();
    const { error } = await signIn.email({ email: f.email, password: f.password });
    setLoading(false);
    if (error) return toast.error(error.message || "Invalid email or password");
    toast.success("Welcome back!");
    router.push(next());
    router.refresh();
  };

  return (
    <div className="container-x grid min-h-[75vh] items-center gap-10 py-12 lg:grid-cols-2">
      <SafeImg src="https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1000&q=70" alt="Plated dish" className="hidden h-[480px] w-full rounded-2xl lg:block" />
      <div className="card mx-auto w-full max-w-md p-8">
        <h1 className="text-3xl font-semibold text-wine-900">Log in</h1>
        <p className="mt-1 text-sm text-ink/60">Manage your bookings and events.</p>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <Field label="Email"><input type="email" required className="input" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} autoComplete="email" /></Field>
          <Field label="Password"><input type="password" required className="input" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} autoComplete="current-password" /></Field>
          <button className="btn-primary w-full py-3" disabled={loading}>{loading && <Spinner className="h-4 w-4" />}Log in</button>
        </form>
        <div className="my-5 flex items-center gap-3 text-xs text-ink/45"><span className="h-px flex-1 bg-ink/10" />or<span className="h-px flex-1 bg-ink/10" /></div>
        <GoogleButton label="Continue with Google" />
        <p className="mt-6 text-center text-sm text-ink/65">New to CaterPro? <Link href="/register" className="font-semibold text-wine-800 hover:underline">Create an account</Link></p>
      </div>
    </div>
  );
}