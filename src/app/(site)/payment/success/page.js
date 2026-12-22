"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import { useSession } from "@/lib/auth-client";
import { api } from "@/lib/api";
import { FullSpinner } from "@/components/ui";
import { money } from "@/lib/constants";

export default function PaymentSuccess() {
  const { data: session, isPending } = useSession();
  const [state, setState] = useState({ status: "verifying" });
  useEffect(() => {
    if (isPending) return;
    const sid = new URLSearchParams(window.location.search).get("session_id");
    if (!session || !sid) return setState({ status: "error", message: "We could not find your payment session." });
    api("/payments/confirm", { method: "POST", body: { sessionId: sid } })
      .then((r) => setState({ status: "paid", ...r }))
      .catch((e) => setState({ status: "error", message: e.message }));
  }, [isPending, session]);

  if (state.status === "verifying") return <FullSpinner label="Verifying your payment with the server…" />;
  return (
    <div className="container-x flex min-h-[60vh] flex-col items-center justify-center text-center">
      {state.status === "paid" ? (
        <>
          <CheckCircle2 className="h-16 w-16 text-pistachio-700" />
          <h1 className="mt-4 text-3xl font-semibold text-wine-900">Payment successful</h1>
          <p className="mt-2 text-ink/70">We received {money(state.amount)} ({state.currency}). Transaction ID: <strong>{state.tranId}</strong></p>
          <Link href={`/dashboard/customer/bookings/${state.bookingId}`} className="btn-primary mt-6">View booking & leave a review</Link>
        </>
      ) : (
        <>
          <XCircle className="h-16 w-16 text-red-700" />
          <h1 className="mt-4 text-3xl font-semibold text-wine-900">We could not verify the payment</h1>
          <p className="mt-2 max-w-md text-ink/70">{state.message}</p>
          <Link href="/dashboard/customer/bookings" className="btn-primary mt-6">Go to my bookings</Link>
        </>
      )}
    </div>
  );
}