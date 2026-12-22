import Link from "next/link";
import Navbar from "@/components/Navbar";

export const metadata = { title: "Page not found" };
export default function NotFound() {
  return (
    <>
      <Navbar />
      <div className="container-x flex min-h-[70vh] flex-col items-center justify-center text-center">
        <p className="font-display text-8xl font-bold text-wine-800">404</p>
        <h1 className="mt-2 text-2xl font-semibold">This table isn't set</h1>
        <p className="mt-2 max-w-md text-ink/65">The page you are looking for does not exist or was moved.</p>
        <Link href="/" className="btn-primary mt-6">Back to home</Link>
      </div>
    </>
  );
}