import Link from "next/link";
import { XCircle } from "lucide-react";

export const metadata = { title: "Payment cancelled" };
export default function PaymentCancel() {
  return (
    <div className="container-x flex min-h-[60vh] flex-col items-center justify-center text-center">
      <XCircle className="h-16 w-16 text-turmeric-600" />
      <h1 className="mt-4 text-3xl font-semibold text-wine-900">Payment cancelled</h1>
      <p className="mt-2 max-w-md text-ink/70">No money was taken. You can pay any time from your booking page.</p>
      <Link href="/dashboard/customer/bookings" className="btn-primary mt-6">Back to my bookings</Link>
    </div>
  );
}