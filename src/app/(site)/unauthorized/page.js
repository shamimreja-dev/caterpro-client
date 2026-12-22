import Link from "next/link";
import { ShieldAlert } from "lucide-react";

export const metadata = { title: "Unauthorized" };
export default function Unauthorized() {
  return (
    <div className="container-x flex min-h-[60vh] flex-col items-center justify-center text-center">
      <ShieldAlert className="h-14 w-14 text-red-700" />
      <h1 className="mt-4 text-3xl font-semibold text-wine-900">You don't have access to this page</h1>
      <p className="mt-2 max-w-md text-ink/65">This area is for a different account role. Go back to your own dashboard or the homepage.</p>
      <div className="mt-6 flex gap-3"><Link href="/dashboard" className="btn-primary">My dashboard</Link><Link href="/" className="btn-outline">Back to home</Link></div>
    </div>
  );
}