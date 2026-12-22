import Link from "next/link";

export function LogoMark({ className = "h-9 w-9" }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <rect width="40" height="40" rx="10" fill="#6b1a35" />
      <path d="M8 25h24a12 12 0 0 0-24 0Z" fill="#f4c24d" />
      <rect x="6" y="26.5" width="28" height="3" rx="1.5" fill="#f3f1ed" />
      <circle cx="20" cy="11.5" r="2" fill="#f3f1ed" />
    </svg>
  );
}
export default function Logo({ light = false }) {
  return (
    <Link href="/" className="inline-flex items-center gap-2.5" aria-label="CaterPro home">
      <LogoMark />
      <span className={`font-display text-xl font-bold ${light ? "text-white" : "text-wine-900"}`}>CaterPro</span>
    </Link>
  );
}